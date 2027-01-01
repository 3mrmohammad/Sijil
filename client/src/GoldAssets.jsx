import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Pencil, Plus, RefreshCw, Scale, Trash2, X } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { json, request } from './services/api.js';
import { formatNumber, money } from './utils/finance.js';

const karats = [24, 22, 21, 18, 14, 12, 10, 9];
const performancePeriods = [
  ['7days', '7D', '٧ أيام'],
  ['30days', '30D', '٣٠ يوماً'],
  ['90days', '90D', '٩٠ يوماً'],
  ['year', '1Y', 'سنة']
];
const emptyHolding = { grams: '', karat: '21', purchaseDate: '', purchaseTime: '', purchasePriceEgp: '' };

export default function GoldAssets({ language = 'en' }) {
  const isArabic = language === 'ar';
  const text = (english, arabic) => isArabic ? arabic : english;
  const [assets, setAssets] = useState([]);
  const [prices, setPrices] = useState([]);
  const [source, setSource] = useState(null);
  const [updatedAt, setUpdatedAt] = useState('');
  const [form, setForm] = useState(emptyHolding);
  const [editing, setEditing] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [performancePeriod, setPerformancePeriod] = useState('30days');
  const [showAllKarats, setShowAllKarats] = useState(false);
  const [purchaseQuote, setPurchaseQuote] = useState(null);
  const [purchaseQuoteLoading, setPurchaseQuoteLoading] = useState(false);
  const [purchaseQuoteError, setPurchaseQuoteError] = useState('');
  const [dataRefresh, setDataRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [priceLoading, setPriceLoading] = useState(true);
  const [performanceLoading, setPerformanceLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [priceError, setPriceError] = useState('');
  const [performanceError, setPerformanceError] = useState('');

  const loadPrice = () => setDataRefresh((current) => current + 1);
  useEffect(() => {
    let active = true;
    request('/assets/gold').then((items) => {
      if (active) setAssets(items);
    }).catch((loadError) => {
      if (active) setError(loadError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    let active = true;
    setPriceLoading(true);
    setPriceError('');
    request('/assets/gold/price').then((result) => {
      if (active) {
        setPrices(result.prices || []);
        setSource(result.source || null);
        setUpdatedAt(result.updatedAt || '');
      }
    }).catch((loadError) => {
      if (active) setPriceError(loadError.message);
    }).finally(() => {
      if (active) setPriceLoading(false);
    });
    return () => { active = false; };
  }, [dataRefresh]);
  useEffect(() => {
    let active = true;
    setPerformanceLoading(true);
    setPerformanceError('');
    request(`/assets/gold/performance?period=${performancePeriod}`).then((result) => {
      if (active) setPerformance(result);
    }).catch((loadError) => {
      if (active) setPerformanceError(loadError.message);
    }).finally(() => {
      if (active) setPerformanceLoading(false);
    });
    return () => { active = false; };
  }, [performancePeriod, dataRefresh]);
  useEffect(() => {
    if (!form.purchaseDate) {
      setPurchaseQuote(null);
      setPurchaseQuoteError('');
      setPurchaseQuoteLoading(false);
      return undefined;
    }
    let active = true;
    setPurchaseQuote(null);
    setPurchaseQuoteLoading(true);
    setPurchaseQuoteError('');
    request(`/assets/gold/purchase-price?date=${encodeURIComponent(form.purchaseDate)}&karat=${form.karat}`).then((result) => {
      if (active) {
        setPurchaseQuote(result);
        setForm((current) => current.purchasePriceEgp ? current : { ...current, purchasePriceEgp: String(result.buyEgp) });
      }
    }).catch((loadError) => {
      if (active) setPurchaseQuoteError(loadError.message);
    }).finally(() => {
      if (active) setPurchaseQuoteLoading(false);
    });
    return () => { active = false; };
  }, [form.purchaseDate, form.karat]);

  const sellPriceByKarat = useMemo(() => Object.fromEntries(prices.map((item) => [item.karat, item.sellEgp])), [prices]);
  const visibleKarats = (showAllKarats ? karats : karats.slice(0, 4)).filter((karat) => sellPriceByKarat[karat] != null);
  const valuedAssets = assets.map((asset) => ({ ...asset, sellPriceEgp: sellPriceByKarat[asset.karat], valueEgp: sellPriceByKarat[asset.karat] == null ? null : asset.grams * sellPriceByKarat[asset.karat] }));
  const totalGrams = assets.reduce((total, asset) => total + asset.grams, 0);
  const totalValue = performance?.currentValueEgp ?? (assets.length && valuedAssets.every((asset) => asset.valueEgp != null) ? valuedAssets.reduce((total, asset) => total + asset.valueEgp, 0) : null);
  const dailyChange = performance?.changeEgp;
  const dailyChangePercent = performance?.changePercent;
  const performanceIsPositive = dailyChange != null && dailyChange >= 0;
  const performanceColor = dailyChange == null ? '#6689e2' : performanceIsPositive ? '#4d9a80' : '#cf716d';
  const unrealizedGain = performance?.unrealizedGainEgp;
  const unrealizedGainPercent = performance?.unrealizedGainPercent;
  const formatPercentChange = (value) => `${value >= 0 ? '+' : ''}${formatNumber(Number(value.toFixed(1)), language)}%`;

  const saveHolding = async (event) => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const saved = await request(editing ? `/assets/gold/${editing._id}` : '/assets/gold', json(editing ? 'PUT' : 'POST', {
        grams: Number(form.grams),
        karat: Number(form.karat),
        purchaseDate: form.purchaseDate || null,
        purchaseTime: form.purchaseDate ? form.purchaseTime : null,
        purchasePriceEgp: form.purchaseDate && form.purchasePriceEgp ? Number(form.purchasePriceEgp) : null
      }));
      setAssets((current) => editing ? current.map((item) => item._id === saved._id ? saved : item) : [saved, ...current]);
      setDataRefresh((current) => current + 1);
      setForm(emptyHolding); setEditing(null);
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };
  const editHolding = (asset) => {
    setEditing(asset);
    setForm({
      grams: String(asset.grams),
      karat: String(asset.karat),
      purchaseDate: asset.purchaseDate || '',
      purchaseTime: asset.purchaseTime || '',
      purchasePriceEgp: asset.purchasePriceEgp == null ? '' : String(asset.purchasePriceEgp)
    });
  };
  const deleteHolding = async (asset) => {
    if (!window.confirm(text('Remove this gold holding?', 'هل تريد إزالة حيازة الذهب هذه؟'))) return;
    setBusy(true); setError('');
    try {
      await request(`/assets/gold/${asset._id}`, { method: 'DELETE' });
      setAssets((current) => current.filter((item) => item._id !== asset._id));
      setDataRefresh((current) => current + 1);
      if (editing?._id === asset._id) { setEditing(null); setForm(emptyHolding); }
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusy(false);
    }
  };

  return <div className="content-wrap gold-assets-page">
    <div className="page-heading"><div><div className="eyebrow">{text('YOUR FINANCES', 'أموالك')}</div><h1>{text('Assets', 'الأصول')}</h1><p>{text('Track your gold holdings against the current EGP spot quote.', 'تابع حيازاتك من الذهب وفق السعر الفوري بالجنيه المصري.')}</p></div></div>
    {error && <div className="error-banner">{error}</div>}
    <section className="gold-price-banner panel">
      <div className="gold-price-heading"><div className="gold-price-icon"><Scale size={19}/></div><div><span>{text('EGYPT GOLD MARKET · EGP', 'سوق الذهب المصري · جنيه')}</span><h2>{text('Current market prices', 'أسعار السوق الحالية')}</h2></div></div>
      <button type="button" className="button button-outline" onClick={loadPrice} disabled={priceLoading}><RefreshCw size={14}/>{text('Check latest', 'التحقق من السعر')}</button>
      {priceLoading ? <p className="gold-price-status">{text('Loading current prices…', 'جارٍ تحميل الأسعار الحالية…')}</p> : priceError ? <p className="gold-price-error">{priceError}</p> : <>
        <div className="gold-karat-prices">{visibleKarats.map((karat) => {
          const quote = prices.find((item) => item.karat === karat);
          return <div key={karat}><span>{text(`${karat}K per gram`, `عيار ${formatNumber(karat, language)} للجرام`)}</span><div className="gold-price-pair"><span>{text('Buy from shop', 'شراء من المحل')}</span><strong>{money(quote.buyEgp * 100, false, language)}</strong></div><div className="gold-price-pair"><span>{text('Sell to shop', 'بيع للمحل')}</span><strong>{money(quote.sellEgp * 100, false, language)}</strong></div></div>;
        })}</div>
        {karats.filter((karat) => sellPriceByKarat[karat] != null).length > 4 && <button type="button" className="gold-expand-button" aria-expanded={showAllKarats} onClick={() => setShowAllKarats((value) => !value)}>{showAllKarats ? <><ChevronUp size={14}/>{text('Show fewer karats', 'عرض أعيرة أقل')}</> : <><ChevronDown size={14}/>{text('Show other karats', 'عرض باقي الأعيرة')}</>}</button>}
        <div className="gold-price-source">{source && <><a href={source.url} target="_blank" rel="noreferrer">{text('Source: Gramaty (gramaty.app)', 'المصدر: جراماتي (gramaty.app)')}</a><a href={source.licenseUrl} target="_blank" rel="noreferrer">{text('CC BY 4.0', 'ترخيص CC BY 4.0')}</a></>}{updatedAt && <span>{text('Updated', 'آخر تحديث')}: {new Date(updatedAt).toLocaleString(isArabic ? 'ar-EG' : 'en-EG')}</span>}</div>
      </>}
      <p className="gold-price-note">{text('Egypt market prices in EGP per gram. Buy is what you pay a shop; sell is what a shop pays you. Holding values use the sell price and exclude making charges.', 'أسعار السوق المصري بالجنيه للجرام. الشراء هو ما تدفعه للمحل، والبيع هو ما يدفعه لك المحل. تُحسب قيمة الحيازة بسعر البيع ولا تشمل المصنعية.')}</p>
    </section>
    <section className="gold-summary-grid">
      <div className="panel gold-summary-card"><span>{text('Total gold', 'إجمالي الذهب')}</span><strong>{formatNumber(totalGrams, language)} g</strong><small>{text(`${assets.length} holdings`, `${formatNumber(assets.length, language)} حيازات`)}</small></div>
      <div className="panel gold-summary-card"><span>{text('Estimated sell-to-shop value', 'القيمة التقديرية عند البيع للمحل')}</span><strong>{totalValue == null ? '—' : money(totalValue * 100, false, language)}</strong><small>{text('Based on the latest shop buy-back price', 'حسب آخر سعر يشتري به المحل الذهب')}</small></div>
      <div className={`panel gold-summary-card gold-return-card ${dailyChange == null ? '' : performanceIsPositive ? 'positive' : 'negative'}`}><span>{text('Today vs previous close', 'اليوم مقارنة بإغلاق الأمس')}</span><strong>{dailyChange == null ? '—' : `${dailyChange >= 0 ? '+' : ''}${money(dailyChange * 100, false, language)}`}</strong><small>{dailyChangePercent == null ? text('Not enough price history', 'لا تتوفر بيانات كافية') : formatPercentChange(dailyChangePercent)}</small></div>
      <div className={`panel gold-summary-card gold-return-card ${unrealizedGain == null ? '' : unrealizedGain >= 0 ? 'positive' : 'negative'}`}><span>{text('Gain since purchase', 'الربح منذ الشراء')}</span><strong>{unrealizedGain == null ? '—' : `${unrealizedGain >= 0 ? '+' : ''}${money(unrealizedGain * 100, false, language)}`}</strong><small>{unrealizedGainPercent == null ? text('Add a purchase date to each holding', 'أضف تاريخ الشراء لكل حيازة') : formatPercentChange(unrealizedGainPercent)}</small></div>
    </section>
    <section className="panel gold-performance-panel">
      <div className="gold-performance-heading"><div className="gold-section-heading"><h2>{text('Asset value over time', 'قيمة الأصول بمرور الوقت')}</h2><p>{text('Estimated sell-to-shop value using your current gold holdings and past market prices.', 'القيمة التقديرية للبيع للمحل باستخدام حيازاتك الحالية وأسعار السوق السابقة.')}</p></div><div className="gold-period-tabs" role="group" aria-label={text('Chart time range', 'الفترة الزمنية للرسم البياني')}>{performancePeriods.map(([value, english, arabic]) => <button type="button" key={value} className={performancePeriod === value ? 'selected' : ''} aria-pressed={performancePeriod === value} onClick={() => setPerformancePeriod(value)}>{text(english, arabic)}</button>)}</div></div>
      {performanceLoading ? <p className="gold-price-status">{text('Loading your asset history…', 'جارٍ تحميل سجل الأصول…')}</p> : performanceError ? <p className="gold-price-error">{performanceError}</p> : !assets.length ? <p className="gold-empty">{text('Add a gold holding to see its value history.', 'أضف حيازة ذهب لعرض سجل قيمتها.')}</p> : performance?.history?.length ? <div className="gold-performance-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={performance.history} margin={{ top: 12, right: 10, left: 8, bottom: 0 }}><defs><linearGradient id="gold-performance-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor={performanceColor} stopOpacity={0.3}/><stop offset="95%" stopColor={performanceColor} stopOpacity={0.02}/></linearGradient></defs><CartesianGrid vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="date" tickFormatter={(value) => new Date(`${value}T12:00:00`).toLocaleDateString(isArabic ? 'ar-EG' : 'en-EG', { month: 'short', day: 'numeric' })} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }}/><YAxis width={78} domain={['dataMin - 100', 'dataMax + 100']} tickFormatter={(value) => money(value * 100, true, language)} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }}/><Tooltip labelFormatter={(value) => new Date(`${value}T12:00:00`).toLocaleDateString(isArabic ? 'ar-EG' : 'en-EG', { dateStyle: 'medium' })} formatter={(value) => [money(value * 100, false, language), text('Estimated portfolio value', 'القيمة التقديرية للمحفظة')]}/><Area type="monotone" dataKey="valueEgp" name={text('Portfolio value', 'قيمة المحفظة')} stroke={performanceColor} fill="url(#gold-performance-fill)" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }}/></AreaChart></ResponsiveContainer></div> : <p className="gold-empty">{text('No price history is available for this period.', 'لا يتوفر سجل أسعار لهذه الفترة.')}</p>}
      <p className="gold-history-note">{text('Daily movement is compared with the previous close. It is an estimated, unrealized price change—not profit since purchase. The chart applies your current holdings to historical prices.', 'تُحسب حركة اليوم مقارنة بإغلاق اليوم السابق. هذا تغير تقديري غير محقق في السعر، وليس ربحاً منذ الشراء. يعرض الرسم حيازاتك الحالية وفق الأسعار التاريخية.')}</p>
    </section>
    <section className="gold-assets-layout">
      <div className="panel gold-holding-form-panel"><div className="gold-section-heading"><div><h2>{editing ? text('Edit gold holding', 'تعديل حيازة الذهب') : text('Add gold holding', 'إضافة حيازة ذهب')}</h2><p>{text('Record the weight, karat, purchase date, time, and actual price.', 'سجل وزن الذهب وعياره وتاريخ ووقت الشراء والسعر الفعلي.')}</p></div></div>
        <form className="gold-holding-form" onSubmit={saveHolding}>
          <label className="field-label">{text('Weight', 'الوزن')} (g)<input className="form-input" type="number" min="0.001" max="100000" step="0.001" placeholder="e.g. 5" required value={form.grams} onChange={(event) => setForm((current) => ({ ...current, grams: event.target.value }))}/></label>
          <label className="field-label">{text('Gold purity', 'عيار الذهب')}<select className="form-input" value={form.karat} onChange={(event) => setForm((current) => ({ ...current, karat: event.target.value, purchasePriceEgp: '' }))}>{karats.map((karat) => <option key={karat} value={karat}>{text(`Karat ${karat}`, `عيار ${formatNumber(karat, language)}`)}</option>)}</select></label>
          <label className="field-label">{text('Purchase date', 'تاريخ الشراء')} <span>{text('(optional)', '(اختياري)')}</span><input className="form-input" type="date" value={form.purchaseDate} onChange={(event) => setForm((current) => ({ ...current, purchaseDate: event.target.value, purchasePriceEgp: '' }))}/></label>
          {form.purchaseDate && <>
            <label className="field-label">{text('Purchase time', 'وقت الشراء')}<input className="form-input" type="time" required step="60" value={form.purchaseTime} onChange={(event) => setForm((current) => ({ ...current, purchaseTime: event.target.value }))}/></label>
            <label className="field-label">{text('Actual purchase price per gram (EGP)', 'سعر الشراء الفعلي للجرام (جنيه)')}<input className="form-input" type="number" min="0.01" max="100000000" step="0.01" required value={form.purchasePriceEgp} onChange={(event) => setForm((current) => ({ ...current, purchasePriceEgp: event.target.value }))}/></label>
            <div className="gold-purchase-preview">
              {purchaseQuoteLoading && <span>{text('Loading the daily historical estimate…', 'جارٍ تحميل التقدير التاريخي اليومي…')}</span>}
              {purchaseQuote && <span>{text('Daily estimate (auto-filled)', 'التقدير اليومي (مُعبأ تلقائياً)')}: <strong>{money(purchaseQuote.buyEgp * 100, false, language)}</strong> / g</span>}
              {purchaseQuoteError && <span className="gold-price-error">{purchaseQuoteError}</span>}
              <span>{text('Recorded purchase cost', 'تكلفة الشراء المسجلة')}: <strong>{money(Number(form.grams || 0) * Number(form.purchasePriceEgp || 0) * 100, false, language)}</strong></span>
              <span>{text('Gramaty has daily history only. The time is saved for reference; enter your actual price if it differed.', 'يوفر جراماتي أسعاراً تاريخية يومية فقط. يُحفظ الوقت للرجوع إليه؛ أدخل سعرك الفعلي إذا اختلف.')}</span>
            </div>
          </>}
          <div className="gold-form-actions"><button className="button button-primary" disabled={busy}><Plus size={14}/>{busy ? text('Saving…', 'جارٍ الحفظ…') : editing ? text('Save changes', 'حفظ التغييرات') : text('Add holding', 'إضافة الحيازة')}</button>{editing && <button type="button" className="button button-outline" onClick={() => { setEditing(null); setForm(emptyHolding); }}><X size={14}/>{text('Cancel', 'إلغاء')}</button>}</div>
        </form>
      </div>
      <div className="panel gold-holdings-panel"><div className="gold-section-heading"><div><h2>{text('Your gold', 'ذهبك')}</h2><p>{text('Estimated values update with the market price.', 'تتحدث القيم التقديرية مع سعر السوق.')}</p></div></div>
        {loading ? <p className="gold-empty">{text('Loading your holdings…', 'جارٍ تحميل الحيازات…')}</p> : valuedAssets.length ? <div className="gold-holding-list">{valuedAssets.map((asset) => <article className="gold-holding-row" key={asset._id}><div className="gold-holding-mark"><Scale size={16}/></div><div className="gold-holding-info"><strong>{formatNumber(asset.grams, language)} g · {text(`Karat ${asset.karat}`, `عيار ${formatNumber(asset.karat, language)}`)}</strong><span>{asset.sellPriceEgp == null ? text('Price unavailable', 'السعر غير متاح') : `${money(asset.sellPriceEgp * 100, false, language)} / g · ${text('sell to shop', 'البيع للمحل')}`}</span>{asset.purchaseDate && <small>{text('Bought', 'تاريخ الشراء')}: {new Date(`${asset.purchaseDate}T12:00:00`).toLocaleDateString(isArabic ? 'ar-EG' : 'en-EG')}{asset.purchaseTime && ` · ${new Date(`${asset.purchaseDate}T${asset.purchaseTime}:00`).toLocaleTimeString(isArabic ? 'ar-EG' : 'en-EG', { hour: '2-digit', minute: '2-digit' })}`} · {money(asset.purchasePriceEgp * 100, false, language)} / g</small>}</div><div className="gold-holding-value"><strong>{asset.valueEgp == null ? '—' : money(asset.valueEgp * 100, false, language)}</strong><div><button type="button" className="icon-btn" title={text('Edit holding', 'تعديل الحيازة')} onClick={() => editHolding(asset)}><Pencil size={14}/></button><button type="button" className="icon-btn" title={text('Delete holding', 'حذف الحيازة')} disabled={busy} onClick={() => deleteHolding(asset)}><Trash2 size={14}/></button></div></div></article>)}</div> : <p className="gold-empty">{text('Add your first gold holding to see its estimated value.', 'أضف أول حيازة ذهب لعرض قيمتها التقديرية.')}</p>}
      </div>
    </section>
  </div>;
}
