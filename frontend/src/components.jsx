import { useState } from 'react';
import { Link, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, BriefcaseBusiness, Check, ChevronDown, Facebook, HeartHandshake, Instagram, Linkedin, MapPin, Menu, Search, ShieldCheck, Star, X } from 'lucide-react';
import { useAuth } from './context/AuthContext.jsx';
import { confirmAction, showError, showSuccess } from './lib/alerts.js';

export function handleImageError(event, fallbackPhoto) {
  event.currentTarget.onerror = null;
  event.currentTarget.src = fallbackPhoto || 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=85';
}
export const ProtectedRoute = ProtectedGate;

export function Navbar() {
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const logout = async () => {
    const confirmation = await confirmAction('Are you sure you want to logout?', 'You can sign back in whenever you need local help.', 'Log out');
    if (!confirmation.isConfirmed) return;
    try {
      await signOut();
      navigate('/');
      setOpen(false);
      showSuccess('Successfully logged out!', 'See you again soon.');
    } catch (error) {
      navigate('/');
      setOpen(false);
      showError('Logout could not be confirmed', error.message);
    }
  };
  return <header className="site-header"><nav className="nav-wrap container">
    <Link className="brand" to="/"><span className="brand-mark"><Check size={19} strokeWidth={3} /></span>fixnear<span className="brand-dot">.</span></Link>
    <button className="menu-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>{open ? <X /> : <Menu />}</button>
    <div className={`nav-links ${open ? 'nav-open' : ''}`}>
      <NavLink to="/" onClick={() => setOpen(false)}>Home</NavLink>
      <NavLink to="/services" onClick={() => setOpen(false)}>Services</NavLink>
      <NavLink to="/find" onClick={() => setOpen(false)}>Find pros</NavLink>
      <a href="/#how-it-works" onClick={() => setOpen(false)}>How it works</a>
      <a href="/#about" onClick={() => setOpen(false)}>About</a>
    </div>
    <div className="nav-actions">
      {user ? <><Link className="nav-dashboard" to="/dashboard"><span className="nav-avatar">{user.name.slice(0, 1).toUpperCase()}</span><span className="nav-user-name">{user.name}</span><span>Dashboard</span><ChevronDown size={14} /></Link><button className="text-button" onClick={logout}>Log out</button></>
        : <><Link className="nav-login" to="/login">Log in</Link><Link className="button button-small" to="/register">Get started <ArrowRight size={15} /></Link></>}
    </div>
  </nav></header>;
}

export function Footer() {
  return <footer className="footer"><div className="container footer-main">
    <div className="footer-brand"><Link className="brand brand-light" to="/"><span className="brand-mark"><Check size={19} strokeWidth={3} /></span>fixnear<span className="brand-dot">.</span></Link><p>Good help, right nearby.<br />Making home services feel human again.</p></div>
    <div><h4>Explore</h4><Link to="/services">All services</Link><Link to="/find">Find a professional</Link><a href="/#how-it-works">How it works</a></div>
    <div><h4>For professionals</h4><Link to="/register">Join FixNear</Link><Link to="/login">Provider sign in</Link><div className="footer-social" aria-label="Social profiles coming soon"><span title="Instagram — coming soon"><Instagram size={15} /></span><span title="Facebook — coming soon"><Facebook size={15} /></span><span title="LinkedIn — coming soon"><Linkedin size={15} /></span></div></div>
    <div className="footer-note"><div className="footer-icon"><HeartHandshake size={20} /></div><h4>Local care, made simple.</h4><p>We connect great people with the help they need.</p></div>
  </div><div className="container footer-bottom"><span>© {new Date().getFullYear()} FixNear, Inc.</span><span>Made for neighborhoods, with care <span className="orange">♥</span></span></div></footer>;
}

export function SearchBar() {
  const [service, setService] = useState('');
  const [area, setArea] = useState('');
  const navigate = useNavigate();
  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (service.trim()) params.set('service', service.trim());
    if (area.trim()) params.set('area', area.trim());
    const query = params.toString();
    navigate(`/find${query ? `?${query}` : ''}`);
  }
  return <form className="hero-search" onSubmit={search}>
    <label><Search size={18} /><input value={service} onChange={(event) => setService(event.target.value)} placeholder="What do you need help with?" aria-label="Service" /></label>
    <span className="search-divider" />
    <label><MapPin size={18} /><input value={area} onChange={(event) => setArea(event.target.value)} placeholder="Your neighborhood" aria-label="Neighborhood" /></label>
    <button type="submit" className="button search-submit">Find help <ArrowRight size={17} /></button>
  </form>;
}

export function ProviderCard({ provider, fallbackPhoto }) {
  const p = provider;
  const name = p.user?.name || 'Local professional';
  return <article className="provider-card">
    <Link to={`/professionals/${p._id}`} className="provider-photo-wrap">
      <img className="provider-photo" src={p.photoUrl || fallbackPhoto || `https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=700&q=85`} alt={`${name}, service professional`} onError={(event) => handleImageError(event, fallbackPhoto)} loading="lazy" />
      <span className="available-pill"><i /> Available</span>
    </Link>
    <div className="provider-card-body">
      <div className="provider-title"><div><Link to={`/professionals/${p._id}`}><h3>{name}</h3></Link><p className="provider-skill">{p.skills?.slice(0, 2).join(' · ') || 'Home services'}</p></div></div>
      <div className="provider-meta"><span><MapPin size={14} />{p.serviceArea || 'Your neighborhood'}</span><span className="rating"><Star size={14} fill="currentColor" />{p.trust?.rating ? p.trust.rating.toFixed(1) : 'New'} <em>({p.trust?.reviews || 0})</em></span></div>
      <div className="provider-card-bottom"><span className="price">{p.rate > 0 ? <><strong>${p.rate}</strong> / {p.rateType === 'fixed' ? 'job' : 'hr'}</> : <strong>Rate on request</strong>}</span><Link className="round-arrow" to={`/professionals/${p._id}`} aria-label={`View ${name}`}><ArrowRight size={17} /></Link></div>
    </div>
  </article>;
}

export function TrustScore({ trust = {} }) {
  const rating = Number(trust.rating || 0);
  const score = Math.min(100, Math.round((rating / 5) * 70 + Math.min(Number(trust.completedJobs || 0), 100) * 0.2 + Math.min(Number(trust.reviews || 0), 50) * 0.2));
  return <div className="trust-card">
    <div className="trust-heading"><div><span className="eyebrow">THE FIXNEAR STANDARD</span><h3>Trust, earned.</h3></div><ShieldCheck size={24} /></div>
    <div className="trust-score-row"><div className="trust-ring" style={{ '--score': `${score}%` }}><span>{score}<small>/100</small></span></div><div className="trust-stats"><span><Star size={15} fill="currentColor" /><b>{rating ? rating.toFixed(1) : '—'}</b><small> average rating</small></span><span><BriefcaseBusiness size={15} /><b>{trust.completedJobs || 0}</b><small> jobs completed</small></span><span><HeartHandshake size={15} /><b>{trust.reviews || 0}</b><small> customer reviews</small></span></div></div>
    <p className="trust-foot">A transparent score based on completed FixNear jobs and customer feedback.</p>
  </div>;
}

export function ReviewCard({ review, onReport }) {
  return <article className="review-card">
    <div className="review-card-top"><strong>{review.customer?.name || 'FixNear customer'}</strong><span className="rating"><Star size={14} fill="currentColor" />{review.rating}</span></div>
    <p>{review.comment || 'Rated this professional after a completed job.'}</p>
    <div className="review-card-footer"><small>{new Date(review.createdAt).toLocaleDateString()}</small>{onReport && <button className="review-report" onClick={onReport}>Report</button>}</div>
  </article>;
}

export function Loading({ label = 'Getting things ready…' }) {
  return <div className="loading-state"><span className="spinner" /><p>{label}</p></div>;
}
export const LoadingSpinner = Loading;

export function ErrorMessage({ children }) {
  return children ? <div className="form-error" role="alert">{children}</div> : null;
}

export function SectionHeading({ eyebrow, title, copy, link, to = '/find' }) {
  return <div className="section-heading"><div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2>{copy && <p>{copy}</p>}</div>{link && <Link className="inline-link" to={to}>{link}<ArrowRight size={16} /></Link>}</div>;
}

export function ProtectedGate({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  if (!user) return <NavigateLogin />;
  if (roles && !roles.includes(user.role)) return <div className="container empty-state">This page is not available for your account.</div>;
  return children;
}

function NavigateLogin() {
  return <Navigate to="/login" replace />;
}
