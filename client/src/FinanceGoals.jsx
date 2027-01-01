import { useEffect, useState } from 'react';
import { ArrowRight, Pencil, Plus, Target, Trash2, X } from 'lucide-react';
import { json, request } from './services/api.js';
import { formatNumber, money } from './utils/finance.js';

const emptyForm = { title: '', targetAmount: '', savedAmount: '0', targetDate: '' };

export default function FinanceGoals({ language = 'en' }) {
  const isArabic = language === 'ar';
  const text = (english, arabic) => isArabic ? arabic : english;
  const [goals, setGoals] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(null);
  const [contributions, setContributions] = useState({});
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    request('/finance/goals').then((items) => {
      if (active) setGoals(items);
    }).catch((loadError) => {
      if (active) setError(loadError.message);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditing(null);
  };
  const saveGoal = async (event) => {
    event.preventDefault();
    setBusy(true); setError(''); setMessage('');
    const payload = {
      title: form.title.trim(),
      targetAmount: Number(form.targetAmount),
      savedAmount: Number(form.savedAmount || 0),
      targetDate: form.targetDate
    };
    try {
      const saved = await request(editing ? `/finance/goals/${editing._id}` : '/finance/goals', json(editing ? 'PUT' : 'POST', payload));
      setGoals((current) => editing
        ? current.map((goal) => goal._id === saved._id ? saved : goal)
        : [saved, ...current]);
      resetForm();
      setMessage(text('Your financial goal was saved.', 'تم حفظ هدفك المالي.'));
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };
  const editGoal = (goal) => {
    setEditing(goal);
    setForm({
      title: goal.title,
      targetAmount: (goal.targetAmount / 100).toFixed(2),
      savedAmount: (goal.savedAmount / 100).toFixed(2),
      targetDate: goal.targetDate || ''
    });
    setError(''); setMessage('');
  };
  const addContribution = async (event, goal) => {
    event.preventDefault();
    const amount = Number(contributions[goal._id]);
    if (!Number.isFinite(amount) || amount <= 0) {
      setError(text('Enter an amount greater than zero.', 'أدخل مبلغاً أكبر من صفر.'));
      return;
    }
    setBusy(true); setError(''); setMessage('');
    try {
      const updated = await request(`/finance/goals/${goal._id}/contributions`, json('POST', { amount }));
      setGoals((current) => current.map((item) => item._id === updated._id ? updated : item));
      setContributions((current) => ({ ...current, [goal._id]: '' }));
      setMessage(text('Savings added to your goal.', 'تمت إضافة المبلغ إلى هدفك.'));
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setBusy(false);
    }
  };
  const deleteGoal = async (goal) => {
    if (!window.confirm(text(`Delete the “${goal.title}” goal?`, `هل تريد حذف هدف «${goal.title}»؟`))) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await request(`/finance/goals/${goal._id}`, { method: 'DELETE' });
      setGoals((current) => current.filter((item) => item._id !== goal._id));
      if (editing?._id === goal._id) resetForm();
      setMessage(text('Financial goal deleted.', 'تم حذف الهدف المالي.'));
    } catch (deleteError) {
      setError(deleteError.message);
    } finally {
      setBusy(false);
    }
  };

  return <div className="content-wrap finance-goals-page">
    <div className="page-heading"><div><div className="eyebrow">{text('YOUR FINANCES', 'أموالك')}</div><h1>{text('Financial goals', 'الأهداف المالية')}</h1><p>{text('Give the things you want a savings plan of their own.', 'ضع خطة ادخار مستقلة للأشياء التي تريدها.')}</p></div></div>
    {error && <div className="error-banner">{error}</div>}
    {message && <div className="success-banner">{message}</div>}
    <section className="panel finance-goal-form-panel">
      <div className="finance-goal-form-heading"><span><Target size={17}/></span><div><h2>{editing ? text('Edit your goal', 'تعديل الهدف') : text('Create a savings goal', 'إنشاء هدف ادخار')}</h2><p>{text('For example, save for a new phone or a trip.', 'مثال: الادخار لهاتف جديد أو لرحلة.')}</p></div></div>
      <form className="finance-goal-form" onSubmit={saveGoal}>
        <label className="field-label">{text('What are you saving for?', 'ما الذي تدخر من أجله؟')}<input className="form-input" maxLength="100" placeholder={text('e.g. New phone', 'مثال: هاتف جديد')} required value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}/></label>
        <label className="field-label">{text('Target amount', 'المبلغ المستهدف')} (EGP)<input className="form-input" type="number" min="0.01" step="0.01" required value={form.targetAmount} onChange={(event) => setForm((current) => ({ ...current, targetAmount: event.target.value }))}/></label>
        <label className="field-label">{text('Already saved', 'المبلغ المدخر')} (EGP)<input className="form-input" type="number" min="0" step="0.01" value={form.savedAmount} onChange={(event) => setForm((current) => ({ ...current, savedAmount: event.target.value }))}/></label>
        <label className="field-label">{text('Target date', 'التاريخ المستهدف')} <span>{text('(optional)', '(اختياري)')}</span><input className="form-input" type="date" value={form.targetDate} onChange={(event) => setForm((current) => ({ ...current, targetDate: event.target.value }))}/></label>
        <div className="finance-goal-form-actions"><button className="button button-primary" disabled={busy}><Plus size={15}/>{busy ? text('Saving…', 'جارٍ الحفظ…') : editing ? text('Save changes', 'حفظ التغييرات') : text('Create goal', 'إنشاء الهدف')}</button>{editing && <button type="button" className="button button-outline" onClick={resetForm}><X size={14}/>{text('Cancel', 'إلغاء')}</button>}</div>
      </form>
    </section>
    <section className="finance-goal-list">
      {loading ? <div className="panel finance-goal-empty">{text('Loading your goals…', 'جارٍ تحميل أهدافك…')}</div> : goals.length ? goals.map((goal) => {
        const percent = goal.targetAmount > 0 ? Math.round(goal.savedAmount / goal.targetAmount * 100) : 0;
        const barPercent = Math.min(100, Math.max(0, percent));
        const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
        return <article className="panel finance-goal-card" key={goal._id}>
          <div className="finance-goal-card-head"><span className="finance-goal-card-icon"><Target size={17}/></span><div className="finance-goal-card-title"><h2>{goal.title}</h2>{goal.targetDate && <small>{text('Target date', 'التاريخ المستهدف')}: {new Date(`${goal.targetDate}T12:00:00`).toLocaleDateString(isArabic ? 'ar-EG' : 'en-EG')}</small>}</div><div className="finance-goal-card-actions"><button type="button" className="icon-btn" title={text('Edit goal', 'تعديل الهدف')} onClick={() => editGoal(goal)}><Pencil size={15}/></button><button type="button" className="icon-btn" title={text('Delete goal', 'حذف الهدف')} disabled={busy} onClick={() => deleteGoal(goal)}><Trash2 size={15}/></button></div></div>
          <div className="finance-goal-money"><strong>{money(goal.savedAmount, false, language)}</strong><span>{text('of', 'من')} {money(goal.targetAmount, false, language)}</span></div>
          <div className="finance-goal-progress"><i style={{ width: `${barPercent}%` }}/></div>
          <div className="finance-goal-percent"><strong>{formatNumber(percent, language)}%</strong><span>{remaining ? `${money(remaining, false, language)} ${text('left to save', 'متبقية للادخار')}` : text('Goal reached!', 'تم تحقيق الهدف!')}</span></div>
          <form className="finance-goal-contribution" onSubmit={(event) => addContribution(event, goal)}><label className="sr-only" htmlFor={`contribution-${goal._id}`}>{text('Add savings amount', 'إضافة مبلغ للادخار')}</label><input id={`contribution-${goal._id}`} className="form-input" type="number" min="0.01" step="0.01" placeholder={text('Add savings (EGP)', 'أضف مدخرات (جنيه)')} value={contributions[goal._id] || ''} onChange={(event) => setContributions((current) => ({ ...current, [goal._id]: event.target.value }))}/><button className="button button-outline" disabled={busy}><Plus size={14}/>{text('Add savings', 'إضافة ادخار')}<ArrowRight size={14}/></button></form>
        </article>;
      }) : <div className="panel finance-goal-empty"><span><Target size={20}/></span><strong>{text('No savings goals yet', 'لا توجد أهداف ادخار بعد')}</strong><p>{text('Create your first goal and start tracking the progress.', 'أنشئ هدفك الأول وابدأ بمتابعة تقدمك.')}</p></div>}
    </section>
  </div>;
}
