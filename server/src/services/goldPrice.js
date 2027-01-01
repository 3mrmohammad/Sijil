const karats = [24, 22, 21, 18, 14, 12, 10, 9];
const cacheDurationMs = 60 * 1000;
const archiveCache = new Map();
const dayArchiveCache = new Map();
let cachedSnapshot = null;
let cachedAt = 0;
let lastAttemptAt = 0;
let lastError = null;
let pendingRequest = null;
const goldSource = {
  name: 'Gramaty',
  url: 'https://gramaty.app/prices',
  licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'
};

const serviceError = (message, status = 502) => Object.assign(new Error(message), { status });

async function fetchGramatyJson(url, label) {
  let response;
  try {
    response = await fetch(url, {
      headers: { Accept: 'application/json', 'User-Agent': 'Sijil/1.0' },
      signal: AbortSignal.timeout(10000)
    });
  } catch {
    throw serviceError(`Could not reach Gramaty ${label}. Try again later.`, 503);
  }
  if (!response.ok) {
    if (response.status === 429) throw serviceError(`Gramaty ${label} are rate-limited. Try again later.`, 503);
    throw serviceError(`Gramaty ${label} returned an error (${response.status}).`, 502);
  }
  try {
    return await response.json();
  } catch {
    throw serviceError(`Gramaty ${label} returned an unreadable response.`);
  }
}

async function fetchSnapshot() {
  const result = await fetchGramatyJson('https://api.gramaty.app/v1/latest.json', 'gold prices');
  if (!result || typeof result !== 'object' || Array.isArray(result)
    || result.type !== 'latest' || result.currency !== 'EGP' || result.unit !== 'gram') {
    throw serviceError('Gramaty returned a quote in an unexpected format.');
  }
  const timestamp = result.checked_at;
  const dateCairo = result.date_cairo;
  const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(dateCairo || '')
    ? Date.parse(`${dateCairo}T00:00:00Z`)
    : NaN;
  if (!timestamp || !Number.isFinite(Date.parse(timestamp)) || !Number.isFinite(parsedDate)
    || new Date(parsedDate).toISOString().slice(0, 10) !== dateCairo) {
    throw serviceError('Gramaty did not return a valid quote date or timestamp.');
  }
  const reference = result.prices?.['21'];
  const buy21 = Number(reference?.buy);
  const sell21 = Number(reference?.sell);
  if (!Number.isFinite(buy21) || buy21 <= 0 || !Number.isFinite(sell21) || sell21 <= 0) {
    throw serviceError('Gramaty returned an invalid 21K price.');
  }
  const prices = karats.map((karat) => {
    const quote = result.prices?.[String(karat)];
    const buy = Number(quote?.buy);
    const sell = Number(quote?.sell);
    if (Number.isFinite(buy) && buy > 0 && Number.isFinite(sell) && sell > 0) {
      return { karat, buyEgp: buy, sellEgp: sell };
    }
    if ([12, 10, 9].includes(karat)) {
      return {
        karat,
        buyEgp: Math.round(buy21 * karat / 21),
        sellEgp: Math.round(sell21 * karat / 21)
      };
    }
    throw serviceError(`Gramaty did not return a valid ${karat}K price.`);
  });
  return {
    prices,
    currency: 'EGP',
    dateCairo: result.date_cairo,
    updatedAt: new Date(timestamp).toISOString(),
    source: goldSource,
    cachedForSeconds: cacheDurationMs / 1000
  };
}

export async function getGoldPriceSnapshot() {
  const now = Date.now();
  if (cachedSnapshot && now - cachedAt < cacheDurationMs) return cachedSnapshot;
  if (pendingRequest) return pendingRequest;
  if (lastError && now - lastAttemptAt < cacheDurationMs) throw lastError;

  lastAttemptAt = now;
  pendingRequest = fetchSnapshot();
  try {
    cachedSnapshot = await pendingRequest;
    cachedAt = Date.now();
    lastError = null;
    return cachedSnapshot;
  } catch (error) {
    lastError = error;
    throw error;
  } finally {
    pendingRequest = null;
  }
}

function shiftDate(dateString, days) {
  const date = new Date(`${dateString}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function monthKeysBetween(startDate, endDate) {
  const keys = [];
  const cursor = new Date(`${startDate.slice(0, 7)}-01T12:00:00Z`);
  const end = new Date(`${endDate.slice(0, 7)}-01T12:00:00Z`);
  while (cursor <= end) {
    keys.push(`${cursor.getUTCFullYear()}-${String(cursor.getUTCMonth() + 1).padStart(2, '0')}`);
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  }
  return keys;
}

async function getArchiveMonth(monthKey, currentMonth) {
  const now = Date.now();
  const cached = archiveCache.get(monthKey);
  if (cached?.data && cached.expiresAt > now) return cached.data;
  if (cached?.promise && !cached.data) return cached.promise;

  const [year, month] = monthKey.split('-');
  const url = `https://api.gramaty.app/v1/archive/${year}/${month}.json`;
  const cacheEntry = { expiresAt: 0, data: null, promise: null };
  cacheEntry.promise = (async () => {
    const result = await fetchGramatyJson(url, 'price history');
    if (!result || result.type !== 'month' || result.month !== monthKey || !Array.isArray(result.days)) {
      throw serviceError('Gramaty returned price history in an unexpected format.');
    }
    cacheEntry.data = result.days;
    cacheEntry.expiresAt = Date.now() + (currentMonth ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000);
    return result.days;
  })();
  archiveCache.set(monthKey, cacheEntry);
  try {
    return await cacheEntry.promise;
  } catch (error) {
    archiveCache.delete(monthKey);
    throw error;
  }
}

async function getArchiveDay(date) {
  const now = Date.now();
  const cached = dayArchiveCache.get(date);
  if (cached?.data && cached.expiresAt > now) return cached.data;
  if (cached?.promise && !cached.data) return cached.promise;

  const cacheEntry = { expiresAt: 0, data: null, promise: null };
  cacheEntry.promise = (async () => {
    const result = await fetchGramatyJson(`https://api.gramaty.app/v1/archive/${date.replace(/-/g, '/')}.json`, 'purchase-date prices');
    if (!result || result.type !== 'day' || result.date !== date || !result.prices) {
      throw serviceError('Gramaty returned purchase-date prices in an unexpected format.');
    }
    cacheEntry.data = result;
    cacheEntry.expiresAt = Date.now() + (result.complete === false ? cacheDurationMs : 365 * 24 * 60 * 60 * 1000);
    return result;
  })();
  dayArchiveCache.set(date, cacheEntry);
  try {
    return await cacheEntry.promise;
  } catch (error) {
    dayArchiveCache.delete(date);
    throw error;
  }
}

function cairoToday() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

export function isFutureGoldPurchaseDate(date) {
  return date > cairoToday();
}

export async function getGoldPurchaseQuote(date, karat) {
  if (date < '1996-01-01') throw serviceError('Gold purchase dates must be January 1, 1996 or later.', 400);
  if (isFutureGoldPurchaseDate(date)) throw serviceError('Purchase date cannot be in the future.', 400);
  const day = await getArchiveDay(date);
  const isCurrentDay = day.complete === false;
  const key = String(karat);
  const sourcePrice = day.prices[key];
  const priceField = isCurrentDay ? 'buy' : 'close';
  const sellField = isCurrentDay ? 'sell' : 'close_sell';
  let buyEgp = Number(sourcePrice?.[priceField]);
  let sellEgp = Number(sourcePrice?.[sellField]);
  if ([12, 10, 9].includes(karat) && (!Number.isFinite(buyEgp) || buyEgp <= 0 || !Number.isFinite(sellEgp) || sellEgp <= 0)) {
    const reference = day.prices['21'];
    const buy21 = Number(reference?.[priceField]);
    const sell21 = Number(reference?.[sellField]);
    buyEgp = Number.isFinite(buy21) && buy21 > 0 ? Math.round(buy21 * karat / 21) : NaN;
    sellEgp = Number.isFinite(sell21) && sell21 > 0 ? Math.round(sell21 * karat / 21) : NaN;
  }
  if (!Number.isFinite(buyEgp) || buyEgp <= 0 || !Number.isFinite(sellEgp) || sellEgp <= 0) {
    throw serviceError('No gold quote is available for that date and karat.', 404);
  }
  return { date, karat, buyEgp, sellEgp, source: goldSource };
}

function sellPriceFromArchive(prices, karat) {
  const published = Number(prices?.[String(karat)]?.close_sell);
  if (Number.isFinite(published) && published > 0) return published;
  if ([12, 10, 9].includes(karat)) {
    const reference = Number(prices?.['21']?.close_sell);
    if (Number.isFinite(reference) && reference > 0) return Math.round(reference * karat / 21);
  }
  return null;
}

function portfolioValue(assets, prices, priceField) {
  let total = 0;
  for (const asset of assets) {
    const price = priceField === 'sellEgp'
      ? prices.find((item) => item.karat === asset.karat)?.sellEgp
      : sellPriceFromArchive(prices, asset.karat);
    if (!Number.isFinite(price) || price <= 0) return null;
    total += asset.grams * price;
  }
  return total;
}

export async function getGoldPortfolioPerformance(assets, period = '7days') {
  const periodDays = { '7days': 7, '30days': 30, '90days': 90, year: 365 }[period];
  if (!periodDays) throw serviceError('Choose a supported gold performance period.', 400);
  const latest = await getGoldPriceSnapshot();
  if (!assets.length) {
    return {
      period,
      assetsCount: 0,
      currentValueEgp: null,
      previousCloseValueEgp: null,
      changeEgp: null,
      changePercent: null,
      purchaseCostEgp: null,
      unrealizedGainEgp: null,
      unrealizedGainPercent: null,
      history: [],
      dateCairo: latest.dateCairo,
      updatedAt: latest.updatedAt,
      prices: latest.prices,
      source: goldSource
    };
  }
  const startDate = shiftDate(latest.dateCairo, -(periodDays - 1));
  const previousDate = shiftDate(latest.dateCairo, -1);
  const historyStart = previousDate < startDate ? previousDate : startDate;
  const monthKeys = monthKeysBetween(historyStart, latest.dateCairo);
  const archives = await Promise.all(monthKeys.map((key) => getArchiveMonth(key, key === latest.dateCairo.slice(0, 7))));
  const rows = archives.flat().filter((day) => day.date >= historyStart && day.date < latest.dateCairo);
  const currentValueEgp = assets.length ? portfolioValue(assets, latest.prices, 'sellEgp') : null;
  const previousCloseValueEgp = assets.length
    ? portfolioValue(assets, rows.find((day) => day.date === previousDate)?.prices, 'close_sell')
    : null;
  const purchaseCostEgp = assets.every((asset) => Number.isFinite(asset.purchasePriceEgp) && asset.purchasePriceEgp > 0)
    ? assets.reduce((total, asset) => total + asset.grams * asset.purchasePriceEgp, 0)
    : null;
  const history = rows
    .filter((day) => day.date >= startDate)
    .map((day) => ({ date: day.date, valueEgp: portfolioValue(assets, day.prices, 'close_sell') }))
    .filter((day) => Number.isFinite(day.valueEgp));
  if (currentValueEgp != null) history.push({ date: latest.dateCairo, valueEgp: currentValueEgp });

  const changeEgp = currentValueEgp != null && previousCloseValueEgp != null
    ? currentValueEgp - previousCloseValueEgp
    : null;
  return {
    period,
    assetsCount: assets.length,
    currentValueEgp,
    previousCloseValueEgp,
    changeEgp,
    changePercent: changeEgp != null && previousCloseValueEgp > 0
      ? changeEgp / previousCloseValueEgp * 100
      : null,
    purchaseCostEgp,
    unrealizedGainEgp: currentValueEgp != null && purchaseCostEgp != null ? currentValueEgp - purchaseCostEgp : null,
    unrealizedGainPercent: purchaseCostEgp > 0 && currentValueEgp != null
      ? (currentValueEgp - purchaseCostEgp) / purchaseCostEgp * 100
      : null,
    history,
    dateCairo: latest.dateCairo,
    updatedAt: latest.updatedAt,
    prices: latest.prices,
    source: goldSource
  };
}
