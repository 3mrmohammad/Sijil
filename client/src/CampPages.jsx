import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, CircleAlert, LockKeyhole, Plus, ShieldCheck, Sparkles, Users } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { json, request } from './services/api.js';

const categoryIcon = (category) => category?.toLowerCase().includes('faith') ? '🌙' : category?.toLowerCase().includes('well') ? '🌱' : category?.toLowerCase().includes('learn') ? '📚' : '✨';
const dateLabel = (date) => new Date(date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });

export default function Camps() {
  const [data, setData] = useState({ camps: [], isAdmin: false });
  const [view, setView] = useState('discover');
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();
  const load = async () => { try { setData(await request('/camps')); setError(''); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, []);
  const camps = view === 'mine' ? data.camps.filter((camp) => camp.joined) : data.camps;
  const join = async (camp) => {
    setBusyId(camp._id); setError('');
    try { await request(`/camps/${camp._id}/join`, { method: 'POST' }); await load(); setView('mine'); setNotice(`You’re in ${camp.title}.`); }
    catch (e) { setError(e.message); } finally { setBusyId(''); }
  };
  const checkIn = async (camp) => {
    setBusyId(camp._id); setError('');
    try { await request(`/camps/${camp._id}/check-in`, { method: 'POST' }); await load(); setNotice('Check-in saved. Thanks for showing up.'); }
    catch (e) { setError(e.message); } finally { setBusyId(''); }
  };
  return <div className="content-wrap camps-page">
    <div className="camps-hero"><div className="camps-hero-copy"><span className="camps-kicker"><span/> GROW TOGETHER</span><h1>Good habits are easier together.</h1><p>Join a challenge, make a little progress each day, and celebrate the wins along the way.</p><button className="button camps-hero-button" onClick={() => document.querySelector('.camps-section')?.scrollIntoView({ behavior: 'smooth' })}>Explore challenges <ArrowRight size={15}/></button></div><div className="camps-hero-art" aria-hidden="true"><span className="camp-sun">✦</span><span className="camp-tent">⌃</span><span className="camp-moon">☾</span></div></div>
    <div className="camps-overview"><div><span className="camps-stat-icon"><Users size={17}/></span><span><strong>{data.camps.filter((camp) => camp.joined).length}</strong><small>Your camps</small></span></div><div><span className="camps-stat-icon warm"><Sparkles size={17}/></span><span><strong>{data.camps.filter((camp) => camp.joined && camp.checkedToday).length}</strong><small>Check-ins today</small></span></div><div className="camps-overview-note"><strong>Progress deserves to be shared.</strong><span>Offer encouragement, celebrate each other, and keep personal details private.</span></div></div>
    <section className="camps-section"><div className="camps-section-head"><div><span className="eyebrow">YOUR COMMUNITY</span><h2>Find your people</h2><p>Choose a goal and join a group moving at your pace.</p></div>{data.isAdmin && <Link className="button button-primary" to="/camps/admin"><ShieldCheck size={15}/> Management</Link>}</div>
      <div className="camps-tabs"><button className={view === 'discover' ? 'active' : ''} onClick={() => setView('discover')}>Discover <span>{data.camps.length}</span></button><button className={view === 'mine' ? 'active' : ''} onClick={() => setView('mine')}>My camps <span>{data.camps.filter((camp) => camp.joined).length}</span></button></div>
      {notice && <div className="camps-notice"><Check size={15}/>{notice}</div>}{error && <div className="error-banner">{error}</div>}
      {camps.length ? <div className="camps-grid">{camps.map((camp) => <article className={`camp-card ${camp.active ? '' : 'camp-inactive'}`} key={camp._id} style={{ '--camp-color': camp.category?.toLowerCase().includes('faith') ? '#b48950' : '#6387d6' }}><div className="camp-card-top"><span className="camp-emoji">{categoryIcon(camp.category)}</span><span className="camp-category">{camp.category}</span>{!camp.active && <span className="camp-category">Paused</span>}</div><h3>{camp.title}</h3><p className="camp-description">{camp.description}</p><div className="camp-meta"><span><CalendarDays size={14}/>{camp.durationDays} days · {camp.cadence}</span><span><Users size={14}/>{camp.memberCount} people</span></div>{camp.joined && <div className="camp-progress"><div className="camp-progress-copy"><span>Your daily check-in</span><strong>{camp.checkedToday ? 'Done today' : 'Ready when you are'}</strong></div><div className="camp-progress-track"><i style={{ width: camp.checkedToday ? '100%' : '18%' }}/></div></div>}<div className="camp-card-actions">{camp.joined ? <><button className={`button ${camp.checkedToday ? 'camp-done' : 'button-primary'}`} disabled={busyId === camp._id || camp.checkedToday} onClick={() => checkIn(camp)}>{camp.checkedToday ? <><Check size={15}/> Checked in today</> : 'Check in today'}</button><Link className="camp-story-link" to={`/camps/${camp._id}`}>See camp stories <ArrowRight size={13}/></Link></> : camp.active ? <button className="button button-outline" disabled={busyId === camp._id} onClick={() => join(camp)}>{busyId === camp._id ? 'Joining…' : <>Join this camp <ArrowRight size={14}/></>}</button> : <span className="camp-host">This challenge is paused</span>}</div></article>)}</div> : <div className="camps-empty"><span>✦</span><strong>{view === 'mine' ? 'You haven’t joined a camp yet.' : 'The next challenge is being planned.'}</strong><p>{view === 'mine' ? 'Choose a goal from Discover and take your first step with a group.' : 'Sijil management will publish new challenges here.'}</p><button className="button button-outline" onClick={() => setView('discover')}>Browse challenges</button></div>}
    </section>
  </div>;
}

export function CampAdmin() {
  const [data, setData] = useState({ camps: [], isAdmin: false });
  const [draft, setDraft] = useState({ title: '', category: 'Learning', description: '', durationDays: '30', cadence: 'Daily' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const load = async () => { try { setData(await request('/camps')); setError(''); } catch (e) { setError(e.message); } };
  useEffect(() => { load(); }, []);
  const create = async (event) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try { await request('/camps', json('POST', { ...draft, durationDays: Number(draft.durationDays) })); setDraft({ title: '', category: 'Learning', description: '', durationDays: '30', cadence: 'Daily' }); setMessage('Challenge published to Camps.'); await load(); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  const toggleActive = async (camp) => {
    setBusy(true); setError('');
    try { await request(`/camps/${camp._id}`, json('PUT', { active: !camp.active })); await load(); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  if (!data.isAdmin && !error) return <div className="content-wrap camp-admin-page"><div className="camps-empty"><span><LockKeyhole size={22}/></span><strong>Management access required</strong><p>This page is only available to Sijil management accounts.</p><Link className="button button-outline" to="/camps">Back to Camps</Link></div></div>;
  if (error && !data.isAdmin) return <div className="content-wrap camp-admin-page"><div className="error-banner">{error}</div><Link className="button button-outline" to="/camps">Back to Camps</Link></div>;
  return <div className="content-wrap camps-page camp-admin-page"><Link className="camp-back-link" to="/camps"><ArrowLeft size={15}/> Back to Camps</Link><div className="camp-admin-intro"><span className="camp-admin-mark"><ShieldCheck size={22}/></span><div><span className="eyebrow">SIJIL MANAGEMENT</span><h1>Challenge dashboard</h1><p>Publish a shared challenge for the community, then pause it when it ends.</p></div></div>{error && <div className="error-banner">{error}</div>}{message && <div className="camps-notice"><Check size={15}/>{message}</div>}
    <div className="camp-admin-layout"><section className="panel camp-admin-form"><div className="camp-admin-panel-title"><div><span className="eyebrow">NEW CHALLENGE</span><h2>Set up a camp</h2><p>Give members one clear goal and a simple rhythm.</p></div><Plus size={19}/></div><form onSubmit={create}><label className="field-label">Challenge name<input className="form-input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} maxLength="70" required placeholder="A month of mosque prayers"/></label><label className="field-label">Goal and details<textarea className="form-input camp-description-input" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} maxLength="500" required placeholder="Describe the goal, check-in, and supportive tone."/></label><div className="camp-form-row"><label className="field-label">Category<select className="form-input" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}><option>Learning</option><option>Faith & reflection</option><option>Wellbeing</option><option>Movement</option><option>Personal growth</option></select></label><label className="field-label">Length<select className="form-input" value={draft.durationDays} onChange={(e) => setDraft({ ...draft, durationDays: e.target.value })}><option value="7">7 days</option><option value="14">14 days</option><option value="21">21 days</option><option value="30">30 days</option><option value="60">60 days</option><option value="90">90 days</option></select></label></div><label className="field-label">Check-in rhythm<select className="form-input" value={draft.cadence} onChange={(e) => setDraft({ ...draft, cadence: e.target.value })}><option>Daily</option><option>Weekdays</option><option>Weekly</option></select></label><div className="camp-privacy-hint"><LockKeyhole size={14}/> Success posts are visible to camp members. Members choose what they share.</div><button className="button button-primary" disabled={busy}><Plus size={15}/>{busy ? 'Publishing…' : 'Publish challenge'}</button></form></section>
      <section className="panel camp-admin-list"><div className="camp-admin-panel-title"><div><span className="eyebrow">CHALLENGES</span><h2>Published camps</h2><p>{data.camps.length} total · {data.camps.filter((camp) => camp.active).length} active</p></div></div>{data.camps.length ? <div className="camp-admin-rows">{data.camps.map((camp) => <article className="camp-admin-row" key={camp._id}><span className="camp-emoji">{categoryIcon(camp.category)}</span><div className="camp-admin-row-copy"><strong>{camp.title}</strong><span>{camp.category} · {camp.memberCount} members · {camp.durationDays} days</span></div><span className={`camp-admin-status ${camp.active ? 'active' : ''}`}>{camp.active ? 'Active' : 'Paused'}</span><button className={`button ${camp.active ? 'button-outline' : 'button-primary'}`} disabled={busy} onClick={() => toggleActive(camp)}>{camp.active ? 'Pause' : 'Resume'}</button></article>)}</div> : <div className="camp-admin-empty">Your published challenges will appear here.</div>}</section></div>
  </div>;
}

export function CampDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [camp, setCamp] = useState(null);
  const [successes, setSuccesses] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = async () => {
    try {
      const data = await request('/camps');
      const found = data.camps.find((item) => item._id === id);
      if (!found) throw new Error('This camp is no longer available.');
      setCamp(found);
      if (found.joined) setSuccesses(await request(`/camps/${id}/successes`));
      setError('');
    } catch (e) { setError(e.message); }
  };
  useEffect(() => { load(); }, [id]);
  const join = async () => { setBusy(true); try { await request(`/camps/${id}/join`, { method: 'POST' }); await load(); } catch (e) { setError(e.message); } finally { setBusy(false); } };
  const postSuccess = async (event) => {
    event.preventDefault(); setBusy(true); setError('');
    try { await request(`/camps/${id}/successes`, json('POST', { message })); setMessage(''); await load(); }
    catch (e) { setError(e.message); } finally { setBusy(false); }
  };
  if (error && !camp) return <div className="content-wrap camp-detail-page"><Link className="camp-back-link" to="/camps"><ArrowLeft size={15}/> Back to Camps</Link><div className="error-banner">{error}</div></div>;
  if (!camp) return <div className="content-wrap camp-detail-page">Loading camp…</div>;
  return <div className="content-wrap camps-page camp-detail-page"><button className="camp-back-link" onClick={() => navigate('/camps')}><ArrowLeft size={15}/> All camps</button><section className="camp-detail-hero"><span className="camp-emoji">{categoryIcon(camp.category)}</span><span className="camp-category">{camp.category}</span><h1>{camp.title}</h1><p>{camp.description}</p><div className="camp-meta"><span><CalendarDays size={14}/>{camp.durationDays} days · {camp.cadence}</span><span><Users size={14}/>{camp.memberCount} members</span></div>{!camp.joined && <button className="button button-primary" disabled={busy} onClick={join}>Join this camp <ArrowRight size={14}/></button>}</section>
    {camp.joined ? <div className="camp-community-layout"><section className="panel camp-success-compose"><div className="camp-success-heading"><span><Sparkles size={17}/></span><div><h2>Share a win</h2><p>Big or small, your progress can encourage someone else.</p></div></div><form onSubmit={postSuccess}><textarea className="form-input" value={message} onChange={(e) => setMessage(e.target.value)} required maxLength="500" placeholder="What went well? Share only what you’re comfortable sharing."/><div><small>{message.length}/500 · visible to camp members</small><button className="button button-primary" disabled={busy || !message.trim()}>{busy ? 'Sharing…' : 'Share success'} <ArrowRight size={14}/></button></div></form></section><section className="camp-success-feed"><div className="camp-feed-heading"><div><span className="eyebrow">MEMBER STORIES</span><h2>Wins from this camp</h2></div><span>{successes.length} shared</span></div>{error && <div className="error-banner">{error}</div>}{successes.length ? successes.map((success) => <article className="camp-success-card" key={success._id}><span className="camp-success-avatar">{success.userId?.name?.slice(0, 1).toUpperCase() || 'S'}</span><div><div className="camp-success-byline"><strong>{success.userId?.name || 'Camp member'}</strong><time>{dateLabel(success.createdAt)}</time></div><p>{success.message}</p></div></article>) : <div className="camp-admin-empty">The first win is waiting to be shared. Your story can start the encouragement.</div>}</section></div> : <div className="camp-join-prompt"><LockKeyhole size={18}/><div><strong>Join to see and share camp wins.</strong><span>Challenge members can encourage each other here.</span></div></div>}
  </div>;
}
