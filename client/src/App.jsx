import { useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Activity, ArrowDownLeft, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, Camera, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, CircleDot, CircleHelp, CircleSlash, Command, Coins, CreditCard, FileText, Filter, HeartPulse, LayoutDashboard, LogOut, Menu, MoreHorizontal, Plus, Search, Settings2, SkipForward, Trash2, TrendingDown, TrendingUp, Wallet, X, BookOpen, Repeat2, Download, Upload, Pencil, Globe2, Flame, LockKeyhole, ShieldCheck, Target, Tent, TimerReset, Maximize2, NotebookPen } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { json, query, request } from './services/api.js';
import { formatNumber, isoDay, money, monthRange, shortDate } from './utils/finance.js';
import { localizeUi } from './utils/i18n.js';
import FinanceGoals from './FinanceGoals.jsx';
import GoldAssets from './GoldAssets.jsx';
import Camps, { CampAdmin, CampDetail } from './CampPages.jsx';

const COLORS = ['#5483ec', '#80b3a4', '#e7a867', '#9e8be7', '#e87982', '#6da5c7', '#b8a06a'];
const DEFAULT_PRIMARY_COLOR = '#5583e8';
const HABIT_START = '2020-01-01';
const today = () => isoDay(new Date());
function useTheme() {
  const [dark, setDark] = useState(() => localStorage.getItem('finance-theme') === 'dark');
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); localStorage.setItem('finance-theme', dark ? 'dark' : 'light'); }, [dark]);
  return [dark, () => setDark((v) => !v), setDark];
}
function App() {
  const [dark, toggleTheme, setDark] = useTheme();
  const [language, setLanguage] = useState(() => localStorage.getItem('sijil-language') || 'en');
  const [fontFamily, setFontFamily] = useState(() => localStorage.getItem('sijil-font-family') || (localStorage.getItem('sijil-language') === 'ar' ? 'Cairo' : 'Nunito'));
  const [primaryColor, setPrimaryColor] = useState(() => localStorage.getItem('sijil-primary-color') || DEFAULT_PRIMARY_COLOR);
  const [user, setUser] = useState(undefined);
  const [authLoadError, setAuthLoadError] = useState('');
  const [authRetry, setAuthRetry] = useState(0);
  const [authSkipped, setAuthSkipped] = useState(false);
  const [themeReady, setThemeReady] = useState(false);
  const [categories, setCategories] = useState([]);
  const [modal, setModal] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [mobileNav, setMobileNav] = useState(false);
  const isArabic = language === 'ar';
  const location = useLocation();
  const navigate = useNavigate();
  const refresh = () => setRefreshKey((n) => n + 1);
  useEffect(() => {
    if (authSkipped) return;
    let active = true;
    const slowLoadTimer = window.setTimeout(() => {
      if (active) setAuthLoadError('The workspace check is taking too long. You can retry or continue to sign in.');
    }, 8000);
    request('/auth/me').then((result) => {
      if (!active) return;
      setDark(result.user.settings?.theme === 'dark');
      setLanguage(result.user.settings?.language || 'en');
      setFontFamily(result.user.settings?.fontFamily || (result.user.settings?.language === 'ar' ? 'Cairo' : 'Nunito'));
      setPrimaryColor(result.user.settings?.primaryColor || DEFAULT_PRIMARY_COLOR);
      setUser(result.user);
      setThemeReady(true);
      setAuthLoadError('');
    }).catch((error) => {
      if (!active) return;
      if (error.status === 401) {
        setUser(null);
        setThemeReady(true);
        return;
      }
      setAuthLoadError(error.message || 'Could not connect to the API. Check that the server is running, then retry.');
    });
    return () => { active = false; window.clearTimeout(slowLoadTimer); };
  }, [authRetry, authSkipped, setDark]);
  useEffect(() => { const isArabic = language === 'ar'; document.documentElement.lang = language; document.documentElement.dir = isArabic ? 'rtl' : 'ltr'; document.title = isArabic ? 'سِجِل | إدارة الحياة' : 'Sijil | Life management'; localStorage.setItem('sijil-language', language); }, [language]);
  useEffect(() => { document.body.dir = language === 'ar' ? 'rtl' : 'ltr'; }, [language]);
  useEffect(() => { document.documentElement.style.setProperty('--primary-color', primaryColor); localStorage.setItem('sijil-primary-color', primaryColor); }, [primaryColor]);
  useEffect(() => { document.documentElement.style.setProperty('--app-font', `'${fontFamily}'`); document.documentElement.style.fontFamily = `'${fontFamily}', sans-serif`; localStorage.setItem('sijil-font-family', fontFamily); }, [fontFamily]);
  useEffect(() => localizeUi(language), [language]);
  useEffect(() => { if (user && themeReady) request('/settings', json('PUT', { theme: dark ? 'dark' : 'light' })).catch(() => {}); }, [dark, user?.id, themeReady]);
  useEffect(() => {
    if (!user || !themeReady) return;
    const nextFont = language === 'ar' ? 'Cairo' : (fontFamily === 'Cairo' ? 'Nunito' : fontFamily);
    if (nextFont !== fontFamily) { setFontFamily(nextFont); request('/settings', json('PUT', { fontFamily: nextFont })).catch(() => {}); }
  }, [fontFamily, language, themeReady, user?.id]);
  useEffect(() => { if (!user?.id) return; request('/categories').then(setCategories).catch(() => setCategories([])); }, [refreshKey, user?.id]);
  useEffect(() => setMobileNav(false), [location.pathname]);
  useEffect(() => {
    const workspace = document.querySelector('.workspace');
    if (!workspace) return undefined;
    workspace.tabIndex = 0; workspace.setAttribute('role', 'link'); workspace.setAttribute('aria-label', isArabic ? 'فتح إعدادات المساحة الشخصية' : 'Open personal workspace settings');
    const open = () => navigate('/profile'); const keydown = (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } };
    workspace.addEventListener('click', open); workspace.addEventListener('keydown', keydown);
    return () => { workspace.removeEventListener('click', open); workspace.removeEventListener('keydown', keydown); };
  }, [isArabic, location.pathname, navigate, user?.id]);
  useEffect(() => {
    const card = document.querySelector('.help-card');
    if (!card) return undefined;
    card.tabIndex = 0; card.setAttribute('role', 'link'); card.setAttribute('aria-label', isArabic ? 'افتح دليل استخدام سِجِل' : 'Open the Sijil help guide');
    const action = card.querySelector('button'); if (action) action.textContent = isArabic ? 'دليل الاستخدام' : 'Open app guide';
    const open = (event) => { if (event.target.closest('button')) { event.preventDefault(); event.stopPropagation(); } navigate('/help'); };
    const keydown = (event) => { if ((event.key === 'Enter' || event.key === ' ') && !event.target.closest('button')) { event.preventDefault(); navigate('/help'); } };
    card.addEventListener('click', open, true); card.addEventListener('keydown', keydown);
    return () => { card.removeEventListener('click', open, true); card.removeEventListener('keydown', keydown); };
  }, [isArabic, location.pathname, navigate, user?.id]);
  useEffect(() => { const onShortcut = (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); navigate('/transactions'); document.querySelector('.search-field input')?.focus(); } }; window.addEventListener('keydown', onShortcut); return () => window.removeEventListener('keydown', onShortcut); }, [navigate]);
  const openAdd = (type) => setModal({ type, transaction: null });
  const onSaved = () => { setModal(null); refresh(); };
  if (location.pathname === '/privacy') return <PrivacyPolicy language={language}/>;
  if (user === undefined) return <div className="auth-loading">{authLoadError ? <div className="auth-loading-error"><strong>Could not load your workspace</strong><p>{authLoadError}</p><div className="auth-loading-actions"><button className="button button-outline" onClick={() => { setAuthLoadError(''); setAuthSkipped(false); setAuthRetry((n) => n + 1); }}>Retry</button><button className="button button-primary" onClick={() => { setAuthSkipped(true); setUser(null); setThemeReady(true); }}>Continue to sign in</button></div></div> : 'Loading your private workspace...'}</div>;
  if (!user) return <AuthScreen language={language} onSignedIn={(nextUser) => { setDark(nextUser.settings?.theme === 'dark'); setLanguage(nextUser.settings?.language || 'en'); setFontFamily(nextUser.settings?.fontFamily || (nextUser.settings?.language === 'ar' ? 'Cairo' : 'Nunito')); setPrimaryColor(nextUser.settings?.primaryColor || DEFAULT_PRIMARY_COLOR); setUser(nextUser); setThemeReady(true); }}/>;
  return <div className="app-shell">
    {mobileNav && <button className="mobile-scrim" onClick={() => setMobileNav(false)} aria-label="Close navigation" />}
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <NavLink to="/" end className="brand" aria-label="Go to home"><span className="brand-symbol"><img src="/sijil-symbol.png" alt=""/></span><span className="brand-wordmark">{isArabic ? 'سِجِل' : 'sijil'}</span><button type="button" className="icon-btn close-nav" onClick={(event) => { event.preventDefault(); event.stopPropagation(); setMobileNav(false); }}><X size={17}/></button></NavLink>
      <div className="workspace"><div className="workspace-avatar">{user.name.slice(0, 1).toUpperCase()}</div><div className="workspace-copy"><strong>{isArabic ? `مساحة ${user.name}` : `${user.name}’s space`}</strong><span>{isArabic ? 'مساحة شخصية' : 'Personal workspace'}</span></div><ChevronDown size={15} className="muted-icon" /></div>
      <div className="nav-label">{isArabic ? 'مساحة العمل' : 'WORKSPACE'}</div>
      <nav className="nav-list">
        <NavLink to="/" end className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><LayoutDashboard size={17}/>{isArabic ? 'نظرة عامة' : 'Overview'}</NavLink>
        <NavLink to="/finance" className={({ isActive }) => `nav-item ${isActive || ['/transactions','/assets','/finance/goals'].includes(location.pathname) ? 'active' : ''}`}><Wallet size={17}/>{isArabic ? 'المالية' : 'Finance'}</NavLink>
        <NavLink to="/habits" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Repeat2 size={17}/>{isArabic ? 'العادات' : 'Habits'}</NavLink>
        <NavLink to="/camps" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Tent size={17}/>{isArabic ? 'المخيمات' : 'Camps'}</NavLink>
        <NavLink to="/health" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><HeartPulse size={17}/>{isArabic ? 'الصحة' : 'Health'}</NavLink>
        <NavLink to="/planning" className={({ isActive }) => `nav-item ${isActive || location.pathname === '/notes' ? 'active' : ''}`}><BookOpen size={17}/>{isArabic ? 'المخطط' : 'Planning'}</NavLink>
        <NavLink to="/data" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><Download size={17}/>{isArabic ? 'بياناتك' : 'Your data'}</NavLink>
        <NavLink to="/privacy" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}><ShieldCheck size={17}/>{isArabic ? 'الخصوصية' : 'Privacy'}</NavLink>
      </nav>
      <div className="sidebar-bottom">
        <NavLink to="/profile" className="nav-item settings-shortcut"><Settings2 size={17}/>{isArabic ? 'الإعدادات' : 'Settings'}<ArrowRight size={14}/></NavLink>
        <div className="help-card"><div className="help-icon"><CircleHelp size={16}/></div><strong>Need a hand?</strong><span>Your finances, made simple.</span><button onClick={() => navigate('/transactions')}>View transactions <ArrowRight size={13}/></button></div>
        <div className="profile-row"><NavLink className="profile-link" to="/profile"><div className="profile-avatar">{user.name.slice(0, 1).toUpperCase()}</div><div className="profile-copy"><strong>{user.name}</strong><span>{isArabic ? 'إعدادات الملف الشخصي' : 'Profile settings'}</span></div></NavLink><button className="icon-btn profile-logout" aria-label={isArabic ? 'تسجيل الخروج' : 'Sign out'} title={isArabic ? 'تسجيل الخروج' : 'Sign out'} onClick={async () => { await request('/auth/logout', { method: 'POST' }); setUser(null); }}><LogOut size={15}/></button></div>
      </div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="icon-btn menu-btn" onClick={() => setMobileNav(true)} aria-label={isArabic ? 'فتح القائمة' : 'Open menu'}><Menu size={19}/></button><span className="breadcrumb"><button className="breadcrumb-link" onClick={() => navigate('/')}>{isArabic ? 'المساحة الشخصية' : 'Personal space'}</button><ChevronRight size={14}/> <button className="breadcrumb-link breadcrumb-current" onClick={() => navigate(location.pathname.startsWith('/habits/') ? '/habits' : location.pathname)}>{location.pathname === '/transactions' ? (isArabic ? 'المعاملات' : 'Transactions') : location.pathname === '/habits' || location.pathname.startsWith('/habits/') ? (isArabic ? 'العادات' : 'Habits') : location.pathname === '/health' ? (isArabic ? 'الصحة' : 'Health') : location.pathname === '/finance/goals' ? (isArabic ? 'الأهداف المالية' : 'Finance goals') : location.pathname === '/assets' ? (isArabic ? 'الأصول' : 'Assets') : location.pathname === '/notes' ? (isArabic ? 'المخطط' : 'Planner') : location.pathname === '/data' ? (isArabic ? 'بياناتك' : 'Your data') : location.pathname === '/profile' ? (isArabic ? 'إعدادات الملف الشخصي' : 'Profile settings') : (isArabic ? 'نظرة عامة' : 'Overview')}</button></span></div><div className="topbar-actions"><button className="quiet-button top-search" onClick={() => navigate('/transactions')}><Search size={15}/>{isArabic ? 'ابحث في المعاملات' : 'Search transactions'} <kbd><Command size={11}/> K</kbd></button><span className="topbar-divider"/><button className="top-avatar top-profile-button" onClick={() => navigate('/profile')} aria-label={isArabic ? 'إعدادات الملف الشخصي' : 'Profile settings'} title={isArabic ? 'إعدادات الملف الشخصي' : 'Profile settings'}>{user.name.slice(0, 1).toUpperCase()}</button></div></header>
      <Routes>
        <Route path="/" element={<DashboardLite user={user} refreshKey={refreshKey} language={language}/>} />
        <Route path="/finance" element={<FinanceHome categories={categories} refreshKey={refreshKey} openAdd={openAdd} edit={(transaction) => setModal({ type: transaction.type, transaction })} language={language}/>} />
        <Route path="/transactions" element={<Transactions categories={categories} refreshKey={refreshKey} openAdd={openAdd} edit={(transaction) => setModal({ type: transaction.type, transaction })} onSaved={refresh} language={language} />} />
        <Route path="/habits" element={<Habits refreshKey={refreshKey} onChanged={refresh}/>} />
        <Route path="/habits/:id" element={<HabitDetail language={language}/>} />
        <Route path="/camps" element={<Camps user={user}/>} />
        <Route path="/camps/admin" element={<CampAdmin/>} />
        <Route path="/camps/:id" element={<CampDetail/>} />
        <Route path="/health" element={<Health language={language}/>} />
        <Route path="/help" element={<HelpCenter language={language}/>} />
        <Route path="/finance/goals" element={<FinanceGoals language={language}/>} />
        <Route path="/assets" element={<GoldAssets language={language}/>} />
        <Route path="/planning" element={<Notes refreshKey={refreshKey}/>} />
        <Route path="/notes" element={<Notes refreshKey={refreshKey}/>} />
        <Route path="/journal" element={<JournalBlockEditor/>} />
        <Route path="/data" element={<DataPortability/>} />
        <Route path="/profile" element={<ProfileSettings user={user} language={language} onLanguageChange={setLanguage} primaryColor={primaryColor} onPrimaryColorChange={setPrimaryColor} dark={dark} onToggleTheme={toggleTheme}/>} />
        <Route path="*" element={<DashboardLite user={user} refreshKey={refreshKey} language={language}/>} />
      </Routes>
      {location.pathname === '/profile' && <><FontSettings language={language} fontFamily={fontFamily} onFontFamilyChange={setFontFamily}/><AccountActions user={user} language={language} onSignOut={async () => { await request('/auth/logout', { method: 'POST' }); setUser(null); }}/></>}
    </main>
    <StudySessionDock language={language}/>
    {modal && <TransactionModal key={`${modal.transaction?._id || 'new'}-${modal.type}`} type={modal.type} transaction={modal.transaction} categories={categories} onClose={() => setModal(null)} onSaved={onSaved} onCategoryAdded={(category) => setCategories((items) => [...items, category])}/>} 
  </div>;
}

function HelpCenter({ language }) {
  const navigate = useNavigate(); const isArabic = language === 'ar'; const text = (en, ar) => isArabic ? ar : en;
  const guides = [
    { title: text('Record a transaction', 'تسجيل معاملة'), body: text('Open Finance and use Add income or Add expense. Set the amount, date, category or source, and optional details. Search without a date filter to find older transactions.', 'افتح المالية واختر إضافة دخل أو إضافة مصروف، ثم أدخل المبلغ والتاريخ والتصنيف أو المصدر والتفاصيل الاختيارية. ابحث دون تحديد فترة للعثور على معاملات أقدم.'), path: '/finance', action: text('Open Finance', 'فتح المالية') },
    { title: text('Track habits', 'متابعة العادات'), body: text('Open Habits to create a habit. On its calendar, click a day to mark it complete, partial, or missed. Measurable habits open their detail page so you can enter a value.', 'افتح العادات لإنشاء عادة. من التقويم اضغط على اليوم لتحديدها مكتملة أو جزئية أو فائتة. افتح صفحة العادة القابلة للقياس لإدخال قيمتها.'), path: '/habits', action: text('Open Habits', 'فتح العادات') },
    { title: text('Plan your time', 'تنظيم وقتك'), body: text('Planning keeps weekly, monthly, quarterly, and yearly plans. In the weekly view, add tasks and assign them to a day. Use the Journal button for longer notes.', 'يحتوي التخطيط على خطط أسبوعية وشهرية وربع سنوية وسنوية. في الخطة الأسبوعية أضف المهام وحدد يومها. استخدم اليوميات للملاحظات المطولة.'), path: '/planning', action: text('Open Planning', 'فتح التخطيط') },
    { title: text('Write a journal page', 'كتابة صفحة يوميات'), body: text('Create a page, use the insert toolbar for headings, bullets, to-dos, toggles, or images, then save it. Import or export a page as a Markdown .md file.', 'أنشئ صفحة واستخدم شريط الإدراج للعناوين والقوائم والمهام والمحتوى القابل للطي والصور، ثم احفظها. يمكنك استيراد الصفحة أو تصديرها كملف Markdown بامتداد md.'), path: '/journal', action: text('Open Journal', 'فتح اليوميات') },
    { title: text('Join a community challenge', 'الانضمام إلى تحدٍ مجتمعي'), body: text('Open Camps, choose a challenge, and join. Check in on your progress and share a success update with camp members.', 'افتح المخيمات واختر تحدياً وانضم إليه. سجّل تقدمك وشارك إنجازاتك مع أعضاء المخيم.'), path: '/camps', action: text('Open Camps', 'فتح المخيمات') },
    { title: text('Change app preferences', 'تغيير تفضيلات التطبيق'), body: text('Use Settings to change language, font, theme, and accent color. English offers Nunito or Roboto; Arabic uses Cairo.', 'استخدم الإعدادات لتغيير اللغة والخط والمظهر واللون. للإنجليزية Nunito أو Roboto، وللعربية Cairo.'), path: '/profile', action: text('Open Settings', 'فتح الإعدادات') },
  ];
  return <div className="content-wrap help-center"><Heading eyebrow={text('GETTING STARTED', 'دليل الاستخدام')} title={text('How to use Sijil', 'كيفية استخدام سِجِل')} description={text('Quick instructions for the main parts of your workspace.', 'إرشادات سريعة للأقسام الرئيسية في مساحتك.')}/><div className="help-guide-grid">{guides.map((guide) => <article className="panel help-guide-card" key={guide.title}><div><h2>{guide.title}</h2><p>{guide.body}</p></div><button className="button button-outline" onClick={() => navigate(guide.path)}>{guide.action}<ArrowRight size={14}/></button></article>)}</div></div>;
}

function AuthScreen({ onSignedIn, language = 'en' }) {
  const [mode, setMode] = useState('login'); const [email, setEmail] = useState(''); const [name, setName] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [actionLink, setActionLink] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const token = new URLSearchParams(window.location.search).get('token');
  useEffect(() => { if (window.location.pathname === '/verify-email' && token) request('/auth/verify-email', json('POST', { token })).then((r) => onSignedIn(r.user)).catch((e) => setError(e.message)); }, []);
  useEffect(() => {
    if (mode !== 'login' || !import.meta.env.VITE_GOOGLE_CLIENT_ID) return;
    let script = document.querySelector('#google-identity-script');
    if (!script) { script = document.createElement('script'); script.id = 'google-identity-script'; script.src = 'https://accounts.google.com/gsi/client'; script.async = true; document.head.appendChild(script); }
    const setup = () => { const target = document.getElementById('google-auth-button'); if (!target || !window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({ client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID, callback: async ({ credential }) => { try { const r = await request('/auth/google', json('POST', { credential })); onSignedIn(r.user); } catch (e) { setError(e.message); } } });
      window.google.accounts.id.renderButton(target, { theme: 'outline', size: 'large', width: 340 });
    };
    script.addEventListener('load', setup, { once: true }); if (window.google?.accounts?.id) setup();
    return () => script.removeEventListener('load', setup);
  }, [mode]);
  const submit = async (event) => { event.preventDefault(); setError(''); setMessage(''); setActionLink(''); setBusy(true); try {
    const path = mode === 'register' ? '/auth/register' : mode === 'forgot' ? '/auth/forgot-password' : mode === 'reset' ? '/auth/reset-password' : '/auth/login';
    const body = mode === 'register' ? { name, email, password } : mode === 'forgot' ? { email } : mode === 'reset' ? { token, password } : { email, password };
    const result = await request(path, json('POST', body)); if (result.user) onSignedIn(result.user); else { setMessage(result.message); setActionLink(result.verificationUrl || result.resetUrl || ''); }
  } catch (e) { setError(e.message); setActionLink(e.verificationUrl || ''); } finally { setBusy(false); } };
  const recovery = window.location.pathname === '/reset-password' ? 'reset' : window.location.pathname === '/verify-email' ? 'verify' : mode;
  return <main className="auth-screen"><section className="auth-card"><div className="brand auth-brand"><span className="brand-symbol"><img src="/sijil-symbol.png" alt=""/></span><span className="brand-wordmark">{language === 'ar' ? 'سِجِل' : 'sijil'}</span></div><h1>{recovery === 'register' ? 'Create your account' : recovery === 'forgot' ? 'Reset your password' : recovery === 'reset' ? 'Choose a new password' : recovery === 'verify' ? 'Verify your email' : 'Welcome back'}</h1><p className="auth-subtitle">{language === 'ar' ? 'تبقى أموالك وعاداتك وصحتك وملاحظاتك خاصة بحسابك.' : 'Your finances, habits, health, and notes stay private to your account.'}</p>
    {error && <div className="error-banner">{error}{actionLink && <a className="dev-action-link" href={actionLink}>Open one-time verification link</a>}</div>}{error.includes('Verify your email') && !actionLink && <button className="resend-link" onClick={async () => { try { const r = await request('/auth/resend-verification', json('POST', { email })); setMessage(r.message); setActionLink(r.verificationUrl || ''); setError(''); } catch (e) { setError(e.message); } }}>Resend verification email</button>}{message && <div className="success-banner">{message}{actionLink && <a className="dev-action-link" href={actionLink}>Open one-time link</a>}</div>}
    {recovery !== 'verify' && <form className="auth-form" onSubmit={submit}>{recovery === 'register' && <label className="field-label">Name<input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required maxLength="100"/></label>}{recovery !== 'reset' && <label className="field-label">Email<input className="form-input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} required/></label>}{!['forgot'].includes(recovery) && <label className="field-label">Password<input className="form-input" type="password" autoComplete={recovery === 'register' ? 'new-password' : 'current-password'} minLength="10" value={password} onChange={(e) => setPassword(e.target.value)} required/></label>}<button className="button button-primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : recovery === 'register' ? 'Create account' : recovery === 'forgot' ? 'Send reset link' : recovery === 'reset' ? 'Update password' : 'Sign in'}</button></form>}
    {recovery === 'login' && <><div className="auth-links"><button onClick={() => { setMode('forgot'); setError(''); }}>Forgot password?</button><span>New here? <button onClick={() => { setMode('register'); setError(''); }}>Create an account</button></span></div>{import.meta.env.VITE_GOOGLE_CLIENT_ID && <><div className="auth-divider">or continue with</div><div id="google-auth-button" className="google-button"/></>}</>}
    {recovery === 'register' && <div className="auth-links centered"><button onClick={() => setMode('login')}>Already have an account? Sign in</button></div>}{['forgot', 'reset', 'verify'].includes(recovery) && <div className="auth-links centered"><button onClick={() => { history.replaceState(null, '', '/'); setMode('login'); setError(''); }}>Return to sign in</button></div>}<a className="privacy-auth-link" href="/privacy">Privacy policy</a>
  </section></main>;
}

function PrivacyPolicy({ language = 'en' }) {
  const arabic = language === 'ar';
  return <main className="privacy-page"><article className="privacy-card"><a className="privacy-back" href="/">← {arabic ? 'العودة إلى سِجِل' : 'Back to Sijil'}</a><div className="eyebrow">SIJIL</div><h1>{arabic ? 'سياسة الخصوصية' : 'Privacy policy'}</h1><p className="privacy-updated">{arabic ? 'آخر تحديث: ٢٩ ديسمبر ٢٠٢٦' : 'Last updated: December 29, 2026'}</p>{arabic ? <><h2>المعلومات التي نخزنها</h2><p>يخزن سِجِل بيانات الحساب والمعاملات والعادات والمخططات والملاحظات التي تضيفها. يمكنك أيضاً حفظ قياسات الوزن والسعرات وصور التقدم في قسم الصحة. تُحفظ هذه البيانات في قاعدة بيانات النشر الخاصة بالتطبيق.</p><h2>تسجيل الدخول والخدمات</h2><p>يستخدم تسجيل الدخول المعتاد ملفات تعريف ارتباط للجلسة. عند استخدام Google، يتحقق سِجِل من بيانات الاعتماد ويخزن معرّف Google ومعلومات الحساب اللازمة لتسجيل الدخول. عند تفعيل البريد، يعالج Resend رسائل التحقق وإعادة تعيين كلمة المرور.</p><h2>النسخ والتواصل</h2><p>يمكنك تنزيل نسخة JSON من بياناتك أو استيراد نسخة إلى حسابك. تتضمن النسخة سجلات الصحة، لكنها لا تتضمن صور التقدم. لا تُستخدم بياناتك للإعلانات ولا تُباع. تبقى البيانات في الحساب حتى تحذفها عبر الميزات المتاحة أو يحذفها مسؤول النشر.</p><h2>الخصوصية والأمان</h2><p>تُحمى الجلسات بملفات تعريف ارتباط آمنة في الإنتاج، وتُقيّد الاستعلامات بحسابك. تواصل مع مسؤول نشر سِجِل لأي أسئلة عن الخصوصية أو طلبات البيانات.</p></> : <><h2>Information stored</h2><p>Sijil stores the account details, transactions, habits, plans, goals, assets, and notes you add. You can also save weight and calorie entries and progress photos in Health. This information is kept in the database configured for this deployment.</p><h2>Sign-in and service providers</h2><p>Password sign-in uses session cookies. If you use Google sign-in, Sijil verifies the Google credential and stores the Google account identifier and account details needed for sign-in. Gold asset pricing requests retrieve Egyptian market prices from Gramaty; no personal account data is sent to the provider. When email delivery is enabled, Resend processes verification and password-reset messages.</p><h2>Backups and sharing</h2><p>You can download a JSON copy of your data or import a backup into your account. Health logs are included, but progress photos are not. Sijil does not sell your data or use it for advertising. Account data remains until you remove it with available features or the deployment administrator removes it.</p><h2>Privacy and security</h2><p>Production sessions use secure cookies, and records are scoped to your account. Contact the Sijil deployment administrator with privacy questions or data requests.</p></>}<a className="privacy-back privacy-bottom-link" href="/">{arabic ? 'العودة إلى التطبيق' : 'Return to the app'}</a></article></main>;
}

function Habits({ refreshKey, onChanged }) {
  const navigate = useNavigate();
  const [data, setData] = useState({ habits: [], entries: [] }); const [editingDay, setEditingDay] = useState(null); const [editingConfig, setEditingConfig] = useState(null); const [confirmDelete, setConfirmDelete] = useState(null); const [name, setName] = useState(''); const [folder, setFolder] = useState('General'); const [measurable, setMeasurable] = useState(false); const [targetHours, setTargetHours] = useState('1'); const [color, setColor] = useState('#5483ec'); const [error, setError] = useState(''); const [date, setDate] = useState(today());
  useEffect(() => { request('/habits').then(setData).catch((e) => setError(e.message)); }, [refreshKey]);
  const saveHabit = async (e) => { e.preventDefault(); try { await request('/habits', json('POST', { name, folder, measurable, targetMinutes: Math.round(Number(targetHours) * 60), color })); setName(''); onChanged(); } catch (e) { setError(e.message); } };
  const quickHabitAction = async (habit) => {
    const entry = data.entries.find((row) => row.habitId === habit._id && row.date === today());
    if (habit.measurable || (entry && !['completed', 'missed'].includes(entry.status))) { setEditingDay({ habitId: habit._id, date: today() }); return; }
    try {
      const status = entry?.status === 'completed' ? 'missed' : 'completed';
      const saved = await request(`/habits/${habit._id}/entries/${today()}`, json('PUT', { status, note: entry?.note || '', minutes: entry?.minutes || 0 }));
      setData((previous) => ({ ...previous, entries: [...previous.entries.filter((row) => !(row.habitId === saved.habitId && row.date === saved.date)), saved] }));
    } catch (e) { setError(e.message); }
  };
  const groups = data.habits.reduce((all, habit) => { const key = habit.folder || 'General'; (all[key] ||= []).push(habit); return all; }, {}); const editingDayHabit = editingDay && data.habits.find((habit) => habit._id === editingDay.habitId); const editingEntry = editingDay && data.entries.find((entry) => entry.habitId === editingDay.habitId && entry.date === editingDay.date);
  const renderHabit = (habit) => { const entries = data.entries.filter((r) => r.habitId === habit._id); const firstDay = HABIT_START; const viewDays = []; const dayCursor = new Date(`${firstDay}T00:00:00.000Z`); const dayEnd = new Date(`${date}T00:00:00.000Z`); while (dayCursor <= dayEnd) { viewDays.push(dayCursor.toISOString().slice(0, 10)); dayCursor.setUTCDate(dayCursor.getUTCDate() + 1); } const entryByDate = new Map(entries.map((entry) => [entry.date, entry])); const done = entries.filter((r) => r.status === 'completed' && r.date >= HABIT_START).length; const dateEnd = new Date(`${date}T12:00:00`); const from7 = new Date(dateEnd); from7.setDate(from7.getDate() - 6); const from30 = new Date(dateEnd); from30.setDate(from30.getDate() - 29); const pct = (from) => { const start = from < new Date(`${HABIT_START}T12:00:00`) ? new Date(`${HABIT_START}T12:00:00`) : from; const count = Math.max(0, Math.floor((dateEnd - start) / 86400000) + 1); const completed = entries.filter((entry) => entry.status === 'completed' && entry.date >= isoDay(start) && entry.date <= date).length; return count ? Math.round(completed / count * 100) : 0; }; let streak = 0; let priorWasSkip = false; for (let i = 0; i < 3650; i++) { const dayDate = new Date(`${date}T12:00:00Z`); dayDate.setUTCDate(dayDate.getUTCDate() - i); const day = dayDate.toISOString().slice(0, 10); if (day < HABIT_START) break; const entry = entryByDate.get(day); const status = entry?.status || 'missed'; const qualifies = habit.measurable ? (entry?.minutes || 0) >= Math.ceil((habit.targetMinutes || 60) / 2) : status === 'completed'; if (qualifies) { streak++; priorWasSkip = false; } else if (status === 'partial') priorWasSkip = false; else if (status === 'skipped' && !priorWasSkip) priorWasSkip = true; else break; } const elapsed = Math.max(1, Math.floor((dateEnd - new Date(`${HABIT_START}T12:00:00`)) / 86400000) + 1); const todayEntry = entryByDate.get(today()); const todayMinutes = todayEntry?.minutes || 0; const progress = habit.measurable ? Math.min(1, todayMinutes / (habit.targetMinutes || 60)) : 0; return <section className="panel habit-card" key={habit._id}><div className="habit-card-head"><button type="button" className="habit-open" onClick={() => navigate(`/habits/${habit._id}`)}><h2>{habit.name}</h2><p>{habit.measurable ? `${(todayMinutes / 60).toFixed(1)} / ${((habit.targetMinutes || 60) / 60).toFixed(1)} hours today` : `${Math.round(done / elapsed * 100)}% of days completed · ${done} completed`}</p>{habit.measurable && <div className="habit-target-track"><i><b style={{ width: `${progress * 100}%`, background: habit.color || '#5483ec' }}/></i><small>{Math.round(progress * 100)}%</small></div>}<span className="habit-streak"><Flame size={17} fill="currentColor"/><strong>{streak}</strong><b>day streak</b></span></button><div className="habit-actions"><button type="button" className="habit-today-button" title={`Set ${habit.name} status for today`} onClick={() => setEditingDay({ habitId: habit._id, date: today() })}><CalendarDays size={13}/><span>{todayMinutes ? `${todayMinutes} min` : todayEntry?.status === 'completed' ? 'Done' : todayEntry?.status === 'partial' ? 'Partially done' : todayEntry?.status === 'skipped' ? 'Skip' : 'Uncompleted'}</span></button><button className="icon-btn" title="Edit habit" onClick={() => setEditingConfig(habit)}><Pencil size={15}/></button><button className="icon-btn" title="Delete habit" onClick={() => setConfirmDelete(habit)}><Trash2 size={16}/></button></div></div><HabitCalendar days={viewDays.map((day) => { const entry = entryByDate.get(day); return { date: day, status: habit.measurable && entry ? (entry.minutes >= (habit.targetMinutes || 60) ? 'completed' : entry.minutes >= Math.ceil((habit.targetMinutes || 60) / 2) ? 'partial' : 'missed') : entry?.status || 'missed', progress: habit.measurable ? Math.min(1, (entry?.minutes || 0) / (habit.targetMinutes || 60)) : entry?.status === 'completed' ? 1 : entry?.status === 'partial' ? 0.5 : undefined, color: habit.color, note: entry?.note || '' }; })} endAtLatest scrollKey={date} onSelectDay={(day) => setEditingDay({ habitId: habit._id, date: day })}/><div className="habit-calendar-labels"><span>{viewDays[0] || date}</span><span>{viewDays.at(-1) || date}</span></div>{!habit.measurable && <div className="habit-stats"><div><span>Last 7 days</span><strong>{pct(from7)}%</strong><i><b style={{ width: `${pct(from7)}%` }}/></i></div><div><span>Last 30 days</span><strong>{pct(from30)}%</strong><i><b style={{ width: `${pct(from30)}%` }}/></i></div></div>}</section>; };
  return <div className="content-wrap"><Heading eyebrow="YOUR ROUTINES" title="Habits" description="Green means done, light green means skipped, and gray means uncompleted. Click any day to edit its status or add a note."/><div className="panel habit-create"><form onSubmit={saveHabit}><input className="form-input" placeholder="Add a habit, for example Study" value={name} onChange={(e) => setName(e.target.value)} maxLength="100" required/><input className="form-input folder-input" value={folder} onChange={(e) => setFolder(e.target.value)} placeholder="Folder" maxLength="80" aria-label="Habit folder"/><label className="habit-measurable-choice">Measurable<select className="form-input" value={measurable ? 'yes' : 'no'} onChange={(e) => setMeasurable(e.target.value === 'yes')}><option value="no">No</option><option value="yes">Yes</option></select></label>{measurable && <label className="habit-target-field">Daily target (hours)<input className="form-input" type="number" min="0.25" max="24" step="0.25" value={targetHours} onChange={(e) => setTargetHours(e.target.value)}/></label>}<label className="habit-color-field">Color<input type="color" value={color} onChange={(e) => setColor(e.target.value)} aria-label="Habit color"/></label><button className="button button-primary"><Plus size={15}/>Add habit</button></form><label className="habit-date">End date <input type="date" value={date} onChange={(e) => setDate(e.target.value)}/></label></div>{data.habits.length > 0 && <section className="panel habit-quick-panel"><div className="habit-quick-heading"><div><h2>Today at a glance</h2><p>Update each habit here without scrolling through its history.</p></div><span>{today()}</span></div><div className="habit-quick-grid">{data.habits.map((habit) => { const entry = data.entries.find((row) => row.habitId === habit._id && row.date === today()); const doneToday = habit.measurable ? (entry?.minutes || 0) >= (habit.targetMinutes || 60) : entry?.status === 'completed'; const detail = habit.measurable ? `${entry?.minutes || 0} / ${habit.targetMinutes || 60} min` : doneToday ? 'Done today' : 'Not done yet'; return <div className="habit-quick-item" key={habit._id}><span className="habit-quick-dot" style={{ background: habit.color || '#5483ec' }}/><div className="habit-quick-copy"><strong>{habit.name}</strong><small>{detail}</small></div><button type="button" className={`habit-quick-button ${doneToday ? 'is-done' : ''}`} onClick={() => quickHabitAction(habit)} aria-label={habit.measurable ? `Study ${habit.name}` : `${doneToday ? 'Mark uncompleted' : 'Mark done'}: ${habit.name}`}>{habit.measurable ? <><Activity size={14}/>Study</> : <>{doneToday ? <Check size={14}/> : <Plus size={14}/>} {doneToday ? 'Done' : 'Mark done'}</>}</button></div>; })}</div></section>}<div className="habit-list-legend"><span><i className="checked"/>Done</span><span><i className="skipped"/>Skip</span><span><i className="unchecked"/>Uncompleted</span></div>{data.canImportLoop && <LoopHistoryImport onChanged={onChanged}/> }{error && <div className="error-banner">{error}</div>}<div className="habit-list">{Object.entries(groups).map(([group, habits]) => <section className="habit-group" key={group}><h2>{group}</h2>{habits.map(renderHabit)}</section>)}{!data.habits.length && <div className="panel empty-module">Create a habit to start your history. Click any day square to choose Done, Skip, or Uncompleted.</div>}</div>{editingDayHabit && editingDay && <HabitDayEditor key={`${editingDayHabit._id}-${editingDay.date}`} habit={editingDayHabit} date={editingDay.date} entry={editingEntry} onClose={() => setEditingDay(null)} onSaved={(entry) => setData((previous) => ({ ...previous, entries: [...previous.entries.filter((item) => !(item.habitId === entry.habitId && item.date === entry.date)), entry] }))}/>} {editingConfig && <HabitConfigModal habit={editingConfig} onClose={() => setEditingConfig(null)} onSaved={() => { setEditingConfig(null); onChanged(); }}/>} {confirmDelete && <ConfirmHabitDelete habit={confirmDelete} onCancel={() => setConfirmDelete(null)} onConfirm={async () => { try { await request(`/habits/${confirmDelete._id}`, { method: 'DELETE' }); setConfirmDelete(null); onChanged(); } catch (e) { setError(e.message); setConfirmDelete(null); } }}/>}</div>;
}

function LoopHistoryImport({ onChanged }) {
  const [payload, setPayload] = useState(null); const [preview, setPreview] = useState(null); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const readFolder = async (event) => {
    setError(''); setMessage(''); setPreview(null); setPayload(null); setBusy(true);
    try {
      const files = [...(event.target.files || [])]; const definitions = files.find((file) => file.name === 'Habits.csv');
      const positions = ['001', '002', '003', '004', '005', '011 Deutsch Lernen'];
      const sources = positions.map((position) => { const file = files.find((item) => { const parts = item.webkitRelativePath.split('/'); return parts.at(-1) === 'Checkmarks.csv' && parts.at(-2) === position; }); return file ? { position: position.slice(0, 3), file } : null; }).filter(Boolean);
      if (!definitions) throw new Error('Select the extracted Loop export folder that contains Habits.csv.');
      const body = { habitsCsv: await definitions.text(), sources: await Promise.all(sources.map(async ({ position, file }) => ({ position, csv: await file.text() }))) };
      setPayload(body); const result = await request('/habits/import/loop/preview', json('POST', body)); setPreview(result);
    } catch (e) { setError(e.message); } finally { setBusy(false); event.target.value = ''; }
  };
  const commit = async () => { if (!payload || !preview || (!preview.toImport && !preview.toArchive?.length) || !preview.canCommit) return; setBusy(true); setError(''); try { const result = await request('/habits/import/loop/commit', json('POST', { ...payload, confirm: true })); setMessage(`Imported ${result.imported} history records. ${result.duplicates} already existed; ${result.conflicts} conflicting records were left unchanged; ${result.archived} other habits were archived with their history preserved.`); setPreview(null); setPayload(null); onChanged(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return <section className="panel loop-import"><div className="loop-import-head"><div><h2>Import Loop history</h2><p>Only the five prayer folders and Deutsch Lernen are read. Other export folders are ignored.</p></div><label className="button button-outline loop-picker">{busy ? 'Reading…' : 'Choose export folder'}<input type="file" webkitdirectory="" directory="" multiple onChange={readFolder} disabled={busy}/></label></div>{error && <div className="error-banner">{error}</div>}{message && <div className="success-banner">{message}</div>}{preview && <><div className="loop-summary"><strong>Review before importing</strong><span>{preview.toImport} new records</span><span>{preview.alreadyPresent} matching records already present</span><span>{preview.conflicts} conflicts will be left unchanged</span><span>{preview.invalidCount} invalid or ambiguous rows</span><span>{preview.toArchive.length} other habits will be archived; their history stays saved</span></div><div className="loop-table-wrap"><table className="loop-table"><thead><tr><th>Source habit ? Sijil habit</th><th>Folder</th><th>Completed</th><th>Missed</th><th>Skipped</th><th>New</th></tr></thead><tbody>{preview.habits.map((habit) => <tr key={habit.position}><td><strong>{habit.name}</strong><small className="loop-source-name">{habit.sourceName}</small></td><td>{habit.folder}</td><td>{habit.completed}</td><td>{habit.missed}</td><td>{habit.skipped}</td><td>{habit.toImport}</td></tr>)}</tbody></table></div>{preview.toArchive.length > 0 && <details className="loop-issues"><summary>Other habits to archive</summary>{preview.toArchive.map((habit) => <p key={`${habit.folder}-${habit.name}`}>{habit.folder} · {habit.name}</p>)}</details>}{preview.invalid?.length > 0 && <details className="loop-issues"><summary>Show first {preview.invalid.length} of {preview.invalidCount} issues</summary>{preview.invalid.map((issue, i) => <p key={`${issue.position}-${issue.row}-${i}`}>{issue.position}{issue.row ? ` row ${issue.row}` : ''}{issue.date ? ` · ${issue.date}` : ''}: {issue.message}</p>)}</details>}<button className="button button-primary" onClick={commit} disabled={busy || !preview.canCommit || (!preview.toImport && !preview.toArchive.length)}>Import reviewed history</button></>}{!preview && !message && <p className="loop-import-note">Choose the extracted export directory. Sijil will show a summary and check for duplicates before saving anything.</p>}</section>;
}

function HabitConfigModal({ habit, onClose, onSaved }) {
  const [name, setName] = useState(habit.name); const [folder, setFolder] = useState(habit.folder || 'General'); const [color, setColor] = useState(habit.color || '#5483ec'); const [measurable, setMeasurable] = useState(Boolean(habit.measurable)); const [targetHours, setTargetHours] = useState(String((habit.targetMinutes || 60) / 60)); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const save = async (event) => { event.preventDefault(); setBusy(true); setError(''); try { await request(`/habits/${habit._id}`, json('PUT', { name, folder, color, measurable, targetMinutes: Math.round(Number(targetHours) * 60), description: habit.description || '' })); onSaved(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  return <div className="habit-day-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><section className="panel habit-config-modal" role="dialog" aria-modal="true" aria-labelledby="habit-config-title"><div className="panel-head"><div><h2 id="habit-config-title">Edit habit</h2><p>Choose a name, color, and tracking style.</p></div><button className="icon-btn" onClick={onClose} aria-label="Close">×</button></div><form onSubmit={save}><label className="field-label">Habit name<input className="form-input" value={name} onChange={(e) => setName(e.target.value)} maxLength="100" required autoFocus/></label><label className="field-label">Folder<input className="form-input" value={folder} onChange={(e) => setFolder(e.target.value)} maxLength="80"/></label><label className="field-label">Habit color<input className="habit-color-picker" type="color" value={color} onChange={(e) => setColor(e.target.value)}/></label><label className="field-label">Measurable<select className="form-input" value={measurable ? 'yes' : 'no'} onChange={(e) => setMeasurable(e.target.value === 'yes')}><option value="no">No</option><option value="yes">Yes</option></select></label>{measurable && <label className="field-label">Daily target (hours)<input className="form-input" type="number" min="0.25" max="24" step="0.25" value={targetHours} onChange={(e) => setTargetHours(e.target.value)}/></label>}{error && <div className="error-banner">{error}</div>}<div className="modal-actions"><button className="button button-outline" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save habit'}</button></div></form></section></div>;
}

function ConfirmHabitDelete({ habit, onCancel, onConfirm }) {
  return <div className="habit-day-modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}><section className="panel habit-config-modal habit-delete-modal" role="alertdialog" aria-modal="true" aria-labelledby="delete-habit-title"><div className="panel-head"><div><h2 id="delete-habit-title">Delete “{habit.name}”?</h2><p>The habit will be archived and removed from your active list. Its history stays saved.</p></div></div><div className="modal-actions"><button className="button button-outline" onClick={onCancel}>Keep habit</button><button className="button button-danger" onClick={onConfirm}>Delete habit</button></div></section></div>;
}

function HabitCalendar({ days, endAtLatest = false, scrollKey, onSelectDay }) {
  const scrollRef = useRef(null);
  const lastScrollKey = useRef(Symbol('initial'));
  const dayRows = days.map((day) => typeof day === 'string' ? { date: day, status: 'missed' } : { ...day, status: day.status === 'empty' || !day.status ? 'missed' : day.status });
  const weeks = [];
  if (dayRows.length) {
    const first = new Date(`${dayRows[0].date}T00:00:00.000Z`);
    const leading = (first.getUTCDay() + 6) % 7;
    const cells = [...Array(leading).fill(null), ...dayRows];
    while (cells.length % 7) cells.push(null);
    for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  }
  useEffect(() => { if (endAtLatest && scrollRef.current && lastScrollKey.current !== scrollKey) { scrollRef.current.scrollLeft = document.documentElement.dir === 'rtl' ? 0 : scrollRef.current.scrollWidth; lastScrollKey.current = scrollKey; } }, [endAtLatest, scrollKey]);
  const monthLabel = (week, index) => {
    const firstOfMonth = week.find((day) => day?.date.endsWith('-01'));
    const firstVisible = week.find(Boolean);
    const date = firstOfMonth || (index === 0 ? firstVisible : null);
    return date ? new Date(`${date.date}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', year: '2-digit', timeZone: 'UTC' }) : '';
  };
  const weekdayLabels = document.documentElement.lang === 'ar' ? ['الإث', 'الث', 'الأر', 'الخ', 'الج', 'الس', 'الأح'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return <div className="week-calendar-scroll" ref={scrollRef} aria-label={document.documentElement.lang === 'ar' ? 'تقويم أسبوعي قابل للتمرير' : 'Scrollable habit calendar'}><div className="week-calendar-grid"><div className="week-day-labels" aria-hidden="true"><span className="week-label-spacer"/>{weekdayLabels.map((day) => <span key={day}>{day}</span>)}</div><div className="week-columns">{weeks.map((week, index) => <div className="week-column" key={week.find(Boolean)?.date || index}><span className="week-month-label">{monthLabel(week, index)}</span>{week.map((day, i) => day ? <button type="button" disabled={!onSelectDay} onClick={() => onSelectDay?.(day.date)} key={day.date} className={`week-day ${onSelectDay ? 'editable' : ''} ${day.status === 'completed' ? 'checked' : day.status === 'partial' ? 'partial' : ['skipped', 'not-recorded'].includes(day.status) ? 'skipped' : 'unchecked'}`} style={day.progress === undefined ? undefined : { backgroundColor: `color-mix(in srgb, ${day.color || '#5483ec'} ${Math.round(day.progress * 100)}%, var(--habit-empty-bg))`, color: day.progress >= 0.55 ? '#fff' : 'var(--heading)' }} title={`${day.date} · ${day.status}${day.progress === undefined ? '' : ` · ${Math.round(day.progress * 100)}% of target`}${day.note ? ` · ${day.note}` : ''}`}>{Number(day.date.slice(8, 10))}{day.note?.trim() && <span className="week-day-note-dot" aria-hidden="true"/>}</button> : <span key={`empty-${index}-${i}`} className="week-day-placeholder" aria-hidden="true"/>)}</div>)}</div></div></div>;
}
function HabitDayEditor({ habit, date, entry, onClose, onSaved }) {
  const [status, setStatus] = useState(entry?.status || 'missed');
  const [note, setNote] = useState(entry?.note || '');
  const sessionKey = `sijil-study-session-${habit._id}-${date}`;
  const [minutes, setMinutes] = useState(entry?.minutes || 0); const [sessionMinutes, setSessionMinutes] = useState('25'); const [sessionStarted, setSessionStarted] = useState(() => Number(localStorage.getItem(sessionKey)) || null); const [clock, setClock] = useState(Date.now()); const [confirmClose, setConfirmClose] = useState(false);
  const [editingNote, setEditingNote] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => { if (!sessionStarted) return undefined; const timer = window.setInterval(() => setClock(Date.now()), 1000); return () => window.clearInterval(timer); }, [sessionStarted]);
  useEffect(() => { if (!sessionStarted) return undefined; const warn = (event) => { event.preventDefault(); event.returnValue = ''; }; window.addEventListener('beforeunload', warn); return () => window.removeEventListener('beforeunload', warn); }, [sessionStarted]);
  const requestClose = () => onClose();
  useEffect(() => { const escape = (event) => { if (event.key === 'Escape') requestClose(); }; window.addEventListener('keydown', escape); return () => window.removeEventListener('keydown', escape); }, [sessionStarted]);
  const saveMinutes = async (nextMinutes) => { const rounded = Math.min(1440, Math.max(0, Math.round(nextMinutes))); const nextStatus = habit.measurable ? (rounded >= (habit.targetMinutes || 60) ? 'completed' : rounded >= Math.ceil((habit.targetMinutes || 60) / 2) ? 'partial' : 'missed') : status; setBusy(true); setError(''); try { const result = await request(`/habits/${habit._id}/entries/${encodeURIComponent(date)}`, json('PUT', { status: nextStatus, note, minutes: rounded })); setMinutes(rounded); setStatus(nextStatus); onSaved(result); return true; } catch (e) { setError(e.message); return false; } finally { setBusy(false); } };
  const finishSession = async (closeAfter = false) => { const elapsed = Math.max(1, Math.ceil((Date.now() - sessionStarted) / 60000)); const saved = await saveMinutes(minutes + elapsed); if (saved) { localStorage.removeItem(sessionKey); setSessionStarted(null); if (closeAfter) onClose(); } };
  const abandonSession = () => { localStorage.removeItem(sessionKey); window.dispatchEvent(new Event('study-session-change')); setSessionStarted(null); setConfirmClose(false); onClose(); };
  const saveStatus = async (nextStatus) => {
    setBusy(true); setError('');
    const target = habit.targetMinutes || 60;
    const nextMinutes = !habit.measurable ? minutes : nextStatus === 'completed' ? target : nextStatus === 'partial' ? Math.max(Math.ceil(target / 2), Math.min(minutes, target - 1)) : ['missed', 'skipped'].includes(nextStatus) ? 0 : minutes;
    try { const result = await request(`/habits/${habit._id}/entries/${encodeURIComponent(date)}`, json('PUT', { status: nextStatus, note, ...(habit.measurable ? { minutes: nextMinutes } : {}) })); setStatus(nextStatus); setMinutes(result.minutes || 0); setNote(result.note || ''); onSaved(result); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const saveNote = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { const result = await request(`/habits/${habit._id}/entries/${encodeURIComponent(date)}`, json('PUT', { status, note })); setNote(result.note || ''); setEditingNote(false); onSaved(result); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const options = [['completed', 'Done', 'Counts toward your streak', CheckCircle2], ['partial', 'Partially done', 'Keeps the streak without adding a day', CircleDot], ['skipped', 'Skip', 'Pauses the streak once', SkipForward], ['missed', 'Uncompleted', 'Ends the streak', CircleSlash]];
  return <div className="habit-day-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) requestClose(); }}><section className="panel habit-day-modal" role="dialog" aria-modal="true" aria-labelledby="habit-day-title"><div className="panel-head"><div><h2 id="habit-day-title">{habit.name}</h2><p>{new Date(`${date}T12:00:00Z`).toLocaleDateString(document.documentElement.lang === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</p></div><button className="icon-btn" type="button" onClick={requestClose} aria-label="Close day editor">×</button></div>{habit.measurable && <section className="habit-study-tracker"><div className="study-tracker-heading"><div><span>{date === today() ? 'Today’s study time' : 'Study time for this day'}</span><strong>{Math.floor(minutes / 60)}h {minutes % 60}m <small>/ {Math.floor((habit.targetMinutes || 60) / 60)}h {(habit.targetMinutes || 60) % 60}m</small></strong></div><span className="study-progress-percent">{Math.min(100, Math.round(minutes / (habit.targetMinutes || 60) * 100))}%</span></div><div className="study-progress-track"><i style={{ width: `${Math.min(100, minutes / (habit.targetMinutes || 60) * 100)}%`, background: habit.color || '#5483ec' }}/></div><div className="study-session-actions">{sessionStarted ? <><strong className="study-timer-readout">{new Date(clock - sessionStarted).toISOString().slice(11, 19)}</strong><button className="button button-primary" type="button" onClick={() => finishSession()}>Finish session</button></> : <button className="button button-primary" type="button" onClick={() => { const started = Date.now(); localStorage.setItem(sessionKey, String(started)); setSessionStarted(started); }}><Activity size={15}/>Start study session</button>}<div className="study-manual-add"><input className="form-input" type="number" min="1" max="1440" value={sessionMinutes} onChange={(e) => setSessionMinutes(e.target.value)} aria-label="Study session minutes"/><span>min</span><button className="button button-outline" type="button" disabled={busy} onClick={() => saveMinutes(minutes + Number(sessionMinutes || 0))}>Add time</button></div></div><p className="study-half-hint">Your streak lights up at half the target. Full color and a completed day at {habit.targetMinutes || 60} minutes.</p></section>}<div className="habit-status-options">{options.map(([value, label, hint, Icon]) => <button type="button" key={value} className={`habit-status-option ${status === value ? 'selected' : ''} status-${value}`} aria-pressed={status === value} disabled={busy} onClick={() => saveStatus(value)}><span className="habit-status-icon"><Icon size={17}/></span><strong>{label}</strong><small>{hint}</small></button>)}</div><section className="habit-day-note"><div className="habit-day-note-head"><strong>Note for this day</strong>{!editingNote && <button type="button" className="habit-note-action" onClick={() => setEditingNote(true)}>{note ? 'Edit note' : 'Add note'}</button>}</div>{editingNote ? <form onSubmit={saveNote}><textarea className="form-input" value={note} onChange={(event) => setNote(event.target.value)} maxLength={2000} placeholder="Write a note for this day" autoFocus/><div className="habit-day-modal-actions"><button type="button" className="button button-outline" onClick={() => { setNote(entry?.note || ''); setEditingNote(false); }}>Cancel</button><button className="button button-primary" disabled={busy}>{busy ? 'Saving…' : 'Save note'}</button></div></form> : <p className={note ? '' : 'habit-note-empty'}>{note || 'No note saved for this day.'}</p>}</section>{error && <div className="error-banner">{error}</div>}{confirmClose && <div className="study-close-confirm"><div className="study-close-card"><span className="study-close-icon"><Activity size={19}/></span><h3>Study session is still running</h3><p>Finish and save the elapsed time, abandon this session, or keep studying.</p><div className="study-close-actions"><button type="button" className="button button-outline" onClick={() => setConfirmClose(false)}>Keep studying</button><button type="button" className="button button-outline" onClick={abandonSession}>Abandon session</button><button type="button" className="button button-primary" disabled={busy} onClick={() => finishSession(true)}>Finish and save</button></div></div></div>}</section></div>;
}

function StudySessionDock({ language = 'en' }) {
  const isArabic = language === 'ar'; const text = (en, ar) => isArabic ? ar : en;
  const [session, setSession] = useState(null);
  const [habits, setHabits] = useState([]);
  const [entries, setEntries] = useState([]);
  const [now, setNow] = useState(Date.now());
  const [expanded, setExpanded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const scan = () => {
    const key = Object.keys(localStorage).find((item) => item.startsWith('sijil-study-session-'));
    if (!key) { setSession(null); setExpanded(false); return; }
    const match = key.match(/^sijil-study-session-(.+)-(\d{4}-\d{2}-\d{2})$/);
    const started = Number(localStorage.getItem(key));
    if (match && started) setSession((current) => current?.key === key ? current : { key, habitId: match[1], date: match[2], started });
  };
  useEffect(() => {
    scan();
    const poll = window.setInterval(() => { scan(); setNow(Date.now()); }, 1000);
    const changed = () => scan();
    window.addEventListener('study-session-change', changed);
    return () => { clearInterval(poll); window.removeEventListener('study-session-change', changed); };
  }, []);
  useEffect(() => {
    if (!session) return;
    request('/habits').then((result) => { setHabits(result.habits || []); setEntries(result.entries || []); }).catch((e) => setError(e.message));
  }, [session?.key]);
  useEffect(() => {
    if (!expanded) return;
    const prior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const escape = (event) => { if (event.key === 'Escape') setExpanded(false); };
    window.addEventListener('keydown', escape);
    return () => { document.body.style.overflow = prior; window.removeEventListener('keydown', escape); };
  }, [expanded]);
  if (!session) return null;
  const habit = habits.find((item) => item._id === session.habitId);
  const savedMinutes = entries.find((item) => item.habitId === session.habitId && item.date === session.date)?.minutes || 0;
  const elapsedSeconds = Math.max(0, Math.floor((now - session.started) / 1000));
  const totalSeconds = savedMinutes * 60 + elapsedSeconds;
  const targetSeconds = (habit?.targetMinutes || 60) * 60;
  const percent = Math.min(100, Math.round(totalSeconds / targetSeconds * 100));
  const formatTime = (total) => [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60].map((part) => String(part).padStart(2, '0')).join(':');
  const finish = async () => {
    if (!habit) { setError('Could not find this habit. Refresh the page and try again.'); return; }
    setBusy(true); setError('');
    const minutes = Math.min(1440, savedMinutes + Math.max(1, Math.ceil(elapsedSeconds / 60)));
    const target = habit.targetMinutes || 60;
    const status = minutes >= target ? 'completed' : minutes >= Math.ceil(target / 2) ? 'partial' : 'missed';
    try {
      await request(`/habits/${habit._id}/entries/${session.date}`, json('PUT', { status, minutes }));
      localStorage.removeItem(session.key); window.dispatchEvent(new Event('study-session-change')); setExpanded(false);
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  return <>
    <button className="study-dock" onClick={() => setExpanded(true)}><span className="study-dock-live"/><span className="study-dock-copy"><strong>{habit?.name || 'Study session'}</strong><small>Session in progress · {formatTime(elapsedSeconds)}</small></span><span className="study-dock-progress">{percent}%</span><Maximize2 size={15}/></button>
    {expanded && <div className="study-fullscreen"><header className="study-fullscreen-head"><div className="study-live-label"><span className="study-dock-live"/> FOCUS SESSION</div><button className="study-fullscreen-close" onClick={() => setExpanded(false)} aria-label="Close timer"><X size={19}/></button></header><main className="study-fullscreen-main"><span className="study-fullscreen-eyebrow">{habit?.name || 'Study session'}</span><div className="study-ring" style={{ '--study-progress': `${percent * 3.6}deg` }}><div><strong>{formatTime(elapsedSeconds)}</strong><span>SESSION TIME</span></div></div><div className="study-fullscreen-progress"><div className="study-fullscreen-progress-copy"><span>Today’s target</span><strong>{percent}%</strong></div><div className="study-progress-track"><i style={{ width: `${percent}%` }}/></div><small>{Math.floor(totalSeconds / 60)} of {habit?.targetMinutes || 60} minutes</small></div><p className="study-focus-quote">Stay with the next small step.</p>{error && <div className="error-banner">{error}</div>}<button className="study-finish-button" disabled={busy} onClick={finish}><Check size={17}/>{busy ? 'Saving session…' : 'Finish session'}</button></main><footer className="study-fullscreen-foot">Your timer keeps running while you move around Sijil.</footer></div>}
  </>;
}

function HabitDetail({ language }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [editingDate, setEditingDate] = useState(null);
  const [analysisPeriod, setAnalysisPeriod] = useState('week');
  useEffect(() => { request(`/habits/${id}`).then(setData).catch((e) => setError(e.message)); }, [id]);
  if (error) return <div className="content-wrap"><div className="error-banner">{error}</div><button className="button button-outline" onClick={() => navigate('/habits')}><ArrowLeft size={14}/>Back to habits</button></div>;
  if (!data) return <div className="auth-loading">Loading habit history…</div>;
  const habit = data.habit;
  const habitColor = habit.color || '#5483ec';
  const isArabic = language === 'ar';
  const text = (english, arabic) => isArabic ? arabic : english;
  const locale = isArabic ? 'ar-EG' : 'en-EG';
  const percentSign = isArabic ? '٪' : '%';
  const entries = data.entries || [];
  const byDate = new Map(entries.map((entry) => [entry.date, entry]));
  const first = HABIT_START;
  const last = today();
  const days = []; const cursor = new Date(`${first}T00:00:00.000Z`); const until = new Date(`${last}T00:00:00.000Z`);
  while (cursor <= until) {
    const date = cursor.toISOString().slice(0, 10); const entry = byDate.get(date); const target = habit.targetMinutes || 60;
    const progress = habit.measurable ? Math.min(1, (entry?.minutes || 0) / target) : entry?.status === 'completed' ? 1 : entry?.status === 'partial' ? 0.5 : undefined;
    days.push({ date, status: habit.measurable && entry ? (entry.minutes >= target ? 'completed' : entry.minutes >= Math.ceil(target / 2) ? 'partial' : 'missed') : entry?.status || 'missed', progress, color: habitColor, note: entry?.note || '' });
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  const completed = entries.filter((entry) => entry.status === 'completed').length;
  const partial = entries.filter((entry) => entry.status === 'partial').length;
  const missed = Math.max(0, days.length - completed - partial - entries.filter((entry) => ['skipped', 'not-recorded'].includes(entry.status)).length);
  const skipped = entries.filter((entry) => ['skipped', 'not-recorded'].includes(entry.status)).length;
  const countedDays = completed + missed + partial;
  const rate = countedDays ? Math.round(completed / countedDays * 100) : 0;
  let streak = 0; let priorWasSkip = false;
  for (let offset = 0; offset < 3650; offset++) {
    const date = new Date(`${last}T12:00:00Z`); date.setUTCDate(date.getUTCDate() - offset); const status = byDate.get(date.toISOString().slice(0, 10))?.status;
    if (offset === 0 && !status) continue;
    if (status === 'completed') { streak++; priorWasSkip = false; }
    else if (status === 'partial') priorWasSkip = false;
    else if (status === 'skipped' && !priorWasSkip) priorWasSkip = true;
    else break;
  }
  const endDate = new Date(`${last}T12:00:00`);
  const startDate = new Date(endDate);
  if (analysisPeriod === 'week') startDate.setDate(startDate.getDate() - 6);
  else if (analysisPeriod === 'month') startDate.setDate(1);
  else if (analysisPeriod === 'quarter') startDate.setMonth(Math.floor(startDate.getMonth() / 3) * 3, 1);
  else startDate.setMonth(0, 1);
  const analysisStart = isoDay(startDate);
  const progressFor = (entry) => habit.measurable
    ? Math.min(100, Math.round((entry?.minutes || 0) / (habit.targetMinutes || 60) * 100))
    : entry?.status === 'completed' ? 100 : entry?.status === 'partial' ? 50 : 0;
  const dailyProgress = [];
  const analysisCursor = new Date(startDate);
  while (analysisCursor <= endDate) {
    const date = isoDay(analysisCursor);
    dailyProgress.push({ date, progress: progressFor(byDate.get(date)), weekday: analysisCursor.getDay() });
    analysisCursor.setDate(analysisCursor.getDate() + 1);
  }
  const averageProgress = dailyProgress.length ? Math.round(dailyProgress.reduce((sum, day) => sum + day.progress, 0) / dailyProgress.length) : 0;
  const weekdayTotals = Array.from({ length: 7 }, (_, weekday) => ({ weekday, days: 0, total: 0 }));
  dailyProgress.forEach((day) => { weekdayTotals[day.weekday].days++; weekdayTotals[day.weekday].total += day.progress; });
  const productiveDays = weekdayTotals.map((day) => ({ ...day, average: day.days ? Math.round(day.total / day.days) : 0 }))
    .filter((day) => day.average > 0)
    .sort((a, b) => b.average - a.average || a.weekday - b.weekday)
    .slice(0, 3);
  const weekdayName = (weekday) => new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(new Date(2024, 0, 7 + weekday));
  const dailyDateLabel = (date, weekday = false) => new Intl.DateTimeFormat(locale, weekday ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' }).format(new Date(`${date}T12:00:00`));
  const rangeLabel = { week: text('Last 7 days', 'آخر ٧ أيام'), month: text('This month', 'هذا الشهر'), quarter: text('This quarter', 'هذا الربع'), year: text('This year', 'هذا العام') }[analysisPeriod];
  const periods = [['week', text('Week', 'أسبوع')], ['month', text('Month', 'شهر')], ['quarter', text('Quarter', 'ربع سنة')], ['year', text('Year', 'سنة')]];
  return <div className="content-wrap habit-detail-wrap"><button className="habit-back" onClick={() => navigate('/habits')}><ArrowLeft size={15}/>{text('All habits', 'كل العادات')}</button><Heading eyebrow={habit.folder || 'HABIT'} title={habit.name} description={text('Every square is one calendar day. Scroll across the timeline to review the full history.', 'يمثل كل مربع يوماً واحداً. مرر عبر الجدول لمراجعة السجل كاملاً.')}/>
    <section className="habit-detail-stats"><div><span>Completion rate</span><strong>{rate}%</strong><small>of completed, partial, and uncompleted days</small></div><div><span>Completed</span><strong>{completed}</strong><small>done days</small></div><div><span>Partially done</span><strong>{partial}</strong><small>streak preserved</small></div><div><span>Uncompleted</span><strong>{missed}</strong><small>anything left undone</small></div><div><span>Skipped</span><strong>{skipped}</strong><small>one skip can pause the streak</small></div><div><span>Current streak</span><strong>{streak}</strong><small>partial days preserve it</small></div></section>
    <section className="panel history-panel-wide"><div className="panel-head"><div><h2>Daily history</h2><p>{first} through {last}</p></div><span className="history-count">{days.length} days</span></div><div className="history-legend"><span><i className="checked"/>Done</span><span><i className="partial"/>Partially done</span><span><i className="skipped"/>Skipped</span><span><i className="unchecked"/>Uncompleted</span></div><HabitCalendar days={days} endAtLatest onSelectDay={setEditingDate}/><div className="history-axis"><span>{first}</span><span>Scroll to today ?</span><span>{last}</span></div></section>
    <section className="panel habit-chart-panel">
      <div className="habit-analysis-heading"><div><h2>{text('Progress analysis', 'تحليل التقدم')}</h2><p>{rangeLabel}</p></div><div className="habit-analysis-periods" role="group" aria-label={text('Analysis period', 'الفترة الزمنية للتحليل')}>{periods.map(([value, label]) => <button type="button" key={value} className={analysisPeriod === value ? 'active' : ''} aria-pressed={analysisPeriod === value} onClick={() => setAnalysisPeriod(value)}>{label}</button>)}</div></div>
      <div className="habit-analysis-stats"><div><span>{text('Average daily progress', 'متوسط التقدم اليومي')}</span><strong>{formatNumber(averageProgress, language)}{percentSign}</strong></div><div><span>{text('Most productive day', 'أكثر الأيام إنتاجاً')}</span><strong>{productiveDays.length ? `${weekdayName(productiveDays[0].weekday)} · ${formatNumber(productiveDays[0].average, language)}${percentSign}` : text('No progress yet', 'لا يوجد تقدم بعد')}</strong></div></div>
      <div className="habit-progress-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={dailyProgress} margin={{ top: 10, right: 16, left: -16, bottom: 2 }}><CartesianGrid vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="date" axisLine={false} tickLine={false} minTickGap={24} interval="preserveStartEnd" tickFormatter={(date) => dailyDateLabel(date)} tick={{ fill: 'var(--muted)', fontSize: 10 }}/><YAxis domain={[0, 100]} ticks={[0, 50, 100]} tickFormatter={(value) => `${formatNumber(value, language)}${percentSign}`} axisLine={false} tickLine={false} width={48} tick={{ fill: 'var(--muted)', fontSize: 10 }}/><Tooltip labelFormatter={(date) => dailyDateLabel(date, true)} formatter={(value) => [`${formatNumber(value, language)}${percentSign}`, text('Progress', 'التقدم')]}/><Line type="monotone" dataKey="progress" name={text('Progress', 'التقدم')} stroke={habitColor} strokeWidth={3} dot={dailyProgress.length <= 31 ? { r: 3, fill: habitColor, strokeWidth: 1 } : false} activeDot={{ r: 5, fill: habitColor, stroke: 'var(--surface)', strokeWidth: 2 }}/></LineChart></ResponsiveContainer></div>
      <div className="habit-analysis-lower">
        <div className="habit-productive-panel"><h3>{text('Most productive days', 'أكثر الأيام إنتاجاً')}</h3>{productiveDays.length ? productiveDays.map((day) => <div className="habit-productive-row" key={day.weekday}><span>{weekdayName(day.weekday)}</span><i><b style={{ width: `${day.average}%`, background: habitColor }}/></i><strong>{formatNumber(day.average, language)}{percentSign}</strong></div>) : <p className="habit-analysis-empty">{text('Your progress by weekday will appear here.', 'سيظهر تقدمك حسب أيام الأسبوع هنا.')}</p>}</div>
        <div className="habit-daily-panel"><h3>{text('Daily progress', 'التقدم اليومي')}</h3><div className="habit-daily-list">{dailyProgress.slice().reverse().map((day) => <div className="habit-daily-row" key={day.date}><span>{dailyDateLabel(day.date, true)}</span><i><b style={{ width: `${day.progress}%`, background: habitColor }}/></i><strong>{formatNumber(day.progress, language)}{percentSign}</strong></div>)}</div></div>
      </div>
    </section>
    {editingDate && <HabitDayEditor key={`${id}-${editingDate}`} habit={habit} date={editingDate} entry={byDate.get(editingDate)} onClose={() => setEditingDate(null)} onSaved={(entry) => { setData((previous) => ({ ...previous, entries: [...previous.entries.filter((item) => item.date !== entry.date), entry].sort((a, b) => a.date.localeCompare(b.date)) })); setEditingDate(null); }}/>}</div>;
}

function Notes({ refreshKey }) {
  const location = useLocation();
  const periods = [['week', 'Weekly'], ['month', 'Monthly'], ['quarter', 'Quarterly'], ['year', 'Yearly']];
  const requestedPeriod = new URLSearchParams(location.search).get('period');
  const [period, setPeriod] = useState(() => periods.some(([value]) => value === requestedPeriod) ? requestedPeriod : 'week'); const [anchor, setAnchor] = useState(today()); const [plan, setPlan] = useState({ title: '', focus: '', tasks: [] }); const [taskText, setTaskText] = useState(''); const [taskDay, setTaskDay] = useState(''); const [error, setError] = useState(''); const [saved, setSaved] = useState(false); const [dayPage, setDayPage] = useState(0);
  useEffect(() => { if (periods.some(([value]) => value === requestedPeriod)) setPeriod(requestedPeriod); }, [requestedPeriod]);
  const date = new Date(`${anchor}T12:00:00`); const monday = new Date(date); monday.setDate(date.getDate() - (date.getDay() + 6) % 7); const weekStart = isoDay(monday); const year = date.getFullYear(); const monthKey = `${year}-${String(date.getMonth() + 1).padStart(2, '0')}`; const quarter = Math.floor(date.getMonth() / 3) + 1;
  const key = period === 'week' ? weekStart : period === 'month' ? monthKey : period === 'quarter' ? `${year}-Q${quarter}` : String(year);
  const weekDays = Array.from({ length: 7 }, (_, i) => { const d = new Date(`${weekStart}T12:00:00`); d.setDate(d.getDate() + i); return isoDay(d); }); const visibleWeekDays = weekDays;
  useEffect(() => { let alive = true; setSaved(false); request(`/planner/${period}/${key}`).then((value) => { if (alive) { setPlan(value); setError(''); } }).catch((e) => alive && setError(e.message)); return () => { alive = false; }; }, [period, key, refreshKey]);
  const persist = async (next) => { setPlan(next); setSaved(false); try { const result = await request(`/planner/${period}/${key}`, json('PUT', next)); setPlan(result); setSaved(true); setError(''); } catch (e) { setError(e.message); } };
  const addTask = (e) => { e.preventDefault(); if (!taskText.trim()) return; persist({ ...plan, tasks: [...plan.tasks, { id: crypto.randomUUID(), text: taskText.trim(), day: period === 'week' ? (taskDay || weekDays[0]) : '', done: false }] }); setTaskText(''); };
  const shift = (amount) => { const next = new Date(`${anchor}T12:00:00`); if (period === 'week') next.setDate(next.getDate() + 7 * amount); else if (period === 'month') { next.setDate(1); next.setMonth(next.getMonth() + amount); } else if (period === 'quarter') { next.setDate(1); next.setMonth(next.getMonth() + 3 * amount); } else { next.setMonth(0, 1); next.setFullYear(next.getFullYear() + amount); } setAnchor(isoDay(next)); };
  const rangeLabel = period === 'week' ? `${weekStart} — ${weekDays[6]}` : period === 'month' ? date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : period === 'quarter' ? `Quarter ${quarter}, ${year}` : String(year);
  const taskList = (day) => plan.tasks.filter((task) => !day || task.day === day).map((task) => <div className={`planner-task ${task.done ? 'done' : ''}`} key={task.id}><button className="planner-check" aria-label={task.done ? 'Mark task incomplete' : 'Complete task'} onClick={() => persist({ ...plan, tasks: plan.tasks.map((t) => t.id === task.id ? { ...t, done: !t.done } : t) })}>{task.done && <Check size={14}/>}</button><span>{task.text}</span><button className="planner-remove" aria-label="Remove task" onClick={() => persist({ ...plan, tasks: plan.tasks.filter((t) => t.id !== task.id) })}><X size={14}/></button></div>);
  return <div className="content-wrap"><Heading eyebrow="MAKE ROOM FOR WHAT MATTERS" title="Planner" description="A dedicated space for your weekly, monthly, quarterly, and yearly plans."/><section className="planner-hero panel"><div className="planner-hero-copy"><span className="planner-lock"><LockKeyhole size={17}/> YOUR PRIVATE PLAN</span><h2>Make the week count.</h2><p>Turn your priorities into clear, doable steps.</p></div><div className="planner-hero-mark"><BookOpen size={34}/></div></section><div className="planner-periods">{periods.map(([value, label]) => <button key={value} className={period === value ? 'active' : ''} onClick={() => { setPeriod(value); setDayPage(0); }}>{label}</button>)}</div><section className="planner-board panel"><div className="planner-board-head"><div><h2>{period === 'week' ? 'Weekly plan' : `${period[0].toUpperCase()}${period.slice(1)} plan`}</h2><p>{rangeLabel} {saved ? '· Saved' : ''}</p></div><div className="planner-nav">{period === 'week' && <><button onClick={() => setDayPage((page) => Math.max(0, page - 1))} disabled={dayPage === 0} aria-label="Previous three days"><ChevronLeft size={17}/></button><span className="planner-day-page">{dayPage + 1} / 3</span><button onClick={() => setDayPage((page) => Math.min(2, page + 1))} disabled={dayPage === 2} aria-label="Next three days"><ChevronRight size={17}/></button></>}<button onClick={() => { setAnchor(today()); setDayPage(0); }}>Today</button><button onClick={() => shift(-1)} aria-label="Previous period"><ChevronLeft size={17}/></button><button onClick={() => shift(1)} aria-label="Next period"><ChevronRight size={17}/></button></div></div><label className="planner-focus-label">{period === 'year' ? 'Year requirements and outcomes' : 'Main focus'}<textarea className="form-input planner-focus" value={plan.focus || ''} onChange={(e) => setPlan({ ...plan, focus: e.target.value })} onBlur={() => persist(plan)} placeholder={period === 'year' ? 'What must be true by the end of this year? Add milestones, requirements, and outcomes…' : 'What matters most in this period? Write your priorities…'}/></label><form className="planner-add" onSubmit={addTask}><input className="form-input" value={taskText} onChange={(e) => setTaskText(e.target.value)} placeholder="Add a task or next step…" maxLength="300"/><select className="form-input" value={taskDay} onChange={(e) => setTaskDay(e.target.value)} aria-label="Assign task to a day"><option value="">{period === 'week' ? 'Choose a day' : 'Any time'}</option>{period === 'week' && weekDays.map((d) => <option key={d} value={d}>{new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long' })}</option>)}</select><button className="button button-primary"><Plus size={15}/>Add task</button></form>{error && <div className="error-banner">{error}</div>}{period === 'week' ? <div className="planner-week-grid">{visibleWeekDays.map((day) => <section className="planner-day" key={day}><h3>{new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'long' })}<small>{new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></h3>{taskList(day)}<button className="planner-day-add" onClick={() => { setTaskDay(day); document.querySelector('.planner-add input')?.focus(); }}><Plus size={13}/>Add task</button></section>)}</div> : <div className="planner-task-list">{taskList('')}{!plan.tasks.length && <div className="empty-module">Your tasks will show here as you add them.</div>}</div>}</section></div>;
}

function Journal() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]);
  const [selected, setSelected] = useState(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [date, setDate] = useState(today());
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = async () => { try { setNotes(await request('/notes')); setError(''); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, []);
  const openPage = (note) => { setSelected(note?._id || null); setTitle(note ? note.title || '' : 'Untitled'); setContent(note?.content || ''); setDate(note?.date || today()); setError(''); };
  const save = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const payload = { title: title.trim() || 'Untitled', content, date };
      const saved = selected ? await request(`/notes/${selected}`, json('PUT', payload)) : await request('/notes', json('POST', payload));
      setSelected(saved._id); setTitle(saved.title); setContent(saved.content); await load();
    } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!selected) return;
    setBusy(true); try { await request(`/notes/${selected}`, { method: 'DELETE' }); openPage(null); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const visible = notes.filter((note) => `${note.title} ${note.content}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="content-wrap journal-page"><Heading eyebrow="YOUR PRIVATE PAGES" title="Journal" description="A quiet space for the notes, reflections, and small details you want to remember."><button className="button button-outline" onClick={() => navigate('/notes')}><CalendarDays size={15}/> Back to planner</button><button className="button button-primary" onClick={() => openPage(null)}><Plus size={15}/> New page</button></Heading><div className="journal-layout"><aside className="panel journal-sidebar"><div className="journal-side-top"><div><span>YOUR PAGES</span><strong>{notes.length} {notes.length === 1 ? 'entry' : 'entries'}</strong></div><button className="journal-new-icon" onClick={() => openPage(null)} aria-label="Create a new page"><Plus size={17}/></button></div><label className="journal-search"><Search size={15}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a page"/></label><div className="journal-page-list">{visible.map((note) => <button className={`journal-page-row ${selected === note._id ? 'active' : ''}`} key={note._id} onClick={() => openPage(note)}><strong>{note.title || 'Untitled'}</strong><time>{new Date(`${note.date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time><span>{note.content || 'Empty page'}</span></button>)}{!visible.length && <div className="journal-list-empty">{search ? 'No pages match this search.' : 'Your pages will appear here.'}</div>}</div></aside><main className="panel journal-editor">{selected || title || content ? <form onSubmit={save}><div className="journal-editor-top"><label><CalendarDays size={15}/><input aria-label="Page date" type="date" value={date} onChange={(event) => setDate(event.target.value)}/></label><div><span>{busy ? 'Saving…' : selected ? 'Saved page · private to you' : 'New page · private to you'}</span>{selected && <button type="button" className="journal-delete" onClick={remove} disabled={busy}><Trash2 size={15}/></button>}</div></div><input className="journal-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Untitled" maxLength="160" autoFocus/><textarea className="journal-content" value={content} onChange={(event) => setContent(event.target.value)} maxLength={30000} placeholder="Start writing…\n\nCapture what happened, what you noticed, or what you want to carry into tomorrow."/><div className="journal-editor-bottom"><span>{content.trim() ? content.trim().split(/\s+/).length : 0} words</span><button className="button button-primary" disabled={busy}><Check size={15}/>{busy ? 'Saving…' : selected ? 'Save changes' : 'Save page'}</button></div>{error && <div className="error-banner">{error}</div>}</form> : <div className="journal-welcome"><span><NotebookPen size={23}/></span><h2>Give your thoughts a page.</h2><p>Start a journal entry, save a reflection, or keep a note for another day.</p><button className="button button-primary" onClick={() => openPage(null)}><Plus size={15}/> Write a new page</button></div>}</main></div></div>;
}

function JournalBlockEditor() {
  const navigate = useNavigate(); const editorRef = useRef(null); const imageRef = useRef(null); const [notes, setNotes] = useState([]); const [selected, setSelected] = useState(null); const [title, setTitle] = useState(''); const [content, setContent] = useState(''); const [date, setDate] = useState(today()); const [search, setSearch] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [menuOpen, setMenuOpen] = useState(false); const [slashAt, setSlashAt] = useState(null);
  const load = async () => { try { setNotes(await request('/notes')); setError(''); } catch (loadError) { setError(loadError.message); } };
  useEffect(() => { load(); }, []);
  const openPage = (note) => { setSelected(note?._id || null); setTitle(note?.title || 'Untitled'); setContent(note?.content || ''); setDate(note?.date || today()); setError(''); setMenuOpen(false); setSlashAt(null); };
  const save = async (event) => { event?.preventDefault(); setBusy(true); setError(''); try { const payload = { title: title.trim() || 'Untitled', content, date }; const saved = selected ? await request(`/notes/${selected}`, json('PUT', payload)) : await request('/notes', json('POST', payload)); setSelected(saved._id); setTitle(saved.title); setContent(saved.content); await load(); } catch (saveError) { setError(saveError.message); } finally { setBusy(false); } };
  const remove = async () => { if (!selected || !window.confirm('Delete this journal page?')) return; setBusy(true); try { await request(`/notes/${selected}`, { method: 'DELETE' }); setSelected(null); setTitle(''); setContent(''); await load(); } catch (removeError) { setError(removeError.message); } finally { setBusy(false); } };
  const insertBlock = (value) => { const field = editorRef.current; if (!field) return; const from = slashAt ?? field.selectionStart; const to = slashAt == null ? field.selectionEnd : slashAt + 1; const before = content.slice(0, from); const after = content.slice(to); const prefix = before && !before.endsWith('\n') ? '\n' : ''; const suffix = after && !after.startsWith('\n') ? '\n' : ''; const insertion = `${prefix}${value}${suffix}`; const next = `${before}${insertion}${after}`; setContent(next); setMenuOpen(false); setSlashAt(null); requestAnimationFrame(() => { field.focus(); const pos = from + insertion.length; field.setSelectionRange(pos, pos); }); };
  const handleContentChange = (event) => { const next = event.target.value; const cursor = event.target.selectionStart; setContent(next); const currentLine = next.slice(0, cursor).split('\n').at(-1); if (currentLine === '/') { setSlashAt(cursor - 1); setMenuOpen(true); } else if (menuOpen && currentLine !== '/') { setSlashAt(null); setMenuOpen(false); } };
  const openImagePicker = () => { if (slashAt != null) { setContent((value) => `${value.slice(0, slashAt)}${value.slice(slashAt + 1)}`); setSlashAt(null); setMenuOpen(false); } imageRef.current?.click(); };
  const addImage = async (event) => { const file = event.target.files?.[0]; if (!file) return; try { if (!file.type.startsWith('image/')) throw new Error('Choose an image file.'); const bitmap = await createImageBitmap(file); const canvas = document.createElement('canvas'); const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('This browser could not prepare the image.'); let data = ''; for (const side of [600, 440, 320, 220]) { const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height)); canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale); ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height); data = canvas.toDataURL('image/jpeg', 0.48); if (data.length < 15500) break; } bitmap.close(); if (data.length >= 15500 || content.length + data.length > 29500) throw new Error('This image is too large to store in this page. Choose a smaller image.'); const alt = file.name.replace(/[\]\[]/g, ''); insertBlock(`![${alt}](${data})`); } catch (imageError) { setError(imageError.message || 'Could not add that image.'); } finally { event.target.value = ''; } };
  const exportMarkdown = () => { const blob = new Blob([`# ${title.trim() || 'Untitled'}\n\n${content}`], { type: 'text/markdown;charset=utf-8' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = `${(title.trim() || 'untitled').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.md`; link.click(); URL.revokeObjectURL(url); };
  const importMarkdown = async (event) => { const file = event.target.files?.[0]; if (!file) return; try { const raw = await file.text(); const match = raw.match(/^#\s+(.+)\s*$/m); openPage(null); setTitle(match?.[1]?.trim() || file.name.replace(/\.md$/i, '')); setContent(match ? raw.replace(match[0], '').trimStart() : raw); } catch (importError) { setError(importError.message); } finally { event.target.value = ''; } };
  const toggleTodo = (lineIndex, checked) => { const lines = content.split('\n'); lines[lineIndex] = lines[lineIndex].replace(/\[\s|\[[xX]/, checked ? '[x' : '[ '); setContent(lines.join('\n')); };
  const visible = notes.filter((note) => `${note.title} ${note.content.replace(/!\[[^\]]*\]\([^)]*\)/g, '[image]')}`.toLowerCase().includes(search.toLowerCase()));
  const blocks = <JournalMarkdownPreview content={content} onToggleTodo={toggleTodo}/>;
  return <div className="content-wrap journal-page journal-block-page"><Heading eyebrow="YOUR PRIVATE PAGES" title="Journal" description="A page editor with Markdown blocks, live previews, and embedded images."><button className="button button-outline" onClick={() => navigate('/planning')}><CalendarDays size={15}/> Back to planning</button><label className="button button-outline journal-import-button"><Upload size={14}/> Import .md<input type="file" accept=".md,text/markdown,text/plain" onChange={importMarkdown}/></label><button className="button button-primary" onClick={() => openPage(null)}><Plus size={15}/> New page</button></Heading><div className="journal-layout"><aside className="panel journal-sidebar"><div className="journal-side-top"><div><span>YOUR PAGES</span><strong>{notes.length} {notes.length === 1 ? 'entry' : 'entries'}</strong></div><button className="journal-new-icon" onClick={() => openPage(null)} aria-label="Create a new page"><Plus size={17}/></button></div><label className="journal-search"><Search size={15}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a page"/></label><div className="journal-page-list">{visible.map((note) => <button className={`journal-page-row ${selected === note._id ? 'active' : ''}`} key={note._id} onClick={() => openPage(note)}><strong>{note.title || 'Untitled'}</strong><time>{new Date(`${note.date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time><span>{note.content.replace(/!\[[^\]]*\]\([^)]*\)/g, '[image]') || 'Empty page'}</span></button>)}{!visible.length && <div className="journal-list-empty">{search ? 'No pages match this search.' : 'Your pages will appear here.'}</div>}</div></aside><main className="panel journal-editor journal-block-editor">{selected || title || content ? <form onSubmit={save}><div className="journal-editor-top"><label><CalendarDays size={15}/><input aria-label="Page date" type="date" value={date} onChange={(event) => setDate(event.target.value)}/></label><div><span>{busy ? 'Saving…' : selected ? 'Saved page · private to you' : 'New page · private to you'}</span>{selected && <button type="button" className="journal-delete" onClick={remove} disabled={busy}><Trash2 size={15}/></button>}</div></div><input className="journal-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Untitled" maxLength="160" autoFocus/><div className="journal-block-toolbar"><span>Insert</span><button type="button" aria-label="Insert block" onClick={() => setMenuOpen((open) => !open)}><Plus size={14}/> Add block</button><button type="button" onClick={openImagePicker}><Camera size={13}/> Image</button><input ref={imageRef} className="journal-hidden-upload" type="file" accept="image/*" onChange={addImage}/>{menuOpen && <div className="journal-slash-menu"><strong>Insert block</strong><button type="button" onClick={() => insertBlock('## Heading')}>H&nbsp; Heading</button><button type="button" onClick={() => insertBlock('- List item')}>•&nbsp; Bulleted list</button><button type="button" onClick={() => insertBlock('- [ ] To-do')}>☐&nbsp; To-do</button><button type="button" onClick={() => insertBlock('> [!note]- Toggle title\n> Add details here')}>▸&nbsp; Toggle</button><button type="button" onClick={openImagePicker}>▧&nbsp; Image</button></div>}</div><div className="journal-block-workspace"><div className="journal-writing-column"><span className="journal-column-label">WRITE · MARKDOWN</span><textarea ref={editorRef} className="journal-content journal-markdown-content" value={content} onChange={handleContentChange} maxLength={30000} placeholder={'Start writing…\n\nType / to insert a heading, bullet list, to-do, toggle, or image.'}/></div><div className="journal-preview-column"><div className="journal-preview-heading"><span className="journal-column-label">PAGE PREVIEW</span><span>Live</span></div><div className="journal-live-preview">{blocks}</div></div></div><div className="journal-editor-bottom"><span>{content.trim() ? content.trim().split(/\s+/).filter((word) => !word.startsWith('data:image')).length : 0} words · Markdown</span><div><button type="button" className="button button-outline" onClick={exportMarkdown}><Download size={14}/> Export .md</button><button className="button button-primary" disabled={busy}><Check size={15}/>{busy ? 'Saving…' : selected ? 'Save changes' : 'Save page'}</button></div></div>{error && <div className="error-banner">{error}</div>}</form> : <div className="journal-welcome"><span><NotebookPen size={23}/></span><h2>Give your thoughts a page.</h2><p>Start a journal entry or import a Markdown page.</p><div><button className="button button-primary" onClick={() => openPage(null)}><Plus size={15}/> Write a new page</button><label className="button button-outline journal-import-button"><Upload size={14}/> Import .md<input type="file" accept=".md,text/markdown,text/plain" onChange={importMarkdown}/></label></div></div>}</main></div></div>;
}

function JournalMarkdownPreview({ content, onToggleTodo }) {
  const lines = content.split('\n'); const nodes = []; let i = 0;
  const beginsBlock = (line) => /^(#{1,6}\s|[-*+]\s|\d+\.\s|>\s*\[!|!\[[^\]]*\]\()/.test(line);
  while (i < lines.length) {
    const line = lines[i]; if (!line.trim()) { i++; continue; }
    const heading = line.match(/^(#{1,6})\s+(.*)$/); if (heading) { const Tag = `h${heading[1].length}`; nodes.push(<Tag key={i}>{heading[2]}</Tag>); i++; continue; }
    const image = line.match(/^!\[([^\]]*)\]\((data:image\/(?:png|jpe?g|webp);base64,[^)]+)\)$/i); if (image) { nodes.push(<figure className="journal-preview-image" key={i}><img src={image[2]} alt={image[1] || 'Journal image'}/>{image[1] && <figcaption>{image[1]}</figcaption>}</figure>); i++; continue; }
    const callout = line.match(/^>\s*\[!(?:note|tip|info|todo|important|warning)\]-\s*(.*)$/i); if (callout) { const body = []; const key = i; i++; while (i < lines.length && /^>/.test(lines[i])) { body.push(lines[i].replace(/^>\s?/, '')); i++; } nodes.push(<details className="journal-preview-toggle" key={key}><summary>{callout[1] || 'Toggle'}</summary><div>{body.map((part, index) => <p key={index}>{part}</p>)}</div></details>); continue; }
    if (/^[-*+]\s+/.test(line) || /^\d+\.\s+/.test(line)) { const ordered = /^\d+\./.test(line); const items = []; const key = i; while (i < lines.length && (/^[-*+]\s+/.test(lines[i]) || /^\d+\.\s+/.test(lines[i]))) { items.push({ line: lines[i], index: i }); i++; } const List = ordered ? 'ol' : 'ul'; nodes.push(<List key={key} className="journal-preview-list">{items.map(({ line: item, index }) => { const todo = item.match(/^\s*[-*+]\s+\[([ xX])\]\s+(.*)$/); return <li key={index}>{todo ? <label className={todo[1].toLowerCase() === 'x' ? 'journal-preview-todo is-done' : 'journal-preview-todo'}><input type="checkbox" checked={todo[1].toLowerCase() === 'x'} onChange={(event) => onToggleTodo(index, event.target.checked)}/><span>{todo[2]}</span></label> : item.replace(/^\s*(?:[-*+]\s+|\d+\.\s+)/, '')}</li>; })}</List>); continue; }
    const paragraph = [line]; const key = i; i++; while (i < lines.length && lines[i].trim() && !beginsBlock(lines[i])) { paragraph.push(lines[i]); i++; } nodes.push(<p key={key}>{paragraph.join('\n')}</p>);
  }
  return nodes.length ? <>{nodes}</> : <p className="journal-preview-empty">Your formatted page preview appears here.</p>;
}

function JournalMarkdown() {
  const navigate = useNavigate();
  const [notes, setNotes] = useState([]); const [selected, setSelected] = useState(null); const [title, setTitle] = useState(''); const [content, setContent] = useState(''); const [date, setDate] = useState(today()); const [search, setSearch] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const editorRef = useRef(null); const uploadRef = useRef(null);
  const load = async () => { try { setNotes(await request('/notes')); setError(''); } catch (loadError) { setError(loadError.message); } };
  useEffect(() => { load(); }, []);
  const openPage = (note) => { setSelected(note?._id || null); setTitle(note ? note.title || '' : 'Untitled'); setContent(note?.content || ''); setDate(note?.date || today()); setError(''); };
  const save = async (event) => { event?.preventDefault(); setBusy(true); setError(''); try { const payload = { title: title.trim() || 'Untitled', content, date }; const saved = selected ? await request(`/notes/${selected}`, json('PUT', payload)) : await request('/notes', json('POST', payload)); setSelected(saved._id); setTitle(saved.title); setContent(saved.content); await load(); } catch (saveError) { setError(saveError.message); } finally { setBusy(false); } };
  const remove = async () => { if (!selected) return; setBusy(true); try { await request(`/notes/${selected}`, { method: 'DELETE' }); openPage(null); await load(); } catch (removeError) { setError(removeError.message); } finally { setBusy(false); } };
  const insertText = (value) => { const field = editorRef.current; if (!field) return; const start = field.selectionStart; const end = field.selectionEnd; const before = content.slice(0, start); const after = content.slice(end); const prefix = before && !before.endsWith('\n') ? '\n' : ''; const inserted = `${prefix}${value}\n`; const next = `${before}${inserted}${after}`; setContent(next); requestAnimationFrame(() => { field.focus(); field.setSelectionRange(start + prefix.length + inserted.length, start + prefix.length + inserted.length); }); };
  const importMarkdown = async (event) => { const file = event.target.files?.[0]; if (!file) return; try { const raw = await file.text(); const match = raw.match(/^#\s+(.+)\s*$/m); openPage(null); setTitle(match?.[1]?.trim() || file.name.replace(/\.md$/i, '')); setContent(match ? raw.replace(match[0], '').trimStart() : raw); } catch (importError) { setError(importError.message || 'Could not read that Markdown file.'); } finally { event.target.value = ''; } };
  const exportMarkdown = () => { const markdown = `# ${title.trim() || 'Untitled'}\n\n${content}`; const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); const filename = (title.trim() || 'untitled').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'untitled'; link.href = url; link.download = `${filename}.md`; link.click(); URL.revokeObjectURL(url); };
  const addImage = async (event) => { const file = event.target.files?.[0]; if (!file) return; try { if (!file.type.startsWith('image/')) throw new Error('Choose an image file.'); const image = await createImageBitmap(file); const canvas = document.createElement('canvas'); const context = canvas.getContext('2d'); if (!context) throw new Error('This browser could not prepare the image.'); let data = ''; for (const side of [640, 480, 320, 220]) { const scale = Math.min(1, side / Math.max(image.width, image.height)); canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale); context.drawImage(image, 0, 0, canvas.width, canvas.height); data = canvas.toDataURL('image/jpeg', 0.5); if (data.length < 18000) break; } image.close(); if (data.length >= 18000) throw new Error('This image is too large to embed in a page. Choose a smaller image.'); insertText(`![${file.name.replace(/[\]\[]/g, '')}](${data})`); } catch (imageError) { setError(imageError.message || 'Could not add that image.'); } finally { event.target.value = ''; } };
  const visible = notes.filter((note) => `${note.title} ${note.content}`.toLowerCase().includes(search.toLowerCase()));
  return <div className="content-wrap journal-page"><Heading eyebrow="YOUR PRIVATE PAGES" title="Journal" description="Write in Markdown, add blocks, and keep each entry as a portable page."><button className="button button-outline" onClick={() => navigate('/notes')}><CalendarDays size={15}/> Back to planner</button><label className="button button-outline journal-import-button"><Upload size={14}/> Import .md<input ref={uploadRef} type="file" accept=".md,text/markdown,text/plain" onChange={importMarkdown}/></label><button className="button button-primary" onClick={() => openPage(null)}><Plus size={15}/> New page</button></Heading><div className="journal-layout"><aside className="panel journal-sidebar"><div className="journal-side-top"><div><span>YOUR PAGES</span><strong>{notes.length} {notes.length === 1 ? 'entry' : 'entries'}</strong></div><button className="journal-new-icon" onClick={() => openPage(null)} aria-label="Create a new page"><Plus size={17}/></button></div><label className="journal-search"><Search size={15}/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a page"/></label><div className="journal-page-list">{visible.map((note) => <button className={`journal-page-row ${selected === note._id ? 'active' : ''}`} key={note._id} onClick={() => openPage(note)}><strong>{note.title || 'Untitled'}</strong><time>{new Date(`${note.date}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</time><span>{note.content || 'Empty page'}</span></button>)}{!visible.length && <div className="journal-list-empty">{search ? 'No pages match this search.' : 'Your pages will appear here.'}</div>}</div></aside><main className="panel journal-editor journal-markdown-editor">{selected || title || content ? <form onSubmit={save}><div className="journal-editor-top"><label><CalendarDays size={15}/><input aria-label="Page date" type="date" value={date} onChange={(event) => setDate(event.target.value)}/></label><div><span>{busy ? 'Saving…' : selected ? 'Saved page · private to you' : 'New page · private to you'}</span>{selected && <button type="button" className="journal-delete" onClick={remove} disabled={busy}><Trash2 size={15}/></button>}</div></div><input className="journal-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Untitled" maxLength="160" autoFocus/><div className="journal-block-toolbar" aria-label="Markdown blocks"><span>Insert</span><button type="button" onClick={() => insertText('## Heading')}>Heading</button><button type="button" onClick={() => insertText('- List item')}>• Bullets</button><button type="button" onClick={() => insertText('- [ ] To-do')}>☐ To-do</button><button type="button" onClick={() => insertText('> [!note]- Toggle title\n> Click to expand this toggle.')}>Toggle</button><button type="button" onClick={() => uploadRef.current?.click()}><Camera size={13}/> Image</button><input ref={uploadRef} className="journal-hidden-upload" type="file" accept="image/*" onChange={addImage}/></div><textarea ref={editorRef} className="journal-content journal-markdown-content" value={content} onChange={(event) => setContent(event.target.value)} maxLength={30000} placeholder={'Start writing…\n\nType Markdown or use Insert: headings, bullets, to-dos, collapsible callouts, and images.'}/><div className="journal-editor-bottom"><span>{content.trim() ? content.trim().split(/\s+/).length : 0} words · Markdown</span><div><button type="button" className="button button-outline" onClick={exportMarkdown}><Download size={14}/> Export .md</button><button className="button button-primary" disabled={busy}><Check size={15}/>{busy ? 'Saving…' : selected ? 'Save changes' : 'Save page'}</button></div></div>{error && <div className="error-banner">{error}</div>}</form> : <div className="journal-welcome"><span><NotebookPen size={23}/></span><h2>Give your thoughts a page.</h2><p>Start a journal entry, save a reflection, or keep a note for another day.</p><button className="button button-primary" onClick={() => openPage(null)}><Plus size={15}/> Write a new page</button></div>}</main></div></div>;
}

async function compressHealthPhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('Choose an image file.');
  if (file.size > 12_000_000) throw new Error('Choose a photo smaller than 12 MB.');
  const image = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('This browser could not prepare the photo.');
  for (const maxSide of [1200, 900, 700, 500]) {
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.68));
    if (blob && blob.size <= 500_000) {
      image.close();
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('The photo could not be read.'));
        reader.readAsDataURL(blob);
      });
    }
  }
  image.close();
  throw new Error('This photo is too detailed to upload. Choose a smaller image.');
}

function Health({ language }) {
  const isArabic = language === 'ar';
  const text = (english, arabic) => isArabic ? arabic : english;
  const [data, setData] = useState({ profile: null, logs: [], loading: true });
  const [goalDraft, setGoalDraft] = useState({ startingWeightKg: '', targetWeightKg: '' });
  const [editingGoal, setEditingGoal] = useState(false);
  const [date, setDate] = useState(today());
  const [logDraft, setLogDraft] = useState({ weightKg: '', calories: '' });
  const [photoData, setPhotoData] = useState('');
  const [removePhoto, setRemovePhoto] = useState(false);
  const [photoViewer, setPhotoViewer] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const selectedLog = data.logs.find((log) => log.date === date);

  useEffect(() => {
    let active = true;
    request('/health').then((result) => {
      if (!result || !Array.isArray(result.logs) || !Object.prototype.hasOwnProperty.call(result, 'profile')) {
        throw new Error('The health service returned an invalid response. Refresh the page or contact support.');
      }
      if (!active) return;
      setData({ profile: result.profile, logs: result.logs, loading: false });
      if (result.profile) setGoalDraft({ startingWeightKg: String(result.profile.startingWeightKg), targetWeightKg: String(result.profile.targetWeightKg) });
    }).catch((loadError) => {
      if (active) {
        setError(loadError.message);
        setData((current) => ({ ...current, loading: false }));
      }
    });
    return () => { active = false; };
  }, []);
  useEffect(() => {
    const log = data.logs.find((item) => item.date === date);
    setLogDraft({ weightKg: log?.weightKg != null ? String(log.weightKg) : '', calories: log?.calories != null ? String(log.calories) : '' });
    setPhotoData('');
    setRemovePhoto(false);
  }, [date, data.logs]);

  const saveGoal = async (event) => {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const profile = await request('/health/profile', json('PUT', { startingWeightKg: Number(goalDraft.startingWeightKg), targetWeightKg: Number(goalDraft.targetWeightKg), goalStartDate: today() }));
      setData((current) => ({ ...current, profile }));
      setGoalDraft({ startingWeightKg: String(profile.startingWeightKg), targetWeightKg: String(profile.targetWeightKg) });
      setEditingGoal(false);
      setMessage(text('Your weight goal was saved.', 'تم حفظ هدف الوزن.'));
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };
  const saveLog = async (event) => {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    try {
      const payload = {
        weightKg: logDraft.weightKg.trim() ? Number(logDraft.weightKg) : null,
        calories: logDraft.calories.trim() ? Number(logDraft.calories) : null,
        removePhoto
      };
      if (photoData) payload.photoData = photoData;
      const saved = await request(`/health/logs/${date}`, json('PUT', payload));
      setData((current) => ({
        ...current,
        logs: saved
          ? [...current.logs.filter((log) => log.date !== date), saved].sort((a, b) => a.date.localeCompare(b.date))
          : current.logs.filter((log) => log.date !== date)
      }));
      setPhotoData(''); setRemovePhoto(false);
      setMessage(text('Your health log was saved.', 'تم حفظ سجل الصحة.'));
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };
  const choosePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true); setError('');
    try {
      setPhotoData(await compressHealthPhoto(file));
      setRemovePhoto(false);
    } catch (photoError) {
      setError(photoError.message);
    } finally {
      setBusy(false);
    }
  };
  const viewPhoto = async (log) => {
    setError('');
    try {
      const result = await request(`/health/logs/${log.date}/photo`);
      setPhotoViewer({ date: log.date, photoData: result.photoData });
    } catch (photoError) {
      setError(photoError.message);
    }
  };
  const deleteLog = async (log) => {
    setBusy(true); setError(''); setMessage('');
    try {
      await request(`/health/logs/${log.date}`, { method: 'DELETE' });
      setData((current) => ({ ...current, logs: current.logs.filter((item) => item.date !== log.date) }));
      setMessage(text('Health log deleted.', 'تم حذف سجل الصحة.'));
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusy(false);
    }
  };

  const profile = data.profile;
  const goalStartDate = profile?.goalStartDate || profile?.createdAt?.slice(0, 10) || today();
  const weightLogs = data.logs.filter((log) => Number.isFinite(log.weightKg));
  const journeyLogs = weightLogs.filter((log) => log.date >= goalStartDate);
  const currentWeight = journeyLogs.length ? journeyLogs[journeyLogs.length - 1].weightKg : profile?.startingWeightKg;
  const goalSpan = profile ? profile.startingWeightKg - profile.targetWeightKg : 0;
  const progress = profile && currentWeight != null && goalSpan !== 0
    ? Math.round(Math.max(0, Math.min(1, (profile.startingWeightKg - currentWeight) / goalSpan)) * 100)
    : 0;
  const chartData = useMemo(() => {
    if (!profile) return [];
    const points = new Map([[goalStartDate, { date: goalStartDate, weightKg: profile.startingWeightKg }]]);
    data.logs.filter((log) => log.weightKg != null && log.date >= goalStartDate).forEach((log) => points.set(log.date, { date: log.date, weightKg: log.weightKg }));
    return [...points.values()].sort((a, b) => a.date.localeCompare(b.date));
  }, [data.logs, goalStartDate, profile]);
  const weightDomain = profile ? [
    Math.max(0, Math.floor(Math.min(profile.targetWeightKg, ...chartData.map((point) => point.weightKg)) - 2)),
    Math.ceil(Math.max(profile.targetWeightKg, ...chartData.map((point) => point.weightKg)) + 2)
  ] : [0, 100];
  const calorieLogs = data.logs.filter((log) => Number.isFinite(log.calories)).slice(-14);
  const latestWeight = weightLogs.length ? weightLogs[weightLogs.length - 1] : null;
  const todayLog = data.logs.find((log) => log.date === today());
  const formatDay = (value) => new Date(`${value}T12:00:00`).toLocaleDateString(isArabic ? 'ar-EG' : 'en-EG', { month: 'short', day: 'numeric', year: 'numeric' });

  return <div className="content-wrap health-page">
    <Heading eyebrow={text('HEALTH TRACKER', 'متابعة الصحة')} title={text('Health', 'الصحة')} description={text('Track your weight, calories, and progress over time.', 'تابع وزنك وسعراتك الحرارية وتقدمك بمرور الوقت.')}/>
    {error && <div className="error-banner">{error}</div>}
    {message && <div className="success-banner">{message}</div>}
    {data.loading ? <div className="panel health-loading">{text('Loading your health data…', 'جارٍ تحميل بياناتك الصحية…')}</div> : <>
      {profile && <section className="panel health-goal-banner">
        <div className="health-goal-icon"><Target size={20}/></div>
        <div className="health-goal-content">
          <div className="health-goal-heading"><div><span>{text('WEIGHT JOURNEY', 'رحلة الوزن')}</span><h2>{formatNumber(profile.startingWeightKg, language)} kg <ArrowRight size={15}/> {formatNumber(profile.targetWeightKg, language)} kg</h2></div><button type="button" className="button button-outline" onClick={() => setEditingGoal((value) => !value)}><Pencil size={14}/>{text('Edit goal', 'تعديل الهدف')}</button></div>
          <div className="health-progress-track"><i style={{ width: `${progress}%` }}/></div>
          <div className="health-progress-caption"><strong>{formatNumber(progress, language)}% {text('completed', 'مكتمل')}</strong><span>{text(`${formatNumber(Math.abs((currentWeight || profile.startingWeightKg) - profile.startingWeightKg), language)} kg ${currentWeight <= profile.startingWeightKg ? 'down' : 'up'} so far`, `تم ${currentWeight <= profile.startingWeightKg ? 'فقدان' : 'اكتساب'} ${formatNumber(Math.abs((currentWeight || profile.startingWeightKg) - profile.startingWeightKg), language)} كجم حتى الآن`)}</span></div>
        </div>
      </section>}
      {(!profile || editingGoal) && <section className="panel health-goal-form-panel">
        <div className="health-section-heading"><div><h2>{profile ? text('Update your weight goal', 'تحديث هدف الوزن') : text('Set your weight goal', 'حدد هدف وزنك')}</h2><p>{text('Choose your starting weight and the weight you want to reach.', 'اختر وزنك عند البداية والوزن الذي تريد الوصول إليه.')}</p></div></div>
        <form className="health-goal-form" onSubmit={saveGoal}>
          <label className="field-label">{text('Starting weight', 'وزن البداية')} (kg)<input className="form-input" type="number" min="1" max="500" step="0.1" required value={goalDraft.startingWeightKg} onChange={(event) => setGoalDraft((current) => ({ ...current, startingWeightKg: event.target.value }))}/></label>
          <label className="field-label">{text('Target weight', 'الوزن المستهدف')} (kg)<input className="form-input" type="number" min="1" max="500" step="0.1" required value={goalDraft.targetWeightKg} onChange={(event) => setGoalDraft((current) => ({ ...current, targetWeightKg: event.target.value }))}/></label>
          <div className="health-goal-actions"><button className="button button-primary" disabled={busy}>{busy ? text('Saving…', 'جارٍ الحفظ…') : text('Save goal', 'حفظ الهدف')}</button>{profile && <button type="button" className="button button-outline" onClick={() => setEditingGoal(false)}>{text('Cancel', 'إلغاء')}</button>}</div>
        </form>
      </section>}
      <section className="health-stats-grid">
        <div className="panel health-stat"><span className="health-stat-icon weight"><Activity size={17}/></span><span>{text('Latest weight', 'آخر وزن')}</span><strong>{latestWeight ? `${formatNumber(latestWeight.weightKg, language)} kg` : '—'}</strong><small>{latestWeight ? formatDay(latestWeight.date) : text('Log your first weight', 'سجل وزنك الأول')}</small></div>
        <div className="panel health-stat"><span className="health-stat-icon calories"><Flame size={17}/></span><span>{text('Calories today', 'سعرات اليوم')}</span><strong>{todayLog?.calories != null ? `${formatNumber(todayLog.calories, language)} kcal` : '—'}</strong><small>{todayLog?.calories != null ? text('Daily intake logged', 'تم تسجيل استهلاك اليوم') : text('Add today’s calories', 'أضف سعرات اليوم')}</small></div>
        <div className="panel health-stat"><span className="health-stat-icon goal"><Target size={17}/></span><span>{text('Journey complete', 'اكتمال الرحلة')}</span><strong>{profile ? `${formatNumber(progress, language)}%` : '—'}</strong><small>{profile ? `${formatNumber(profile.targetWeightKg, language)} kg ${text('target', 'الهدف')}` : text('Set a weight goal', 'حدد هدف الوزن')}</small></div>
      </section>
      <section className="health-charts-grid">
        <div className="panel health-chart-panel"><div className="health-section-heading"><div><h2>{text('Weight progress', 'تقدم الوزن')}</h2><p>{profile ? text(`Goal: ${formatNumber(profile.targetWeightKg, language)} kg`, `الهدف: ${formatNumber(profile.targetWeightKg, language)} كجم`) : text('Set a goal to see your progress.', 'حدد هدفاً لعرض تقدمك.')}</p></div></div>
          {profile && chartData.length ? <div className="health-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData} margin={{ top: 12, right: 12, left: -12, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="date" tickFormatter={(value) => formatDay(value)} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }}/><YAxis domain={weightDomain} tickFormatter={(value) => `${formatNumber(value, language)} kg`} axisLine={false} tickLine={false} width={58} tick={{ fill: 'var(--muted)', fontSize: 10 }}/><Tooltip labelFormatter={(value) => formatDay(value)} formatter={(value) => [`${formatNumber(value, language)} kg`, text('Weight', 'الوزن')]}/><ReferenceLine y={profile.targetWeightKg} stroke="#e2a457" strokeDasharray="5 4"/><Line type="monotone" dataKey="weightKg" name={text('Weight', 'الوزن')} stroke="#6689e2" strokeWidth={3} dot={{ r: 4, fill: '#6689e2' }} activeDot={{ r: 6 }}/></LineChart></ResponsiveContainer></div> : <p className="health-empty-chart">{text('Add a weight log to start your graph.', 'أضف سجل وزن لبدء الرسم البياني.')}</p>}
          {profile && <div className="health-chart-legend"><i/> {text('Your weight', 'وزنك')} <i className="target-line"/> {text('Goal weight', 'الوزن المستهدف')}</div>}
        </div>
        <div className="panel health-chart-panel"><div className="health-section-heading"><div><h2>{text('Calories logged', 'السعرات المسجلة')}</h2><p>{text('Your latest 14 days with calorie entries.', 'آخر ١٤ يوماً سُجلت فيها السعرات.')}</p></div></div>
          {calorieLogs.length ? <div className="health-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={calorieLogs} margin={{ top: 12, right: 8, left: -12, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="date" tickFormatter={(value) => formatDay(value)} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 10 }}/><YAxis tickFormatter={(value) => formatNumber(value, language)} axisLine={false} tickLine={false} width={48} tick={{ fill: 'var(--muted)', fontSize: 10 }}/><Tooltip labelFormatter={(value) => formatDay(value)} formatter={(value) => [`${formatNumber(value, language)} kcal`, text('Calories', 'السعرات')]}/><Bar dataKey="calories" fill="#e8a362" radius={[5, 5, 0, 0]} maxBarSize={26}/></BarChart></ResponsiveContainer></div> : <p className="health-empty-chart">{text('Log calories to see your daily trend.', 'سجل السعرات لعرض اتجاهك اليومي.')}</p>}
        </div>
      </section>
      <section className="health-content-grid">
        <div className="panel health-log-form-panel"><div className="health-section-heading"><div><h2>{text('Daily health log', 'السجل الصحي اليومي')}</h2><p>{text('Add your weight, calories, and an optional photo.', 'أضف وزنك وسعراتك وصورة اختيارية.')}</p></div></div>
          <form className="health-log-form" onSubmit={saveLog}>
            <label className="field-label">{text('Date', 'التاريخ')}<input className="form-input" type="date" required value={date} onChange={(event) => setDate(event.target.value)}/></label>
            <label className="field-label">{text('Weight', 'الوزن')} (kg)<input className="form-input" type="number" min="1" max="500" step="0.1" placeholder="e.g. 100" value={logDraft.weightKg} onChange={(event) => setLogDraft((current) => ({ ...current, weightKg: event.target.value }))}/></label>
            <label className="field-label">{text('Calories consumed', 'السعرات المستهلكة')} (kcal)<input className="form-input" type="number" min="0" max="20000" step="1" placeholder="e.g. 2000" value={logDraft.calories} onChange={(event) => setLogDraft((current) => ({ ...current, calories: event.target.value }))}/></label>
            <div className="health-photo-control"><label className="button button-outline"><Camera size={15}/>{text('Choose progress photo', 'اختر صورة للتقدم')}<input type="file" accept="image/*" onChange={choosePhoto} disabled={busy}/></label><small>{text('Private to your account · compressed under 500 KB', 'خاصة بحسابك · مضغوطة لأقل من ٥٠٠ كيلوبايت')}</small></div>
            {photoData && <div className="health-photo-preview"><img src={photoData} alt={text('Selected progress photo', 'صورة التقدم المختارة')}/><button type="button" className="icon-btn" aria-label={text('Remove photo', 'إزالة الصورة')} onClick={() => setPhotoData('')}><X size={16}/></button></div>}
            {selectedLog?.hasPhoto && !photoData && !removePhoto && <div className="health-existing-photo"><button type="button" className="text-link" onClick={() => viewPhoto(selectedLog)}>{text('View saved photo', 'عرض الصورة المحفوظة')}</button><button type="button" className="text-link" onClick={() => setRemovePhoto(true)}>{text('Remove photo', 'إزالة الصورة')}</button></div>}
            {removePhoto && <button type="button" className="text-link health-undo-photo" onClick={() => setRemovePhoto(false)}>{text('Keep saved photo', 'الاحتفاظ بالصورة المحفوظة')}</button>}
            <button className="button button-primary" disabled={busy}>{busy ? text('Saving…', 'جارٍ الحفظ…') : text('Save daily log', 'حفظ السجل اليومي')}</button>
          </form>
        </div>
        <div className="panel health-history-panel"><div className="health-section-heading"><div><h2>{text('Recent entries', 'السجلات الأخيرة')}</h2><p>{text('Your private day-by-day history.', 'سجلك اليومي الخاص.')}</p></div></div>
          {data.logs.length ? <div className="health-log-list">{data.logs.slice().reverse().slice(0, 30).map((log) => <div className="health-log-row" key={log.date}><div className="health-log-date"><strong>{formatDay(log.date)}</strong><span>{log.weightKg != null ? `${formatNumber(log.weightKg, language)} kg` : '—'} <i>·</i> {log.calories != null ? `${formatNumber(log.calories, language)} kcal` : '—'}</span></div><div className="health-log-actions">{log.hasPhoto && <button type="button" className="icon-btn" title={text('View photo', 'عرض الصورة')} onClick={() => viewPhoto(log)}><Camera size={15}/></button>}<button type="button" className="icon-btn" title={text('Delete log', 'حذف السجل')} disabled={busy} onClick={() => deleteLog(log)}><Trash2 size={15}/></button></div></div>)}</div> : <p className="health-empty-history">{text('Your saved health logs will appear here.', 'ستظهر سجلاتك الصحية هنا بعد حفظها.')}</p>}
        </div>
      </section>
    </>}
    {photoViewer && <div className="modal-backdrop health-photo-modal" onMouseDown={(event) => event.target === event.currentTarget && setPhotoViewer(null)}><section className="health-photo-dialog" role="dialog" aria-modal="true" aria-label={text('Progress photo', 'صورة التقدم')}><div className="health-photo-dialog-head"><strong>{formatDay(photoViewer.date)}</strong><button type="button" className="icon-btn" onClick={() => setPhotoViewer(null)} aria-label={text('Close photo', 'إغلاق الصورة')}><X size={17}/></button></div><img src={photoViewer.photoData} alt={text('Progress photo', 'صورة التقدم')}/></section></div>}
  </div>;
}

function DataPortability() {
  const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const exportData = async () => { setBusy(true); try { const data = await request('/backup/export'); const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `life-manager-backup-${today()}.json`; a.click(); URL.revokeObjectURL(url); setMessage('Your personal backup was downloaded.'); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const importData = async (event) => { const file = event.target.files?.[0]; if (!file) return; setBusy(true); setError(''); setMessage(''); try { const data = JSON.parse(await file.text()); const result = await request('/backup/import', json('POST', data)); setMessage(`Import complete: ${Object.entries(result.imported).map(([k, v]) => `${v} ${k}`).join(', ')}.${result.issues.length ? ` ${result.issues.length} records were skipped.` : ''}`); } catch (e) { setError(e.message || 'Could not read that backup file.'); } finally { setBusy(false); event.target.value = ''; } };
  return <div className="content-wrap"><Heading eyebrow="BACKUP & PORTABILITY" title="Your data" description="Export or restore your personal information."/><div className="portability-grid"><section className="panel portability-card"><span className="portability-icon"><Download size={20}/></span><h2>Export a backup</h2><p>Download transactions, financial goals, gold holdings, health logs, habits, notes, and settings as JSON. Health progress photos are excluded.</p><button className="button button-primary" onClick={exportData} disabled={busy}><Download size={15}/>Download backup</button></section><section className="panel portability-card"><span className="portability-icon"><Upload size={20}/></span><h2>Import a backup</h2><p>Restore supported personal data. Existing matching records are skipped to help avoid duplicates.</p><label className="button button-outline upload-button">Choose JSON backup<input type="file" accept="application/json,.json" onChange={importData} disabled={busy}/></label></section></div>{message && <div className="success-banner">{message}</div>}{error && <div className="error-banner">{error}</div>}<div className="panel backup-note"><strong>Keep another copy somewhere safe.</strong><p>Account sign-in is separate from backups. For production, configure automated MongoDB backups in your hosting environment.</p></div></div>;
}

function FontSettings({ language, fontFamily, onFontFamilyChange }) {
  const isArabic = language === 'ar'; const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [message, setMessage] = useState('');
  const saveFont = async (value) => { setBusy(true); setError(''); setMessage(''); try { await request('/settings', json('PUT', { fontFamily: value })); onFontFamilyChange(value); setMessage(isArabic ? 'تم حفظ الخط.' : 'Font preference saved.'); } catch (saveError) { setError(saveError.message); } finally { setBusy(false); } };
  return <section className="panel font-settings-panel"><div><h2>{isArabic ? 'خط التطبيق' : 'App font'}</h2><p>{isArabic ? 'اختر الخط المناسب للغة التطبيق.' : 'Choose a font that suits your app language.'}</p></div><label className="field-label">{isArabic ? 'الخط' : 'Font'}<select className="form-input" value={fontFamily} onChange={(event) => saveFont(event.target.value)} disabled={busy}>{isArabic ? <option value="Cairo">Cairo</option> : <><option value="Nunito">Nunito</option><option value="Roboto">Roboto</option></>}</select></label>{error && <div className="error-banner">{error}</div>}{message && <div className="success-banner">{message}</div>}</section>;
}

function AccountActions({ user, language, onSignOut }) {
  const navigate = useNavigate(); const isArabic = language === 'ar'; const text = (en, ar) => isArabic ? ar : en; const [busy, setBusy] = useState(false); const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [resetUrl, setResetUrl] = useState('');
  const resetPassword = async () => { setBusy(true); setError(''); setMessage(''); setResetUrl(''); try { const result = await request('/auth/forgot-password', json('POST', { email: user.email })); setMessage(result.message || text('If your account has a password, a reset link has been sent.', 'إذا كان للحساب كلمة مرور، فسيتم إرسال رابط إعادة التعيين.')); setResetUrl(result.resetUrl || ''); } catch (resetError) { setError(resetError.message); } finally { setBusy(false); } };
  const signOut = async () => { setBusy(true); setError(''); try { await onSignOut(); } catch (signOutError) { setError(signOutError.message || text('Could not sign out. Try again.', 'تعذر تسجيل الخروج. حاول مجدداً.')); setBusy(false); } };
  return <div className="account-actions-grid"><section className="panel account-security-card"><div className="account-section-heading"><span className="account-feature-icon"><ShieldCheck size={18}/></span><div><h2>{text('Account security', 'أمان الحساب')}</h2><p>{text('Manage access to your personal Sijil account.', 'إدارة الوصول إلى حساب سِجِل الشخصي.')}</p></div></div><div className="account-security-row"><div><strong>{text('Password', 'كلمة المرور')}</strong><span>{text(`Send a password reset link to ${user.email}.`, `إرسال رابط إعادة تعيين كلمة المرور إلى ${user.email}.`)}</span></div><button className="button button-outline" onClick={resetPassword} disabled={busy}><LockKeyhole size={14}/>{busy ? text('Please wait…', 'انتظر…') : text('Reset password', 'إعادة تعيين كلمة المرور')}</button></div>{message && <div className="success-banner">{message}{resetUrl && <a className="dev-action-link" href={resetUrl}>{text('Open reset link', 'فتح رابط إعادة التعيين')}</a>}</div>}{error && <div className="error-banner">{error}</div>}</section><section className="panel account-tools-card"><div className="account-section-heading"><span className="account-feature-icon"><Settings2 size={18}/></span><div><h2>{text('Personal account', 'الحساب الشخصي')}</h2><p>{text('Quick access to your account tools.', 'وصول سريع إلى أدوات الحساب.')}</p></div></div><div className="account-tool-actions"><button className="button button-outline" onClick={() => navigate('/data')}><Download size={14}/>{text('Export or restore data', 'تصدير البيانات أو استعادتها')}</button><button className="button button-outline" onClick={() => navigate('/privacy')}><ShieldCheck size={14}/>{text('Privacy information', 'معلومات الخصوصية')}</button><button className="button button-danger account-signout" onClick={signOut} disabled={busy}><LogOut size={14}/>{text('Sign out of Sijil', 'تسجيل الخروج من سِجِل')}</button></div></section></div>;
}

function ProfileSettings({ user, language, onLanguageChange, primaryColor, onPrimaryColorChange, dark, onToggleTheme }) {
  const [busy, setBusy] = useState(false); const [savingColor, setSavingColor] = useState(false); const [colorDraft, setColorDraft] = useState(primaryColor); const [message, setMessage] = useState(''); const [error, setError] = useState('');
  const isArabic = language === 'ar';
  useEffect(() => setColorDraft(primaryColor), [primaryColor]);
  const changeLanguage = async (nextLanguage) => {
    setBusy(true); setMessage(''); setError('');
    try { await request('/settings', json('PUT', { language: nextLanguage })); onLanguageChange(nextLanguage); setMessage(nextLanguage === 'ar' ? 'تم حفظ تفضيل اللغة.' : 'Language preference saved.'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const changeFontFamily = async (nextFont) => {
    setBusy(true); setMessage(''); setError('');
    try { await request('/settings', json('PUT', { fontFamily: nextFont })); onFontFamilyChange(nextFont); setMessage(isArabic ? 'تم حفظ الخط.' : 'Font preference saved.'); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const changePrimaryColor = async () => {
    setSavingColor(true); setMessage(''); setError('');
    try { await request('/settings', json('PUT', { primaryColor: colorDraft })); onPrimaryColorChange(colorDraft); setMessage(isArabic ? 'تم حفظ اللون الأساسي.' : 'Primary color saved.'); }
    catch (e) { setError(e.message); } finally { setSavingColor(false); }
  };
  return <div className="content-wrap profile-settings-wrap"><Heading eyebrow={isArabic ? 'إعدادات الحساب' : 'ACCOUNT SETTINGS'} title={isArabic ? 'الملف الشخصي' : 'Profile settings'} description={isArabic ? 'أدر تفاصيل حسابك وتفضيلات العرض.' : 'Manage your account details and display preferences.'}/><div className="profile-settings-grid"><section className="panel profile-account-card"><div className="profile-large-avatar">{user.name.slice(0, 1).toUpperCase()}</div><div><h2>{user.name}</h2><p>{user.email}</p><span className="profile-account-caption">{isArabic ? 'حساب سِجِل الشخصي' : 'Personal Sijil account'}</span></div></section><section className="panel profile-preferences"><div className="panel-head"><div><h2>{isArabic ? 'تفضيلات العرض' : 'Display preferences'}</h2><p>{isArabic ? 'اختر لغة التطبيق ومظهره.' : 'Choose your app language and appearance.'}</p></div><Globe2 size={17} className="profile-setting-icon"/></div><label className="field-label profile-language-field">{isArabic ? 'لغة التطبيق' : 'App language'}<select className="form-input" value={language} onChange={(event) => changeLanguage(event.target.value)} disabled={busy}><option value="en">English</option><option value="ar">العربية</option></select></label><div className="profile-color-field"><label htmlFor="primary-color">{isArabic ? 'اللون الأساسي' : 'Primary color'}</label><div className="profile-color-control"><input id="primary-color" type="color" value={colorDraft} onChange={(event) => setColorDraft(event.target.value)} disabled={savingColor} aria-label={isArabic ? 'اختر اللون الأساسي' : 'Choose primary color'}/><span>{colorDraft.toUpperCase()}</span><button type="button" className="button button-outline" onClick={changePrimaryColor} disabled={savingColor || colorDraft === primaryColor}>{isArabic ? 'حفظ اللون' : 'Save color'}</button></div></div><div className="profile-appearance"><div><strong>{isArabic ? 'المظهر' : 'Appearance'}</strong><span>{dark ? (isArabic ? 'داكن' : 'Dark') : (isArabic ? 'فاتح' : 'Light')}</span></div><button type="button" className="button button-outline" onClick={onToggleTheme}>{dark ? (isArabic ? 'استخدم المظهر الفاتح' : 'Use light theme') : (isArabic ? 'استخدم المظهر الداكن' : 'Use dark theme')}</button></div>{error && <div className="error-banner">{error}</div>}{message && <div className="success-banner">{message}</div>}</section></div></div>;
}

function Heading({ eyebrow, title, description, children }) { const navigate = useNavigate(); return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div><div className="heading-actions">{title === 'Planner' && <button className="button button-outline" onClick={() => navigate('/journal')}><NotebookPen size={15}/> Journal</button>}{children}</div></div>; }
function AddButtons({ openAdd }) { return <><button className="button button-outline" onClick={() => openAdd('income')}><Plus size={15}/>Add income</button><button className="button button-primary" onClick={() => openAdd('expense')}><Plus size={15}/>Add expense</button></>; }
function PeriodSelect({ value, onChange }) { return <label className="select-wrap"><CalendarDays size={15}/><select value={value} onChange={(e) => onChange(e.target.value)}><option value="month">This month</option><option value="lastMonth">Last month</option><option value="7days">Last 7 days</option><option value="30days">Last 30 days</option><option value="year">This year</option></select><ChevronDown size={14}/></label>; }
function rangeFor(period) {
  const now = new Date(); const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (period === 'month') return monthRange();
  if (period === 'lastMonth') return { startDate: isoDay(new Date(now.getFullYear(), now.getMonth() - 1, 1)), endDate: isoDay(new Date(now.getFullYear(), now.getMonth(), 0)) };
  if (period === 'year') return { startDate: `${now.getFullYear()}-01-01`, endDate: today() };
  const days = period === '7days' ? 6 : 29; return { startDate: isoDay(new Date(day.getTime() - days * 86400000)), endDate: today() };
}
function Dashboard({ user, categories, refreshKey, openAdd, edit, onNavigate, language }) {
  const navigate = useNavigate();
  const [period, setPeriod] = useState('month');
  const range = useMemo(() => rangeFor(period), [period]);
  const [data, setData] = useState({ summary: null, lifetime: null, analytics: null, recent: [], loading: true, error: '' });
  const [overview, setOverview] = useState({ habits: [], entries: [], weekPlan: null, monthPlan: null, quarterPlan: null, note: null, loading: true, savingNote: false, error: '' });
  const [noteEditing, setNoteEditing] = useState(false);
  const [noteDraft, setNoteDraft] = useState({ title: '', content: '' });
  const overviewDate = today();
  const overviewDateValue = new Date(`${overviewDate}T12:00:00`);
  const weekStartDate = new Date(overviewDateValue);
  weekStartDate.setDate(overviewDateValue.getDate() - (overviewDateValue.getDay() + 6) % 7);
  const weekStart = isoDay(weekStartDate);
  const monthKey = overviewDate.slice(0, 7);
  const quarterKey = `${overviewDate.slice(0, 4)}-Q${Math.floor(overviewDateValue.getMonth() / 3) + 1}`;
  useEffect(() => {
    let active = true;
    setData((d) => ({ ...d, loading: true, error: '' })); const qs = query(range);
    Promise.all([request(`/finance/summary?${qs}`), request(`/finance/summary`), request(`/finance/analytics?${qs}`), request(`/transactions?${query({ ...range, limit: 6 })}`)]).then(([summary, lifetime, analytics, recent]) => {
      if (active) setData({ summary, lifetime, analytics, recent: recent.items, loading: false, error: '' });
    }).catch((e) => {
      if (active) setData((d) => ({ ...d, loading: false, error: e.message }));
    });
    return () => { active = false; };
  }, [range, refreshKey]);
  useEffect(() => {
    let active = true;
    setOverview((current) => ({ ...current, loading: true, error: '' }));
    Promise.all([
      request(`/habits?${query({ date: overviewDate })}`),
      request(`/planner/week/${weekStart}`),
      request(`/planner/month/${monthKey}`),
      request(`/planner/quarter/${quarterKey}`),
      request(`/notes?${query({ date: overviewDate })}`)
    ]).then(([habitData, weekPlan, monthPlan, quarterPlan, notes]) => {
      if (active) setOverview({ habits: habitData.habits, entries: habitData.entries, weekPlan, monthPlan, quarterPlan, note: notes[0] || null, loading: false, savingNote: false, error: '' });
    }).catch((error) => {
      if (active) setOverview((current) => ({ ...current, loading: false, error: error.message }));
    });
    return () => { active = false; };
  }, [refreshKey, overviewDate, weekStart, monthKey, quarterKey]);
  const summary = data.summary || { income: 0, expenses: 0, balance: 0, netSavings: 0 };
  const mappedCategories = (data.analytics?.categoryBreakdown || []).map((row) => ({ ...row, name: categories.find((c) => c._id === row.categoryId)?.name || 'Uncategorized' }));
  const dailyBars = data.analytics?.incomeExpenseOverTime || [];
  const topCategory = categories.find((c) => c._id === data.analytics?.highestSpendingCategoryId)?.name || (data.analytics?.highestSpendingCategoryId ? 'Uncategorized' : '—');
  const isArabic = language === 'ar';
  const label = (english, arabic) => isArabic ? arabic : english;
  const toggleHabit = async (habit) => {
    const entry = overview.entries.find((item) => item.habitId === habit._id);
    if (habit.measurable || (entry && !['completed', 'missed'].includes(entry.status))) {
      navigate(`/habits/${habit._id}`);
      return;
    }
    const status = entry?.status === 'completed' ? 'missed' : 'completed';
    try {
      const saved = await request(`/habits/${habit._id}/entries/${overviewDate}`, json('PUT', { status, note: entry?.note || '', minutes: entry?.minutes || 0 }));
      setOverview((current) => ({ ...current, entries: [...current.entries.filter((item) => item.habitId !== saved.habitId), saved], error: '' }));
    } catch (error) {
      setOverview((current) => ({ ...current, error: error.message }));
    }
  };
  const togglePlanTask = async (periodType, taskId) => {
    const field = periodType === 'week' ? 'weekPlan' : periodType === 'month' ? 'monthPlan' : 'quarterPlan';
    const plan = overview[field];
    if (!plan) return;
    const next = { ...plan, tasks: plan.tasks.map((task) => task.id === taskId ? { ...task, done: !task.done } : task) };
    try {
      const saved = await request(`/planner/${periodType}/${plan.key}`, json('PUT', next));
      setOverview((current) => ({ ...current, [field]: saved, error: '' }));
    } catch (error) {
      setOverview((current) => ({ ...current, error: error.message }));
    }
  };
  const editDailyNote = () => {
    setNoteDraft({ title: overview.note?.title || '', content: overview.note?.content || '' });
    setNoteEditing(true);
  };
  const saveDailyNote = async (event) => {
    event.preventDefault();
    if (!noteDraft.title.trim() && !noteDraft.content.trim()) {
      setOverview((current) => ({ ...current, error: label('Write something before saving your note.', 'اكتب شيئاً قبل حفظ الملاحظة.') }));
      return;
    }
    setOverview((current) => ({ ...current, savingNote: true, error: '' }));
    try {
      const payload = { date: overviewDate, title: noteDraft.title.trim(), content: noteDraft.content };
      const saved = overview.note
        ? await request(`/notes/${overview.note._id}`, json('PUT', payload))
        : await request('/notes', json('POST', payload));
      setOverview((current) => ({ ...current, note: saved, savingNote: false }));
      setNoteEditing(false);
    } catch (error) {
      setOverview((current) => ({ ...current, savingNote: false, error: error.message }));
    }
  };
  return <div className="content-wrap">
    <Heading eyebrow="FINANCIAL OVERVIEW" title={`Welcome back, ${user?.name || ''}`} description="Here’s what’s happening with your money."><AddButtons openAdd={openAdd}/></Heading>
    <div className="overview-toolbar"><div><span className="toolbar-dot"/>Your overview <span className="toolbar-sub">· updated just now</span></div><PeriodSelect value={period} onChange={setPeriod}/></div>
    {data.error && <div className="error-banner">{data.error}</div>}
    <section className="stats-grid">
      <StatCard label="Total income" value={summary.income} icon={ArrowDownLeft} tone="green" note={<><TrendingUp size={13}/> Money in this period</>} loading={data.loading} language={language}/>
      <StatCard label="Total expenses" value={summary.expenses} icon={ArrowUpRight} tone="red" note={<><TrendingDown size={13}/> Money out this period</>} loading={data.loading} language={language}/>
      <StatCard label="Current balance" value={data.lifetime?.balance ?? 0} icon={Wallet} tone="blue" note={<>All time · income minus expenses</>} loading={data.loading} language={language}/>
      <StatCard label="Net savings" value={summary.netSavings} icon={Activity} tone="purple" note={<>Income less expenses</>} loading={data.loading} language={language}/>
    </section>
    <GoldFinanceSnapshot language={language} onOpen={() => navigate('/assets')}/>
    <section className="overview-life-grid">
      <TodayOverviewCard date={overviewDate} habits={overview.habits} entries={overview.entries} tasks={(overview.weekPlan?.tasks || []).filter((task) => task.day === overviewDate)} note={overview.note} loading={overview.loading} savingNote={overview.savingNote} noteEditing={noteEditing} noteDraft={noteDraft} language={language} onOpenHabits={() => navigate('/habits')} onOpenHabit={(habit) => navigate(`/habits/${habit._id}`)} onOpenPlanner={() => navigate('/notes?period=week')} onToggleHabit={toggleHabit} onToggleTask={(taskId) => togglePlanTask('week', taskId)} onEditNote={editDailyNote} onCancelNote={() => setNoteEditing(false)} onChangeNote={setNoteDraft} onSaveNote={saveDailyNote}/>
      <OverviewPlanCard title={label('This month', 'هذا الشهر')} plan={overview.monthPlan} period="month" loading={overview.loading} language={language} onOpen={() => navigate('/notes?period=month')} onToggleTask={togglePlanTask}/>
      <OverviewPlanCard title={label('This quarter', 'هذا الربع')} plan={overview.quarterPlan} period="quarter" loading={overview.loading} language={language} onOpen={() => navigate('/notes?period=quarter')} onToggleTask={togglePlanTask}/>
    </section>
    {overview.error && <div className="error-banner">{overview.error}</div>}
    <section className="charts-grid">
      <div className="panel income-panel"><div className="panel-head"><div><h2>Income vs. expenses</h2><p>Daily cash flow for this period</p></div></div><div className="legend"><span><i className="legend-income"/>Income</span><span><i className="legend-expense"/>Expenses</span></div>
        {data.loading ? <ChartLoading/> : dailyBars.length ? <div className="bar-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={dailyBars} margin={{ top: 5, right: 3, left: -21, bottom: 0 }} barGap={6}><CartesianGrid vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="_id" tickFormatter={(v) => shortDate(v, language)} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }}/><YAxis axisLine={false} tickLine={false} tickFormatter={(v) => v ? `${formatNumber(Math.round(v / 1000), language)}k` : formatNumber(0, language)} tick={{ fill: 'var(--muted)', fontSize: 11 }}/><Tooltip content={<MoneyTooltip language={language}/>}/><Bar dataKey="income" fill="#84b8aa" radius={[4,4,0,0]} maxBarSize={17}/><Bar dataKey="expenses" fill="#eeaaa7" radius={[4,4,0,0]} maxBarSize={17}/></BarChart></ResponsiveContainer></div> : <EmptyChart text="No income or expenses in this period"/>}
      </div>
      <div className="panel category-panel"><div className="panel-head"><div><h2>Spending by category</h2><p>See where your money goes</p></div></div>
        {data.loading ? <ChartLoading/> : mappedCategories.length ? <div className="donut-layout"><div className="donut-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={mappedCategories} dataKey="value" nameKey="name" innerRadius={60} outerRadius={86} paddingAngle={3} stroke="none">{mappedCategories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]}/>)}</Pie><Tooltip content={<MoneyTooltip language={language}/>}/></PieChart></ResponsiveContainer><div className="donut-center"><span>Total spent</span><strong>{money(summary.expenses, true, language)}</strong></div></div><div className="category-legend">{mappedCategories.slice(0, 5).map((row, i) => <div className="category-legend-row" key={row.categoryId}><i style={{ background: COLORS[i % COLORS.length] }}/><span>{row.name}</span><b>{money(row.value, true, language)}</b></div>)}</div></div> : <EmptyChart text="Your category breakdown will appear here"/>}
      </div>
    </section>
    <section className="analytics-strip"><div><span>Average daily expenses</span><strong>{data.loading ? '—' : money(data.analytics?.averageDailyExpenses || 0, false, language)}</strong></div><div><span>Highest spending category</span><strong>{data.loading ? '—' : topCategory}</strong></div><div><span>Income minus expenses</span><strong className={(data.analytics?.difference || 0) >= 0 ? 'positive' : 'negative'}>{data.loading ? '—' : money(data.analytics?.difference || 0, false, language)}</strong></div></section>
    <section className="lower-grid"><div className="panel spending-panel"><div className="panel-head"><div><h2>Spending over time</h2><p>Your daily expenses throughout the period</p></div><span className="chart-period">{period === 'month' ? 'This month' : period === '7days' ? 'Last 7 days' : period === '30days' ? 'Last 30 days' : period === 'year' ? 'This year' : 'Last month'}</span></div>
      {data.loading ? <ChartLoading/> : (data.analytics?.spendingOverTime || []).length ? <div className="line-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.analytics.spendingOverTime} margin={{ top: 12, right: 8, left: -20, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="_id" tickFormatter={(v) => shortDate(v, language)} axisLine={false} tickLine={false} tick={{ fill: 'var(--muted)', fontSize: 11 }}/><YAxis axisLine={false} tickLine={false} tickFormatter={(v) => v ? `${formatNumber(Math.round(v / 1000), language)}k` : formatNumber(0, language)} tick={{ fill: 'var(--muted)', fontSize: 11 }}/><Tooltip content={<MoneyTooltip language={language}/>}/><Line type="monotone" dataKey="expenses" stroke="#608cec" strokeWidth={2.5} dot={{ r: 3, fill: '#608cec', strokeWidth: 2, stroke: 'var(--surface)' }} activeDot={{ r: 5 }}/></LineChart></ResponsiveContainer></div> : <EmptyChart text="No expenses to chart for this period"/>}
      </div><div className="panel recent-panel"><div className="panel-head"><div><h2>Recent transactions</h2><p>Your latest activity</p></div><button className="text-link" onClick={onNavigate}>View all <ArrowRight size={14}/></button></div>
        {data.loading ? <ChartLoading/> : data.recent.length ? <div className="recent-list">{data.recent.map((t) => <TransactionRow key={t._id} transaction={t} onClick={() => edit(t)} language={language}/>)}</div> : <div className="empty-recent"><div className="empty-art"><Wallet size={21}/></div><strong>No transactions yet</strong><span>Add your first income or expense to get started.</span><button onClick={() => openAdd('expense')}><Plus size={14}/>Add a transaction</button></div>}
      </div></section>
  </div>;
}
function ProgressRing({ value, label, detail }) {
  const percent = Math.max(0, Math.min(100, Math.round(value || 0)));
  return <article className="panel intention-card"><div className="intention-ring" style={{ '--ring-progress': `${percent * 3.6}deg` }}><div><strong>{percent}%</strong><span>done</span></div></div><div className="intention-copy"><h3>{label}</h3><p>{detail}</p></div></article>;
}

function DashboardLite({ user, refreshKey, language }) {
  const navigate = useNavigate(); const isArabic = language === 'ar';
  const text = (en, ar) => isArabic ? ar : en;
  const [data, setData] = useState({ balance: 0, assets: 0, habits: [], entries: [], plans: {}, loading: true, error: '' });
  const date = today(); const dateObj = new Date(`${date}T12:00:00`); const monday = new Date(dateObj); monday.setDate(dateObj.getDate() - (dateObj.getDay() + 6) % 7);
  const weekKey = isoDay(monday); const monthKey = date.slice(0, 7); const quarterKey = `${date.slice(0, 4)}-Q${Math.floor(dateObj.getMonth() / 3) + 1}`;
  useEffect(() => { let active = true; Promise.all([request('/finance/summary'), request('/assets/gold/performance?period=7days'), request(`/habits?${query({ date })}`), request(`/planner/week/${weekKey}`), request(`/planner/month/${monthKey}`), request(`/planner/quarter/${quarterKey}`)]).then(([summary, assets, habits, week, month, quarter]) => { if (active) setData({ balance: summary.balance || 0, assets: assets.currentValueEgp || 0, habits: habits.habits || [], entries: habits.entries || [], plans: { week, month, quarter }, loading: false, error: '' }); }).catch((error) => active && setData((old) => ({ ...old, loading: false, error: error.message }))); return () => { active = false; }; }, [refreshKey, date, weekKey, monthKey, quarterKey]);
  const dailyDone = data.entries.filter((entry) => entry.status === 'completed').length; const dailyTotal = data.habits.length; const dailyPct = dailyTotal ? dailyDone / dailyTotal * 100 : 0;
  const planPct = (plan) => plan?.tasks?.length ? plan.tasks.filter((task) => task.done).length / plan.tasks.length * 100 : 0;
  const toggle = async (habit) => { const entry = data.entries.find((row) => row.habitId === habit._id); if (habit.measurable) { navigate(`/habits/${habit._id}`); return; } const status = entry?.status === 'completed' ? 'missed' : 'completed'; try { const saved = await request(`/habits/${habit._id}/entries/${date}`, json('PUT', { status, note: entry?.note || '', minutes: entry?.minutes || 0 })); setData((old) => ({ ...old, entries: [...old.entries.filter((row) => row.habitId !== saved.habitId), saved] })); } catch (error) { setData((old) => ({ ...old, error: error.message })); } };
  const total = data.balance + data.assets * 100;
  return <div className="content-wrap dashboard-home"><Heading eyebrow={text('YOUR SPACE', 'مساحتك')} title={text(`Welcome back, ${user?.name || ''}`, `مرحباً بعودتك، ${user?.name || ''}`)} description={text('A clear view of what matters today.', 'نظرة واضحة على ما يهمك اليوم.')}/>{data.error && <div className="error-banner">{data.error}</div>}
    <button type="button" className="panel dashboard-balance" onClick={() => navigate('/finance')}><span className="balance-label"><Wallet size={18}/>{text('Current balance · including assets', 'الرصيد الحالي · يشمل الأصول')}</span><strong>{data.loading ? '—' : money(total, false, language)}</strong><small>{text(`${money(data.balance, false, language)} cash · ${money(data.assets * 100, false, language)} gold assets`, `نقد ${money(data.balance, false, language)} · أصول ذهب ${money(data.assets * 100, false, language)}`)} <ArrowRight size={14}/></small></button>
    <section className="intention-grid"><ProgressRing label={text('Today', 'اليوم')} value={dailyPct} detail={text(`${dailyDone} of ${dailyTotal} habits complete`, `اكتملت ${formatNumber(dailyDone, language)} من ${formatNumber(dailyTotal, language)} عادة`)}/><ProgressRing label={text('This week', 'هذا الأسبوع')} value={planPct(data.plans.week)} detail={data.plans.week?.focus || text('Weekly intentions', 'نوايا الأسبوع')}/><ProgressRing label={text('This month', 'هذا الشهر')} value={planPct(data.plans.month)} detail={data.plans.month?.focus || text('Monthly intentions', 'نوايا الشهر')}/><ProgressRing label={text('This quarter', 'هذا الربع')} value={planPct(data.plans.quarter)} detail={data.plans.quarter?.focus || text('Quarterly intentions', 'نوايا الربع')}/></section>
    <section className="panel dashboard-habits"><div className="panel-head"><div><h2>{text('Today’s habits', 'عادات اليوم')}</h2><p>{text('Tap a square to mark a habit complete.', 'اضغط على المربع لتحديد العادة كمكتملة.')}</p></div><button className="text-link" onClick={() => navigate('/habits')}>{text('Show all habits', 'عرض كل العادات')}<ArrowRight size={14}/></button></div>{data.loading ? <div className="skeleton"/> : data.habits.length ? <div className="habit-quick-grid">{data.habits.slice(0, 8).map((habit) => { const done = data.entries.some((entry) => entry.habitId === habit._id && entry.status === 'completed'); return <button key={habit._id} className={`habit-quick ${done ? 'done' : ''}`} onClick={() => toggle(habit)}><span className="habit-quick-check">{done && <Check size={15}/>}</span><span>{habit.name}</span></button>; })}</div> : <div className="empty-module">{text('Add habits to start tracking your day.', 'أضف عاداتك لبدء متابعة يومك.')} <button className="text-link" onClick={() => navigate('/habits')}>{text('Add habits', 'إضافة عادات')}</button></div>}{data.habits.length > 8 && <button className="dashboard-show-more" onClick={() => navigate('/habits')}>{text(`Show ${data.habits.length - 8} more`, `عرض ${formatNumber(data.habits.length - 8, language)} إضافية`)}<ChevronDown size={14}/></button>}</section>
    <div className="dashboard-plan-link"><span>{text('Shape your plans in a dedicated workspace.', 'نظّم خططك في مساحة مخصصة.')}</span><button className="button button-outline" onClick={() => navigate('/planning')}>{text('Open planning', 'افتح التخطيط')}<ArrowRight size={15}/></button></div>
  </div>;
}

function FinanceHome({ categories, refreshKey, openAdd, edit, language }) {
  const navigate = useNavigate(); const [data, setData] = useState({ summary: null, analytics: null, recent: [], asset: 0, loading: true, error: '' });
  useEffect(() => { let active = true; Promise.all([request('/finance/summary'), request('/finance/analytics'), request(`/transactions?${query({ limit: 8 })}`), request('/assets/gold/performance?period=7days')]).then(([summary, analytics, transactions, asset]) => active && setData({ summary, analytics, recent: transactions.items || [], asset: asset.currentValueEgp || 0, loading: false, error: '' })).catch((error) => active && setData((old) => ({ ...old, loading: false, error: error.message }))); return () => { active = false; }; }, [refreshKey]);
  const items = data.analytics?.categoryBreakdown || []; const categoryName = (id) => categories.find((category) => category._id === id)?.name || 'Uncategorized';
  return <div className="content-wrap finance-home"><Heading eyebrow="YOUR MONEY" title="Finance" description="Your balance, assets, activity, and financial trends in one place."><AddButtons openAdd={openAdd}/></Heading>{data.error && <div className="error-banner">{data.error}</div>}
    <section className="finance-total-row"><div className="panel finance-total"><span>Current balance including assets</span><strong>{data.loading ? '—' : money((data.summary?.balance || 0) + data.asset * 100, false, language)}</strong><small>Cash balance plus {money(data.asset * 100, false, language)} in gold assets</small></div><button className="panel finance-shortcut" onClick={() => navigate('/assets')}><Coins size={19}/><strong>Manage assets</strong><span>Gold holdings and valuation</span><ArrowRight size={15}/></button><button className="panel finance-shortcut" onClick={() => navigate('/finance/goals')}><Target size={19}/><strong>Finance goals</strong><span>Track your saving targets</span><ArrowRight size={15}/></button></section>
    <section className="finance-metrics">{[['Income', data.summary?.income], ['Expenses', data.summary?.expenses], ['Net savings', data.summary?.netSavings]].map(([label, value]) => <article className="panel finance-metric" key={label}><span>{label}</span><strong>{data.loading ? '—' : money(value || 0, false, language)}</strong></article>)}</section>
    <section className="finance-chart-grid"><div className="panel finance-activity"><div className="panel-head"><div><h2>Income and expenses</h2><p>Daily cash flow this month</p></div></div>{data.loading ? <ChartLoading/> : data.analytics?.incomeExpenseOverTime?.length ? <div className="bar-chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={data.analytics.incomeExpenseOverTime} margin={{ top: 5, right: 5, left: -18, bottom: 0 }} barGap={5}><CartesianGrid vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="_id" tickFormatter={(value) => shortDate(value, language)} axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip content={<MoneyTooltip language={language}/>}/><Bar dataKey="income" fill="#84b8aa" radius={[4,4,0,0]}/><Bar dataKey="expenses" fill="#eeaaa7" radius={[4,4,0,0]}/></BarChart></ResponsiveContainer></div> : <div className="empty-module">Your cash flow chart will appear here.</div>}</div><div className="panel finance-activity"><div className="panel-head"><div><h2>Spending trend</h2><p>Expense movement this month</p></div></div>{data.loading ? <ChartLoading/> : data.analytics?.spendingOverTime?.length ? <div className="line-chart"><ResponsiveContainer width="100%" height="100%"><LineChart data={data.analytics.spendingOverTime} margin={{ top: 10, right: 8, left: -18, bottom: 0 }}><CartesianGrid vertical={false} stroke="var(--chart-grid)"/><XAxis dataKey="_id" tickFormatter={(value) => shortDate(value, language)} axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip content={<MoneyTooltip language={language}/>}/><Line type="monotone" dataKey="expenses" stroke="#608cec" strokeWidth={2.5} dot={false}/></LineChart></ResponsiveContainer></div> : <div className="empty-module">Your spending trend will appear here.</div>}</div></section>
    <section className="panel finance-activity"><div className="panel-head"><div><h2>Transactions</h2><p>Recent activity and spending categories</p></div><button className="text-link" onClick={() => navigate('/transactions')}>All transactions<ArrowRight size={14}/></button></div>{data.loading ? <ChartLoading/> : data.recent.length ? <div className="recent-list">{data.recent.map((transaction) => <TransactionRow key={transaction._id} transaction={transaction} onClick={() => edit(transaction)} language={language}/>)}</div> : <div className="empty-module">No transactions yet. Add your first income or expense.</div>}</section>
    <section className="panel finance-activity"><div className="panel-head"><div><h2>Spending categories</h2><p>Where your money goes</p></div><span>{data.analytics?.highestSpendingCategoryId ? categoryName(data.analytics.highestSpendingCategoryId) : '—'}</span></div>{items.length ? <div className="finance-category-layout"><div className="finance-donut"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={items} dataKey="value" nameKey="categoryId" innerRadius={55} outerRadius={79} paddingAngle={3} stroke="none">{items.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]}/>)}</Pie><Tooltip content={<MoneyTooltip language={language}/>}/></PieChart></ResponsiveContainer></div><div className="finance-category-list">{items.slice(0, 8).map((row, index) => <div key={row.categoryId || index}><span><i style={{ background: COLORS[index % COLORS.length] }}/>{categoryName(row.categoryId)}</span><strong>{money(row.value, false, language)}</strong></div>)}</div></div> : <div className="empty-module">Category analytics will appear after you record expenses.</div>}</section>
  </div>;
}

function GoldCoinIllustration() {
  return <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="gold-coin-side" x1="10" y1="20" x2="37" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#f8cb52"/>
        <stop offset=".48" stopColor="#dc9c1d"/>
        <stop offset="1" stopColor="#a8650b"/>
      </linearGradient>
      <linearGradient id="gold-coin-face" x1="12" y1="10" x2="34" y2="27" gradientUnits="userSpaceOnUse">
        <stop stopColor="#fff0a1"/>
        <stop offset=".42" stopColor="#f4c43f"/>
        <stop offset="1" stopColor="#df9c16"/>
      </linearGradient>
    </defs>
    <ellipse cx="24" cy="39" rx="14" ry="3" fill="#80520a" opacity=".18"/>
    <path d="M9 18v12c0 4.9 6.7 8.9 15 8.9s15-4 15-8.9V18" fill="url(#gold-coin-side)" stroke="#b8760b" strokeWidth="1"/>
    <path d="M9 24c0 4.9 6.7 8.9 15 8.9s15-4 15-8.9" fill="none" stroke="#ffe17a" strokeWidth="1.2" opacity=".85"/>
    <ellipse cx="24" cy="18" rx="15" ry="8.5" fill="url(#gold-coin-face)" stroke="#bf800c" strokeWidth="1.2"/>
    <ellipse cx="24" cy="18" rx="11.5" ry="6.1" fill="none" stroke="#fff3b2" strokeWidth="1.1"/>
    <path d="M24 13.1v9.8m3-7.8c-.6-.8-1.7-1.2-3-1.2-1.8 0-3.2.9-3.2 2.1 0 3.1 6.4 1.2 6.4 4.2 0 1.2-1.4 2.1-3.2 2.1-1.3 0-2.4-.4-3-1.2" fill="none" stroke="#a96808" strokeWidth="1.45" strokeLinecap="round"/>
    <path d="M13 15.2c1.6-2 4.5-3.5 7.6-4" fill="none" stroke="#fff9d9" strokeWidth="1.2" strokeLinecap="round" opacity=".8"/>
  </svg>;
}

function GoldFinanceSnapshot({ language, onOpen }) {
  const isArabic = language === 'ar';
  const text = (english, arabic) => isArabic ? arabic : english;
  const [portfolio, setPortfolio] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    request('/assets/gold/performance?period=7days').then((result) => {
      if (active) setPortfolio(result);
    }).catch((loadError) => {
      if (active) setError(loadError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);
  const change = portfolio?.changeEgp;
  const percent = portfolio?.changePercent;
  return <section className="panel finance-gold-snapshot">
    <div className="finance-gold-icon"><GoldCoinIllustration/></div>
    <div className="finance-gold-copy"><strong>{text('Gold portfolio', 'محفظة الذهب')}</strong><span>{text('Asset value and today’s movement', 'قيمة الأصول وحركة اليوم')}</span></div>
    <div className="finance-gold-values">
      {loading ? <strong>—</strong> : error ? <span className="finance-gold-error">{error}</span> : portfolio?.assetsCount ? <>
        <strong>{money((portfolio.currentValueEgp || 0) * 100, false, language)}</strong>
        <span className={change == null ? '' : change >= 0 ? 'positive' : 'negative'}>{change == null ? text('Daily change unavailable', 'تغير اليوم غير متاح') : `${change >= 0 ? '+' : ''}${money(change * 100, false, language)}${percent == null ? '' : ` · ${percent >= 0 ? '+' : '-'}${formatNumber(Number(Math.abs(percent).toFixed(1)), language)}%`}`}</span>
      </> : <span>{text('Add a holding to track its value.', 'أضف حيازة لمتابعة قيمتها.')}</span>}
    </div>
    <a className="finance-gold-source" href="https://gramaty.app/prices" target="_blank" rel="noreferrer">{text('Source: Gramaty (gramaty.app)', 'المصدر: جراماتي (gramaty.app)')}</a>
    <button className="button button-outline finance-gold-open" onClick={onOpen}>{text('View assets', 'عرض الأصول')} <ArrowRight size={13}/></button>
  </section>;
}
function TodayOverviewCard({ date, habits, entries, tasks, note, loading, savingNote, noteEditing, noteDraft, language, onOpenHabits, onOpenHabit, onOpenPlanner, onToggleHabit, onToggleTask, onEditNote, onCancelNote, onChangeNote, onSaveNote }) {
  const isArabic = language === 'ar';
  const text = (english, arabic) => isArabic ? arabic : english;
  const entryByHabit = new Map(entries.map((entry) => [entry.habitId, entry]));
  const completedHabits = habits.filter((habit) => {
    const entry = entryByHabit.get(habit._id);
    return habit.measurable ? (entry?.minutes || 0) >= (habit.targetMinutes || 60) : entry?.status === 'completed';
  }).length;
  const completedTasks = tasks.filter((task) => task.done).length;
  const hasNote = Boolean(note && ((note.title || '').trim() || (note.content || '').trim()));
  return <section className="panel overview-snapshot-card">
    <div className="overview-card-heading"><div><h2>{text('Today', 'اليوم')}</h2><p>{text('Habits, tasks, and your daily note', 'عاداتك ومهامك وملاحظتك اليومية')}</p></div><span className="overview-date">{new Intl.DateTimeFormat(isArabic ? 'ar-EG' : 'en-EG', { month: 'short', day: 'numeric' }).format(new Date(`${date}T12:00:00`))}</span></div>
    <div className="overview-subsection">
      <div className="overview-subheading"><strong>{text('Habits', 'العادات')}</strong><span>{loading ? '—' : `${formatNumber(completedHabits, language)} / ${formatNumber(habits.length, language)}`}</span></div>
      {loading ? <p className="overview-empty">{text('Loading habits…', 'جارٍ تحميل العادات…')}</p> : habits.length ? <div className="overview-checklist">{habits.slice(0, 4).map((habit) => {
        const entry = entryByHabit.get(habit._id);
        const completed = habit.measurable ? (entry?.minutes || 0) >= (habit.targetMinutes || 60) : entry?.status === 'completed';
        const status = habit.measurable
          ? `${formatNumber(entry?.minutes || 0, language)} / ${formatNumber(habit.targetMinutes || 60, language)} ${text('min', 'دقيقة')}`
          : entry?.status === 'partial' ? text('Partially done', 'تم جزئياً')
            : entry?.status === 'skipped' ? text('Skipped', 'تم التخطي')
              : completed ? text('Done', 'تم') : text('Not done yet', 'لم يتم بعد');
        return <div className="overview-checklist-row" key={habit._id}>
          <button className={`overview-check ${completed ? 'is-checked' : ''}`} aria-label={completed ? text('Mark incomplete', 'تحديد كغير مكتمل') : text('Mark done', 'تحديد كمكتمل')} onClick={() => onToggleHabit(habit)}>{completed && <Check size={14}/>}</button>
          <button className="overview-item-copy" onClick={() => onOpenHabit(habit)}><strong>{habit.name}</strong><span>{status}</span></button>
        </div>;
      })}</div> : <p className="overview-empty">{text('No habits yet.', 'لا توجد عادات بعد.')}</p>}
      {habits.length > 4 && <span className="overview-more">{text(`and ${formatNumber(habits.length - 4, language)} more`, `و ${formatNumber(habits.length - 4, language)} أخرى`)}</span>}
      <button className="overview-link" onClick={onOpenHabits}>{text('View habits', 'عرض العادات')} <ArrowRight size={13}/></button>
    </div>
    <div className="overview-subsection">
      <div className="overview-subheading"><strong>{text("Today's tasks", 'مهام اليوم')}</strong><span>{loading ? '—' : `${formatNumber(completedTasks, language)} / ${formatNumber(tasks.length, language)}`}</span></div>
      {loading ? <p className="overview-empty">{text('Loading tasks…', 'جارٍ تحميل المهام…')}</p> : tasks.length ? <div className="overview-checklist">{tasks.slice(0, 3).map((task) => <div className="overview-checklist-row" key={task.id}><button className={`overview-check ${task.done ? 'is-checked' : ''}`} aria-label={task.done ? text('Mark task incomplete', 'إعادة فتح المهمة') : text('Complete task', 'إكمال المهمة')} onClick={() => onToggleTask(task.id)}>{task.done && <Check size={14}/>}</button><span className={`overview-task-copy ${task.done ? 'is-done' : ''}`}>{task.text}</span></div>)}</div> : <p className="overview-empty">{text('Nothing planned for today.', 'لا توجد مهام مخططة لليوم.')}</p>}
      {tasks.length > 3 && <span className="overview-more">{text(`and ${formatNumber(tasks.length - 3, language)} more`, `و ${formatNumber(tasks.length - 3, language)} أخرى`)}</span>}
      <button className="overview-link" onClick={onOpenPlanner}>{text('Open weekly plan', 'فتح الخطة الأسبوعية')} <ArrowRight size={13}/></button>
    </div>
    <div className="overview-subsection overview-note-section">
      <div className="overview-subheading"><strong>{text("Today's note", 'ملاحظة اليوم')}</strong><span className={`overview-note-status ${hasNote ? 'is-written' : ''}`}>{hasNote ? text('Written', 'تمت كتابتها') : text('Not written', 'لم تُكتب')}</span></div>
      {noteEditing ? <form className="overview-note-form" onSubmit={onSaveNote}><input className="form-input" aria-label={text('Note title', 'عنوان الملاحظة')} placeholder={text('Title', 'العنوان')} value={noteDraft.title} onChange={(event) => onChangeNote((current) => ({ ...current, title: event.target.value }))}/><textarea className="form-input" aria-label={text('Note content', 'محتوى الملاحظة')} placeholder={text('What would you like to remember?', 'ما الذي تود تذكره؟')} value={noteDraft.content} onChange={(event) => onChangeNote((current) => ({ ...current, content: event.target.value }))}/><div className="overview-note-actions"><button className="button button-outline" type="button" onClick={onCancelNote}>{text('Cancel', 'إلغاء')}</button><button className="button button-primary" disabled={savingNote}>{savingNote ? text('Saving…', 'جارٍ الحفظ…') : text('Save note', 'حفظ الملاحظة')}</button></div></form> : <><p className="overview-note-preview">{hasNote ? (note.title || note.content) : text('Take a moment to capture today.', 'خصص لحظة لتدوين ما يهمك اليوم.')}</p><button className="overview-link" onClick={onEditNote}>{hasNote ? text('Edit note', 'تعديل الملاحظة') : text("Write today's note", 'اكتب ملاحظة اليوم')} <Pencil size={13}/></button></>}
    </div>
  </section>;
}
function OverviewPlanCard({ title, plan, period, loading, language, onOpen, onToggleTask }) {
  const isArabic = language === 'ar';
  const text = (english, arabic) => isArabic ? arabic : english;
  const tasks = plan?.tasks || [];
  const doneCount = tasks.filter((task) => task.done).length;
  const focus = plan?.focus || plan?.title || '';
  return <section className="panel overview-plan-card">
    <div className="overview-card-heading"><div><h2>{title}</h2><p>{text(period === 'month' ? 'Monthly focus' : 'Quarterly focus', period === 'month' ? 'تركيز الشهر' : 'تركيز الربع')}</p></div><button className="overview-open-plan" onClick={onOpen} aria-label={text(`Open ${period} plan`, `فتح خطة ${period === 'month' ? 'الشهر' : 'الربع'}`)}><ArrowUpRight size={16}/></button></div>
    {loading ? <p className="overview-empty">{text('Loading plan…', 'جارٍ تحميل الخطة…')}</p> : <>
      <p className="overview-plan-focus">{focus || text('Set a focus to keep your goal in sight.', 'حدد هدفاً ليبقى أمامك.')}</p>
      <div className="overview-subheading overview-plan-progress"><strong>{text('Tasks', 'المهام')}</strong><span>{formatNumber(doneCount, language)} / {formatNumber(tasks.length, language)}</span></div>
      {tasks.length ? <div className="overview-checklist overview-plan-tasks">{tasks.slice(0, 4).map((task) => <div className="overview-checklist-row" key={task.id}><button className={`overview-check ${task.done ? 'is-checked' : ''}`} aria-label={task.done ? text('Mark task incomplete', 'إعادة فتح المهمة') : text('Complete task', 'إكمال المهمة')} onClick={() => onToggleTask(period, task.id)}>{task.done && <Check size={14}/>}</button><span className={`overview-task-copy ${task.done ? 'is-done' : ''}`}>{task.text}</span></div>)}</div> : <p className="overview-empty">{text('Add a few steps to make this goal actionable.', 'أضف بعض الخطوات لتحويل الهدف إلى خطة عملية.')}</p>}
      {tasks.length > 4 && <span className="overview-more">{text(`and ${formatNumber(tasks.length - 4, language)} more`, `و ${formatNumber(tasks.length - 4, language)} أخرى`)}</span>}
    </>}
    <button className="overview-link" onClick={onOpen}>{text('Open plan', 'فتح الخطة')} <ArrowRight size={13}/></button>
  </section>;
}
function StatCard({ label, value, icon: Icon, tone, note, loading, language }) { return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}><Icon size={17}/></span></div>{loading ? <div className="skeleton stat-skeleton"/> : <div className="stat-value">{money(value, false, language)}</div>}<div className={`stat-note ${tone}`}>{note}</div></div>; }
function ChartLoading() { return <div className="chart-loading"><div className="skeleton"/><div className="skeleton"/><div className="skeleton"/></div>; }
function EmptyChart({ text }) { return <div className="empty-chart"><div><Activity size={20}/></div>{text}</div>; }
function MoneyTooltip({ active, payload, label, language }) { if (!active || !payload?.length) return null; return <div className="chart-tooltip"><strong>{label}</strong>{payload.map((p) => <div key={p.dataKey}><i style={{ background: p.color }}/>{p.name || p.dataKey}: <b>{money(p.value, false, language)}</b></div>)}</div>; }
function TransactionRow({ transaction: t, onClick, actions, language }) { const income = t.type === 'income'; const detail = income ? (t.source || 'Income') : (t.categoryId?.name || 'Expense'); return <div className="transaction-row"><div className={`transaction-icon ${income ? 'income-icon' : 'expense-icon'}`}>{income ? <ArrowDownLeft size={16}/> : <ArrowUpRight size={16}/>}</div><button className="transaction-main" onClick={onClick}><strong>{t.title}</strong><span>{detail} <i>·</i> {shortDate(t.date, language)}</span></button><b className={`transaction-amount ${income ? 'positive' : 'negative'}`}>{income ? '+' : '-'}{money(t.amount, false, language)}</b>{actions}</div>; }

function presetRange(preset) {
  const now = new Date(); const day = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (preset === 'today') return { startDate: today(), endDate: today() };
  if (preset === '7days' || preset === '30days') { const n = preset === '7days' ? 6 : 29; return { startDate: isoDay(new Date(day.getTime() - n * 86400000)), endDate: today() }; }
  if (preset === 'month') return monthRange();
  if (preset === 'lastMonth') return { startDate: isoDay(new Date(now.getFullYear(), now.getMonth() - 1, 1)), endDate: isoDay(new Date(now.getFullYear(), now.getMonth(), 0)) };
  if (preset === 'year') return { startDate: `${now.getFullYear()}-01-01`, endDate: today() };
  return { startDate: '', endDate: '' };
}
function Transactions({ categories, refreshKey, openAdd, edit, onSaved, language }) {
  const [preset, setPreset] = useState('7days');
  const [range, setRange] = useState(() => presetRange('7days'));
  const [search, setSearch] = useState(''); const [inputSearch, setInputSearch] = useState(''); const [type, setType] = useState(''); const [categoryId, setCategoryId] = useState(''); const [sort, setSort] = useState('newest'); const [page, setPage] = useState(1);
  const [rows, setRows] = useState([]); const [summary, setSummary] = useState({ income: 0, expenses: 0 }); const [total, setTotal] = useState(0); const [pages, setPages] = useState(1); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  useEffect(() => { const timer = window.setTimeout(() => setSearch(inputSearch.trim()), 280); return () => window.clearTimeout(timer); }, [inputSearch]);
  useEffect(() => { setPage(1); }, [search, type, categoryId, sort, range]);
  useEffect(() => { let alive = true; setLoading(true); setError(''); const qs = query({ ...(search ? {} : range), search, type, categoryId, sort, page, limit: 12 });
    Promise.all([request(`/transactions?${qs}`), request(`/finance/summary?${query(range)}`)]).then(([list, totals]) => { if (alive) { setRows(list.items); setTotal(list.total); setPages(list.pages); setSummary(totals); } }).catch((e) => alive && setError(e.message)).finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [range, search, type, categoryId, sort, page, refreshKey]);
  const setPresetRange = (next) => { setPreset(next); if (next !== 'custom') setRange(presetRange(next)); };
  const remove = async (transaction) => { if (!window.confirm(`Delete “${transaction.title}”? This cannot be undone.`)) return; try { await request(`/transactions/${transaction._id}`, { method: 'DELETE' }); onSaved(); } catch (e) { setError(e.message); } };
  return <div className="content-wrap">
    <Heading eyebrow="YOUR FINANCES" title="Transactions" description="A clear view of everything coming in and going out."><AddButtons openAdd={openAdd}/></Heading>
    <div className="history-summary"><div><span className="history-mark income-mark"><ArrowDownLeft size={16}/></span><span><small>Income for period</small><strong className="positive">{money(summary.income, false, language)}</strong></span></div><div><span className="history-mark expense-mark"><ArrowUpRight size={16}/></span><span><small>Expenses for period</small><strong className="negative">{money(summary.expenses, false, language)}</strong></span></div><span className="history-period-label">{range.startDate ? `${shortDate(range.startDate, language)} — ${shortDate(range.endDate, language)}` : 'All dates'}</span></div>
    <div className="history-panel panel"><div className="history-toolbar"><div className="range-tabs">{[['today','Today'],['7days','7 days'],['30days','30 days'],['month','This month'],['lastMonth','Last month'],['year','This year'],['custom','Custom']].map(([key, label]) => <button key={key} className={preset === key ? 'selected' : ''} onClick={() => setPresetRange(key)}>{label}</button>)}</div><div className="custom-range">{preset === 'custom' && <><input type="date" value={range.startDate} onChange={(e) => setRange((r) => ({ ...r, startDate: e.target.value }))}/><span>to</span><input type="date" value={range.endDate} onChange={(e) => setRange((r) => ({ ...r, endDate: e.target.value }))}/></>}</div></div>
      <div className="filter-row"><label className="search-field"><Search size={16}/><input aria-label="Search all transactions" placeholder="Search title, details, or source…" value={inputSearch} onChange={(e) => setInputSearch(e.target.value)}/>{inputSearch && <button type="button" className="search-clear" onClick={() => setInputSearch('')} aria-label="Clear search"><X size={14}/></button>}<kbd>Ctrl K</kbd></label><label className="filter-select"><Filter size={14}/><select value={type} onChange={(e) => setType(e.target.value)}><option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option></select><ChevronDown size={13}/></label><label className="filter-select"><select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}><option value="">All categories</option>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select><ChevronDown size={13}/></label><label className="filter-select sort-select"><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select><ChevronDown size={13}/></label></div>
      {error && <div className="error-banner inner-error">{error}</div>}
      <div className="table-wrap"><table className="transactions-table"><thead><tr><th>TRANSACTION</th><th>TYPE</th><th>DATE</th><th>CATEGORY / SOURCE</th><th className="align-right">AMOUNT</th><th/></tr></thead><tbody>{loading ? <tr><td colSpan="6" className="table-empty">Loading transactions…</td></tr> : rows.length ? rows.map((t) => <tr key={t._id}><td><div className="table-title"><span className={`transaction-icon small ${t.type === 'income' ? 'income-icon' : 'expense-icon'}`}>{t.type === 'income' ? <ArrowDownLeft size={14}/> : <ArrowUpRight size={14}/>}</span><div><strong>{t.title}</strong>{t.description && <small>{t.description}</small>}</div></div></td><td><span className={`type-pill ${t.type}`}>{t.type === 'income' ? 'Income' : 'Expense'}</span></td><td className="table-date">{shortDate(t.date, language)}, {formatNumber(new Date(t.date).getFullYear(), language)}</td><td className="table-category">{t.type === 'income' ? (t.source || '—') : (t.categoryId?.name || '—')}</td><td className={`table-amount align-right ${t.type === 'income' ? 'positive' : 'negative'}`}>{t.type === 'income' ? '+' : '-'}{money(t.amount, false, language)}</td><td><div className="row-actions"><button title="Edit transaction" onClick={() => edit(t)}><FileText size={15}/></button><button title="Delete transaction" onClick={() => remove(t)}><Trash2 size={15}/></button></div></td></tr>) : <tr><td colSpan="6" className="table-empty"><div className="empty-art"><Wallet size={20}/></div><strong>No transactions found</strong><span>Try another date range or add a transaction.</span></td></tr>}</tbody></table></div>
      <div className="table-footer"><span>{rows.length ? `Showing ${formatNumber((page - 1) * 12 + 1, language)}–${formatNumber((page - 1) * 12 + rows.length, language)} of ${formatNumber(total, language)} transactions` : 'No transactions'}</span><div className="pagination"><button disabled={page <= 1} onClick={() => setPage((p) => p - 1)}><ChevronLeft size={15}/></button><span>Page {formatNumber(page, language)} of {formatNumber(pages, language)}</span><button disabled={page >= pages} onClick={() => setPage((p) => p + 1)}><ChevronRight size={15}/></button></div></div>
    </div>
  </div>;
}

function Categories({ categories, onChanged }) {
  const [name, setName] = useState(''); const [editing, setEditing] = useState(null); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const save = async (e) => { e.preventDefault(); if (!name.trim()) return; setBusy(true); setError(''); try { await request(editing ? `/categories/${editing._id}` : '/categories', json(editing ? 'PUT' : 'POST', { name: name.trim() })); setName(''); setEditing(null); onChanged(); } catch (err) { setError(err.message); } finally { setBusy(false); } };
  const remove = async (category) => { if (!window.confirm(`Delete category “${category.name}”?`)) return; setError(''); try { await request(`/categories/${category._id}`, { method: 'DELETE' }); onChanged(); } catch (err) { setError(err.message); } };
  return <div className="content-wrap"><Heading eyebrow="MAKE IT YOURS" title="Categories" description="Create categories that fit the way you spend."><button className="button button-primary" onClick={() => document.querySelector('#category-name')?.focus()}><Plus size={15}/>Add category</button></Heading>
    <div className="categories-layout"><div className="panel category-form-panel"><div className="panel-head"><div><h2>{editing ? 'Rename category' : 'Create a category'}</h2><p>Categories help you understand your spending.</p></div><span className="form-spark"><Settings2 size={17}/></span></div>{error && <div className="error-banner inner-error">{error}</div>}<form onSubmit={save}><label className="field-label" htmlFor="category-name">Category name</label><input id="category-name" className="form-input" placeholder="e.g. Education" maxLength="60" value={name} onChange={(e) => setName(e.target.value)} required/><button className="button button-primary full-button" disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Create category'}</button>{editing && <button type="button" className="cancel-edit" onClick={() => { setEditing(null); setName(''); }}>Cancel</button>}</form></div>
      <div className="panel category-list-panel"><div className="panel-head"><div><h2>Your categories</h2><p>{categories.length} {categories.length === 1 ? 'category' : 'categories'} · used for expenses</p></div><span className="count-badge">{categories.length}</span></div>{categories.length ? <div className="managed-category-list">{categories.map((c, i) => <div className="managed-category" key={c._id}><span className="category-dot" style={{ background: COLORS[i % COLORS.length] }}/><strong>{c.name}</strong><div className="managed-actions"><button title="Rename" onClick={() => { setEditing(c); setName(c.name); document.querySelector('#category-name')?.focus(); }}><FileText size={15}/></button><button title="Delete" onClick={() => remove(c)}><Trash2 size={15}/></button></div></div>)}</div> : <div className="empty-chart">Create your first category to get started.</div>}<div className="category-tip"><span>Tip</span> A category that has transactions assigned to it can’t be deleted until those expenses are removed.</div></div></div>
  </div>;
}

function TransactionModal({ type, transaction, categories, onClose, onSaved, onCategoryAdded }) {
  const editing = Boolean(transaction); const [amount, setAmount] = useState(transaction ? (transaction.amount / 100).toFixed(2) : ''); const [title, setTitle] = useState(transaction?.title || ''); const [categoryId, setCategoryId] = useState(transaction?.categoryId?._id || transaction?.categoryId || ''); const [source, setSource] = useState(transaction?.source || ''); const [date, setDate] = useState(transaction ? isoDay(transaction.date) : today()); const [description, setDescription] = useState(transaction?.description || ''); const [error, setError] = useState(''); const [saving, setSaving] = useState(false);
  const [newCategory, setNewCategory] = useState(''); const [showCategoryForm, setShowCategoryForm] = useState(false);
  useEffect(() => { const onKey = (e) => e.key === 'Escape' && onClose(); window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey); }, [onClose]);
  const save = async (e) => { e.preventDefault(); setError(''); const parsed = Number(amount); if (!Number.isFinite(parsed) || parsed <= 0) { setError('Enter an amount greater than zero.'); return; } if (type === 'expense' && !categoryId) { setError('Choose a category for this expense.'); return; } if (type === 'income' && !source.trim()) { setError('Enter an income source.'); return; } setSaving(true); try { const payload = { type, amount: parsed, title: type === 'income' ? (title.trim() || source.trim()) : title, categoryId: type === 'expense' ? categoryId : undefined, source: type === 'income' ? source : undefined, date, description }; await request(editing ? `/transactions/${transaction._id}` : '/transactions', json(editing ? 'PUT' : 'POST', payload)); onSaved(); } catch (err) { setError(err.message); } finally { setSaving(false); } };
  return <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}><section className="transaction-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-head"><div><div className={`modal-icon ${type}`}><span>{type === 'income' ? <ArrowDownLeft size={18}/> : <ArrowUpRight size={18}/>}</span></div><h2 id="modal-title">{editing ? 'Edit' : 'Add'} {type}</h2><p>{type === 'income' ? 'Record money received.' : 'Record a purchase or payment.'}</p></div><button className="icon-btn" onClick={onClose}><X size={18}/></button></div>{error && <div className="error-banner inner-error">{error}</div>}
    <form onSubmit={save} className="transaction-form"><label className="field-label">Amount <span>(EGP)</span><div className="amount-input"><span>EGP</span><input type="number" min="0.01" step="0.01" placeholder="0.00" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus required/></div></label><label className="field-label">{type === 'income' ? <>Income title <span>(optional)</span></> : 'Expense title'}<input className="form-input" placeholder={type === 'income' ? 'e.g. Monthly allowance' : 'e.g. Groceries'} maxLength="120" value={title} onChange={(e) => setTitle(e.target.value)} required={type === 'expense'}/></label>
      {type === 'income' ? <label className="field-label">Income source<input className="form-input" placeholder="e.g. Work, Dad, Freelancing" maxLength="120" value={source} onChange={(e) => setSource(e.target.value)} required/></label> : <div className="field-label">Category<div className="select-field"><select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required><option value="">Select a category</option>{categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}</select><ChevronDown size={15}/></div><button type="button" className="manage-categories-link" onClick={() => setShowCategoryForm((v) => !v)}><Plus size={13}/>{showCategoryForm ? 'Close category setup' : 'Add a category'}</button>{showCategoryForm && <div className="inline-category-create"><input className="form-input" placeholder="Category name" maxLength="60" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}/><button type="button" className="button button-outline" onClick={async () => { if (!newCategory.trim()) return; try { const category = await request('/categories', json('POST', { name: newCategory.trim() })); onCategoryAdded(category); setCategoryId(category._id); setNewCategory(''); setShowCategoryForm(false); } catch (e) { setError(e.message); } }}>Save</button></div>}</div>}
      <label className="field-label">Date<input className="form-input date-input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required/></label><label className="field-label">Description <span>(optional)</span><textarea className="form-input description-input" placeholder="Add a note…" maxLength="1000" rows="2" value={description} onChange={(e) => setDescription(e.target.value)}/></label>
      <div className="modal-actions"><button type="button" className="button button-outline" onClick={onClose}>Cancel</button><button disabled={saving || (type === 'expense' && categories.length === 0)} className={`button ${type === 'income' ? 'income-submit' : 'button-primary'}`}>{saving ? 'Saving…' : <>{editing ? 'Save changes' : `Add ${type}`} <ArrowRight size={15}/></>}</button></div>
    </form></section></div>;
}

export default App;
