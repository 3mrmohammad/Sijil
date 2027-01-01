const localeFor = (language) => language === 'ar' ? 'ar-EG' : 'en-EG';
export const money = (cents, compact = false, language = 'en') => new Intl.NumberFormat(localeFor(language), { style: 'currency', currency: 'EGP', notation: compact ? 'compact' : 'standard', maximumFractionDigits: compact ? 1 : 2 }).format((cents || 0) / 100);
export const shortDate = (date, language = 'en') => new Intl.DateTimeFormat(localeFor(language), { month: 'short', day: 'numeric' }).format(new Date(date));
export const formatNumber = (value, language = 'en') => new Intl.NumberFormat(localeFor(language), { useGrouping: false }).format(value);
export const isoDay = (date) => { const d = new Date(date); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const monthRange = () => { const now = new Date(); return { startDate: isoDay(new Date(now.getFullYear(), now.getMonth(), 1)), endDate: isoDay(now) }; };
