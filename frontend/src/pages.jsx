import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowDownRight, ArrowRight, BadgeCheck, Check, ChevronRight, Clock3, ClipboardList, DollarSign, MapPin, Search, ShieldCheck, Sparkles, Star, Users, Wrench, Zap } from 'lucide-react';
import { api } from './lib/api.js';
import { useAuth } from './context/AuthContext.jsx';
import { ErrorMessage, handleImageError, Loading, ProviderCard, ReviewCard, SearchBar, SectionHeading, TrustScore } from './components.jsx';
import { closeAlert, confirmAction, showError, showLoading, showSuccess, showWarning } from './lib/alerts.js';

const services = [
  { title: 'Electrical', caption: 'Safe, reliable fixes', icon: Zap, image: 'photo-1621905251918-48416bd8575a', tint: 'blue' },
  { title: 'Plumbing', caption: 'Pipes, taps & more', icon: Wrench, image: 'photo-1607472586893-edb57bdc0e39', tint: 'mint' },
  { title: 'Home cleaning', caption: 'A little more breathing room', icon: Sparkles, image: 'photo-1581578731548-c64695cc6952', tint: 'orange' },
  { title: 'Air conditioning', caption: 'Stay comfortable, always', icon: Clock3, image: 'photo-1621905252507-b35492cc74b4', tint: 'violet' },
  { title: 'Carpentry', caption: 'Thoughtful work, built to last', icon: Wrench, image: 'photo-1620626011761-996317b8d101', tint: 'sand' },
  { title: 'Tutoring', caption: 'One-on-one learning', icon: Users, image: 'photo-1509062522246-3755977927d7', tint: 'rose' }
];
const photo = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
const localExpertPhotos = [
  'photo-1621905251918-48416bd8575a',
  'photo-1607472586893-edb57bdc0e39',
  'photo-1581578731548-c64695cc6952',
  'photo-1621905252507-b35492cc74b4',
  'photo-1620626011761-996317b8d101',
  'photo-1509062522246-3755977927d7'
];

export function HomePage() {
  const [professionals, setProfessionals] = useState([]);
  const [directoryError, setDirectoryError] = useState('');
  const [overview, setOverview] = useState(null);
  const [overviewError, setOverviewError] = useState(false);
  useEffect(() => { api('/providers').then(setProfessionals).catch((error) => setDirectoryError(error.message)); }, []);
  useEffect(() => { api('/overview').then(setOverview).catch(() => setOverviewError(true)); }, []);
  return <div className="home-page">
    <section className="hero"><div className="hero-orb hero-orb-one" /><div className="hero-orb hero-orb-two" />
      <div className="container hero-grid"><div className="hero-content">
        <div className="hero-kicker"><span className="kicker-spark"><Sparkles size={14} /></span> GOOD HELP, RIGHT NEARBY</div>
        <h1>Find trusted local<br /><span>professionals</span><br />near you.</h1>
        <p className="hero-copy">From plumbing to electrical repairs, discover skilled professionals in your neighborhood — and feel good about who you let in.</p>
        <SearchBar />
        <div className="hero-proof"><span className="proof-shield"><ShieldCheck size={17} /></span><div><strong>Trust is earned here.</strong><span>Reviews follow completed jobs.</span></div><div className="proof-divider" /><span className="proof-local"><MapPin size={13} /> Built for local</span></div>
      </div>
      <div className="hero-visual"><div className="hero-image-frame"><img src={photo('photo-1621905251189-08b45d6a269e', 1100)} alt="A professional electrician carefully repairing a home" onError={handleImageError} /><div className="hero-image-gradient" />
        <div className="floating-note note-top"><span className="note-icon"><Wrench size={17} /></span><div><strong>Good hands.</strong><small>Local service pros</small></div></div>
        <div className="floating-note note-bottom"><span className="live-dot" /><div><strong>Help is close</strong><small>Professionals in your area</small></div><ArrowDownRight size={18} /></div>
        <div className="image-caption"><span>THE FIXNEAR DIFFERENCE</span><strong>Skilled people.<br />Peace of mind.</strong></div>
      </div><div className="hero-side-label"><span>01</span><i /> MADE FOR YOUR NEIGHBORHOOD</div></div>
      </div><div className="container hero-bottom"><span>Here for the everyday fixes — and the ones that can’t wait.</span><span className="scroll-cue">SCROLL TO EXPLORE <ChevronRight size={14} /></span></div>
    </section>

    <section className="services-section section-pad"><div className="container"><SectionHeading eyebrow="A GOOD PLACE TO START" title="What can we help with?" copy="The little home fixes that make a big difference." link="Explore all services" to="/services" />
      <div className="service-grid">{services.slice(0, 4).map((service) => <ServiceTile key={service.title} service={service} />)}</div>
    </div></section>

    <section className="pros-section section-pad"><div className="container"><SectionHeading eyebrow="GOOD PEOPLE, GOOD WORK" title="Meet your local experts." copy="Thoughtful professionals who care about getting it right." link="See all professionals" />
      {professionals.length ? <div className="provider-grid">{professionals.slice(0, 3).map((provider, index) => <ProviderCard key={provider._id} provider={provider} fallbackPhoto={photo(localExpertPhotos[index % localExpertPhotos.length], 700)} />)}</div>
        : <div className="provider-empty"><div className="empty-icon"><Users size={20} /></div><p>{directoryError || 'Our local directory is just getting started.'}</p><Link className="inline-link" to="/find">Explore the directory <ArrowRight size={16} /></Link></div>}
    </div></section>

    <HowItWorks />
    <section id="about" className="why-section section-pad"><div className="container why-grid"><div className="why-copy"><span className="eyebrow">MORE THAN A MARKETPLACE</span><h2>Better home care<br />starts with <em>trust.</em></h2><p>Finding someone to work in your home should feel simple — and safe. We’re building a more thoughtful way to meet skilled local professionals.</p><div className="why-points"><div><span><ShieldCheck size={19} /></span><div><strong>Real work. Real reviews.</strong><p>Feedback is tied to completed jobs, so trust is earned here.</p></div></div><div><span><MapPin size={19} /></span><div><strong>Close to home.</strong><p>Find independent professionals who know your neighborhood.</p></div></div><div><span><HeartIcon /></span><div><strong>People first, always.</strong><p>A better experience for the people who need help and the people who give it.</p></div></div></div></div>
      <div className="why-visual"><img src={photo('photo-1600607687939-ce8a6c25118c', 1100)} alt="Warm, well-cared-for home interior" onError={handleImageError} /><div className="why-photo-tag"><span className="tag-check"><Check size={16} /></span><div><strong>Care you can count on.</strong><small>It starts with the right people.</small></div></div><div className="why-stamp"><span>GOOD HELP<br />IS CLOSER<br />THAN YOU<br />THINK.</span><ArrowDownRight size={19} /></div></div>
    </div></section>
    <Testimonials />
    <StatsStrip overview={overview} error={overviewError} />
    <section className="cta-section"><div className="container cta-panel"><div className="cta-spark cta-spark-a">✳</div><div className="cta-spark cta-spark-b">✳</div><span className="eyebrow">YOUR NEXT FIX STARTS HERE</span><h2>Good help is closer<br />than you think.</h2><p>Find your person. Get it sorted. Get back to your day.</p><Link to="/find" className="button button-white">Find a professional <ArrowRight size={17} /></Link><span className="cta-footnote"><ShieldCheck size={14} /> Thoughtful local help, without the guesswork.</span></div></section>
  </div>;
}

function HeartIcon() { return <ShieldCheck size={19} />; }

function ServiceTile({ service }) {
  const Icon = service.icon;
  return <Link className={`service-tile tile-${service.tint}`} to={`/find?service=${encodeURIComponent(service.title)}`}><div className="service-img"><img src={photo(service.image, 600)} alt={`${service.title} professional at work`} onError={handleImageError} loading="lazy" /><span className="service-icon"><Icon size={18} /></span></div><div className="service-tile-info"><div><h3>{service.title}</h3><p>{service.caption}</p></div><span className="tile-arrow"><ArrowRight size={16} /></span></div></Link>;
}

function HowItWorks() {
  const steps = [{ n: '01', title: 'Tell us what’s up.', text: 'Search for the service and area you need. We’ll show you who’s nearby.', icon: Search }, { n: '02', title: 'Find your person.', text: 'Compare local pros, their skills, rates, and feedback from real customers.', icon: Users }, { n: '03', title: 'Get back to life.', text: 'Send a request, work out the details, and let a good pro take it from here.', icon: Check }];
  return <section id="how-it-works" className="how-section section-pad"><div className="container"><SectionHeading eyebrow="SIMPLE AS IT SHOULD BE" title="Three steps. One less thing." copy="We made finding help feel a little less like work." /><div className="steps-grid">{steps.map(({ n, title, text, icon: Icon }) => <article className="step-card" key={n}><div className="step-top"><span>{n}</span><Icon size={19} /></div><h3>{title}</h3><p>{text}</p><div className="step-line" /></article>)}</div></div></section>;
}

function Testimonials() {
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState(false);
  useEffect(() => { api('/reviews/featured').then(setReviews).catch(() => setError(true)); }, []);
  const review = reviews[0];
  return <section className="testimonial-section section-pad"><div className="container testimonial-grid"><div className="testimonial-intro"><span className="eyebrow">A LITTLE PEACE OF MIND</span><h2>Good work<br />speaks for <em>itself.</em></h2><p>Notes from neighbors after a completed FixNear job.</p><div className="testimonial-counter"><strong>{String(reviews.length).padStart(2, '0')}</strong><span>/ 03</span><i /></div></div>{review ? <div className="testimonial-card"><span className="quote-mark">“</span><div className="quote-stars">{Array.from({ length: review.rating }, (_, index) => <Star key={index} />)}</div><blockquote>“{review.comment}”</blockquote><div className="quote-person"><span className="quote-avatar">{review.customer?.name?.slice(0, 1) || 'N'}</span><div><strong>{review.customer?.name || 'FixNear neighbor'}</strong><span>Completed FixNear job</span></div><BadgeCheck size={19} /></div><span className="quote-index">A VERIFIED FIXNEAR REVIEW</span></div> : <div className="testimonial-card testimonial-empty"><span className="empty-icon"><ShieldCheck size={19} /></span><strong>{error ? 'Customer stories are temporarily unavailable.' : 'Good work starts with a first hello.'}</strong><p>{error ? 'Please try again in a moment.' : 'Customer stories will appear here after neighbors complete jobs and share a review.'}</p>{!error && <Link className="inline-link" to="/find">Meet local professionals <ArrowRight size={15} /></Link>}</div>}</div></section>;
}

function StatsStrip({ overview, error }) {
  const metrics = [
    { value: overview?.professionals ?? '—', label: 'local professionals' },
    { value: overview?.completedJobs ?? '—', label: 'completed jobs' },
    { value: overview?.reviews ?? '—', label: 'customer reviews' }
  ];
  return <section className="stats-strip"><div className="container stats-inner">{metrics.map((metric) => <div className="stats-metric" key={metric.label}><strong>{metric.value}</strong><span>{metric.label}</span></div>)}{error && <span className="stats-error">Live community data unavailable</span>}<span className="stats-spark"><Sparkles size={23} /></span></div></section>;
}

export function ServicesPage() {
  return <div className="subpage"><div className="container"><div className="page-intro"><span className="eyebrow">THE EVERYDAY, SORTED</span><h1>Good help for <em>home.</em></h1><p>From a quick fix to a fresh start, find the right kind of help for your home.</p></div><div className="service-grid service-grid-large">{services.map((service) => <ServiceTile key={service.title} service={service} />)}</div><div className="services-callout"><span className="callout-icon"><Sparkles size={18} /></span><div><strong>Not sure where to start?</strong><p>Tell us what you’re looking for and browse local professionals.</p></div><Link className="button" to="/find">Find a pro <ArrowRight size={16} /></Link></div></div></div>;
}

export function FindPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [service, setService] = useState(searchParams.get('service') || '');
  const [area, setArea] = useState(searchParams.get('area') || '');
  const [maxRate, setMaxRate] = useState('');
  const [minRating, setMinRating] = useState('');
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    setLoading(true);
    const query = new URLSearchParams();
    if (service) query.set('service', service);
    if (area) query.set('area', area);
    if (maxRate) query.set('maxRate', maxRate);
    if (minRating) query.set('minRating', minRating);
    api(`/providers?${query}`).then(setProviders).catch((e) => setError(e.message)).finally(() => setLoading(false));
  }, [searchParams, service, area, maxRate, minRating]);
  const search = (e) => { e.preventDefault(); setSearchParams({ ...(service ? { service } : {}), ...(area ? { area } : {}) }); };
  return <div className="subpage find-page"><div className="container"><div className="find-head"><div className="page-intro"><span className="eyebrow">YOUR NEIGHBORHOOD DIRECTORY</span><h1>Meet your <em>people.</em></h1><p>Good local professionals, ready when you need them.</p></div><div className="local-badge"><MapPin size={16} /><span>LOCAL PROFESSIONALS</span></div></div>
    <form className="filter-bar" onSubmit={search}><label><Search size={18} /><input value={service} onChange={(e) => setService(e.target.value)} placeholder="Service or skill" /></label><label><MapPin size={18} /><input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Neighborhood" /></label><label className="price-filter"><span>$</span><input type="number" min="0" value={maxRate} onChange={(e) => setMaxRate(e.target.value)} placeholder="Max hourly rate" /></label><label className="rating-filter"><Star size={15} /><select value={minRating} onChange={(e) => setMinRating(e.target.value)} aria-label="Minimum rating"><option value="">Any rating</option><option value="4">4+ stars</option><option value="4.5">4.5+ stars</option></select></label><button className="button" type="submit">Search <ArrowRight size={16} /></button></form>
    <div className="results-bar"><span>{loading ? 'Looking around…' : `${providers.length} ${providers.length === 1 ? 'professional' : 'professionals'} nearby`}</span><span className="results-note"><ShieldCheck size={15} /> Trust is built on real completed jobs</span></div>
    {error && <ErrorMessage>{error}</ErrorMessage>}
    {loading ? <div className="provider-grid">{[1, 2, 3].map((n) => <div className="skeleton-card" key={n}><div /><span /><span /></div>)}</div>
      : providers.length ? <div className="provider-grid">{providers.map((provider) => <ProviderCard key={provider._id} provider={provider} />)}</div>
          : <div className="empty-directory"><div className="empty-icon"><Search size={20} /></div><h3>No one nearby just yet.</h3><p>Try a different service or area. New professionals are joining all the time.</p><button className="button button-outline" onClick={() => { setService(''); setArea(''); setMaxRate(''); setMinRating(''); setSearchParams({}); }}>Clear filters</button></div>}
  </div></div>;
}

export function ProviderPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { api(`/providers/${id}`).then(setProvider).catch((e) => setError(e.message)).finally(() => setLoading(false)); }, [id]);
  async function submitRequest(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!formElement.checkValidity()) {
      showWarning('Complete your request', 'Please fill in the required service details before sending.');
      return;
    }
    if (!user) { navigate('/login'); return; }
    const form = new FormData(formElement);
    setSending(true); setError('');
    showLoading('Sending your request…');
    try {
      await api('/requests', { method: 'POST', body: JSON.stringify({ providerId: id, service: form.get('service'), description: form.get('description'), location: form.get('location'), preferredDate: form.get('preferredDate') || undefined }) });
      closeAlert();
      showSuccess('Data saved successfully!', 'Your request is on its way. Track it from your dashboard.');
      formElement.reset();
    } catch (e) { closeAlert(); showError('Request could not be sent', e.message); } finally { setSending(false); }
  }
  async function reportReview(reviewId) {
    if (!user) { navigate('/login'); return; }
    const confirmation = await confirmAction('Report this review?', 'Our team will review it against FixNear community guidelines.', 'Report review');
    if (!confirmation.isConfirmed) return;
    showLoading('Submitting your report…');
    try {
      await api(`/reviews/${reviewId}/report`, { method: 'POST', body: JSON.stringify({ reason: 'Reported by a FixNear community member' }) });
      closeAlert();
      showSuccess('Report submitted', 'Thanks. The review was sent to FixNear for review.');
    } catch (e) { closeAlert(); showError('Report could not be submitted', e.message); }
  }
  if (loading) return <Loading />;
  if (!provider) return <div className="container empty-state"><h2>Professional not found</h2><p>{error}</p><Link to="/find" className="button">Back to professionals</Link></div>;
  const name = provider.user?.name || 'Local professional';
  return <div className="subpage profile-page"><div className="container">
    <div className="profile-crumb"><Link to="/find">Professionals</Link><ChevronRight size={14} /><span>{name}</span></div>
    <div className="profile-layout"><div className="profile-main"><div className="profile-hero"><img className="profile-photo" src={provider.photoUrl || photo('photo-1504307651254-35680f356dfd', 700)} alt={`${name}, service professional`} onError={handleImageError} /><div className="profile-overview"><span className="eyebrow">LOCAL PROFESSIONAL</span><h1>{name}</h1><p className="profile-location"><MapPin size={16} />{provider.serviceArea || 'Local service area'}</p><div className="profile-tags">{provider.skills?.length ? provider.skills.map((skill) => <span key={skill}>{skill}</span>) : <span>Home services</span>}</div><p className="profile-bio">{provider.bio || 'This professional is building a profile. Send a request to talk through your project and find out if they’re the right fit.'}</p><div className="profile-facts"><span><Star fill="currentColor" size={16} /><b>{provider.trust?.rating ? provider.trust.rating.toFixed(1) : 'New'}</b> ({provider.trust?.reviews || 0} reviews)</span><span><BriefcaseIcon />{provider.experience || 0}+ years experience</span><span><DollarSign size={15} />{provider.rate > 0 ? <><b>${provider.rate}</b> / {provider.rateType === 'fixed' ? 'job' : 'hr'}</> : <b>Rate on request</b>}</span></div></div></div>
      <TrustScore trust={provider.trust} />
      <section className="reviews-section"><SectionHeading eyebrow="KIND WORDS, EARNED" title="Customer reviews" /><div className="reviews-list">{provider.reviews?.length ? provider.reviews.map((review) => <ReviewCard key={review._id} review={review} onReport={user ? () => reportReview(review._id) : null} />) : <p className="muted-copy">Reviews will appear here after completed jobs.</p>}</div></section>
    </div>
    <aside className="request-sidebar"><div className="request-card"><span className="eyebrow">LET’S GET IT SORTED</span><h2>Tell us what you need.</h2><p>Send a request directly to {name.split(' ')[0]}.</p>
      <ErrorMessage>{error}</ErrorMessage>
      <form className="stack-form" onSubmit={submitRequest} noValidate><label>What kind of service?<input name="service" defaultValue={provider.skills?.[0] || ''} required placeholder="e.g. Leaky kitchen faucet" /></label><label>Tell us a little more<textarea name="description" rows="4" required placeholder="Describe what’s going on…" /></label><label>Where do you need help?<input name="location" required placeholder="Street or neighborhood" /></label><label>Preferred date <span className="optional">(optional)</span><input type="date" name="preferredDate" min={new Date().toISOString().slice(0, 10)} /></label>
      <button className="button request-submit" disabled={sending || Boolean(user && user.role !== 'customer')}>{sending ? 'Sending request…' : user?.role === 'customer' ? 'Send job request' : user ? 'Customer account required' : 'Sign in to request'}<ArrowRight size={17} /></button>
      {!user && <p className="request-signin">New to FixNear? <Link to="/register">Create an account</Link></p>}
      </form><div className="request-assurance"><ShieldCheck size={16} /><span>Your request is shared only with this professional.</span></div></div></aside></div>
  </div></div>;
}

function BriefcaseIcon() { return <ClipboardList size={15} />; }

export function AuthPage({ mode }) {
  const register = mode === 'register';
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [role, setRole] = useState('customer');
  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!formElement.checkValidity()) {
      const missingFields = Array.from(formElement.querySelectorAll(':required')).filter((field) => !String(field.value).trim());
      showWarning(
        missingFields.length ? 'Missing information' : 'Check your details',
        missingFields.length ? 'Please complete all required fields before continuing.' : 'Enter a valid email address and check the password requirements.'
      );
      return;
    }
    setBusy(true);
    showLoading(register ? 'Creating your account…' : 'Signing you in…');
    const form = new FormData(formElement);
    const details = Object.fromEntries(form.entries());
    try {
      if (register) await signUp({ ...details, role });
      else await signIn({ email: details.email, password: details.password });
      closeAlert();
      await showSuccess(register ? 'Account Created Successfully!' : 'Welcome Back!', register ? 'Your FixNear account is ready.' : 'You’re signed in and ready to go.');
      navigate('/dashboard');
    } catch (e) {
      closeAlert();
      if (!register && /email or password|incorrect/i.test(e.message)) {
        showError('Invalid email or password', 'Please check your credentials and try again.');
      } else {
        showError(register ? 'Registration failed' : 'Login failed', e.message);
      }
    } finally { setBusy(false); }
  }
  return <div className="auth-page"><div className="auth-deco"><div className="auth-photo"><img src={photo(register ? 'photo-1600607687939-ce8a6c25118c' : 'photo-1621905251189-08b45d6a269e', 1000)} alt="Home and local service work" onError={handleImageError} /><div className="auth-image-note"><ShieldCheck size={18} /><span>Good work starts with trust.</span></div></div><div className="auth-deco-copy"><span className="eyebrow">A BETTER KIND OF LOCAL</span><p>“A little less searching.<br />A lot more peace of mind.”</p></div></div>
    <div className="auth-form-side"><div className="auth-form-wrap"><Link className="back-home" to="/"><ArrowRight className="back-arrow" size={15} /> Back to home</Link><div className="auth-heading"><span className="eyebrow">{register ? 'WELCOME TO YOUR NEIGHBORHOOD' : 'GOOD TO HAVE YOU BACK'}</span><h1>{register ? 'Let’s get to know you.' : 'Welcome back.'}</h1><p>{register ? 'Create your free FixNear account to get started.' : 'Sign in to pick up right where you left off.'}</p></div>
      {register && <div className="role-picker"><button type="button" className={role === 'customer' ? 'selected' : ''} onClick={() => setRole('customer')}><Users size={17} /><span><b>I need a hand</b><small>Find trusted local help</small></span><i /></button><button type="button" className={role === 'provider' ? 'selected' : ''} onClick={() => setRole('provider')}><Wrench size={17} /><span><b>I’m a professional</b><small>Grow your local business</small></span><i /></button></div>}
      <form className="stack-form auth-stack" onSubmit={submit} noValidate>
      {register && <label>Full name<input name="name" autoComplete="name" required minLength="2" placeholder="Your name" /></label>}
      <label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
      {register && <label>Phone number<input name="phone" type="tel" autoComplete="tel" required placeholder="(555) 123-4567" /></label>}
      <label>Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 8 : 1} placeholder={register ? 'At least 8 characters' : 'Your password'} /></label>
      {!register && <Link className="forgot-link" to="/forgot-password">Forgot password?</Link>}
      <button className="button auth-submit" disabled={busy}>{busy ? 'One moment…' : register ? 'Create my account' : 'Sign in'}<ArrowRight size={17} /></button>
      </form><p className="auth-switch">{register ? 'Already part of the neighborhood?' : 'New to FixNear?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></p><p className="auth-legal"><ShieldCheck size={14} /> Your details stay private and protected.</p>
    </div></div></div>;
}

export function ForgotPage() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) { showWarning('Email required', 'Enter a valid email address linked to your FixNear account.'); return; }
    setBusy(true);
    showLoading('Sending reset instructions…');
    try {
      await api('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
      closeAlert();
      setSubmitted(true);
      showSuccess('Instructions sent', 'If an account exists for that email, password reset instructions will be sent.');
    } catch (e) { closeAlert(); showError('Could not send instructions', e.message); } finally { setBusy(false); }
  }
  return <div className="forgot-page"><div className="forgot-card"><span className="forgot-icon"><ShieldCheck size={24} /></span><span className="eyebrow">ACCOUNT RECOVERY</span><h1>Forgot your password?</h1><p>Enter the email address linked to your FixNear account and we’ll help you get back in.</p>{!submitted && <form className="stack-form" onSubmit={submit} noValidate><label>Email address<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="you@example.com" /></label><button className="button" disabled={busy}>{busy ? 'Sending…' : 'Send reset instructions'}<ArrowRight size={16} /></button></form>}<Link className="inline-link" to="/login">Back to sign in</Link></div></div>;
}

export function ResetPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    if (!formElement.checkValidity()) { showWarning('Check your password', 'Use at least 8 characters and complete both password fields.'); return; }
    const form = new FormData(formElement);
    const password = form.get('password');
    if (!password || !form.get('confirmPassword')) { showWarning('Missing information', 'Enter and confirm your new password.'); return; }
    if (password !== form.get('confirmPassword')) { showWarning('Passwords do not match', 'Please make sure both password fields are the same.'); return; }
    setBusy(true);
    showLoading('Updating your password…');
    try {
      const result = await api('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) });
      closeAlert();
      setMessage(result.message);
      showSuccess('Password updated', result.message);
      setTimeout(() => navigate('/login'), 1600);
    } catch (e) { closeAlert(); showError('Password could not be updated', e.message); } finally { setBusy(false); }
  }
  return <div className="forgot-page"><div className="forgot-card"><span className="forgot-icon"><ShieldCheck size={24} /></span><span className="eyebrow">ACCOUNT RECOVERY</span><h1>Choose a new password.</h1><p>Use at least 8 characters. Your old sessions will be signed out.</p><form className="stack-form" onSubmit={submit} noValidate><label>New password<input name="password" type="password" required minLength="8" autoComplete="new-password" placeholder="At least 8 characters" /></label><label>Confirm password<input name="confirmPassword" type="password" required minLength="8" autoComplete="new-password" placeholder="Re-enter password" /></label><button className="button" disabled={busy || Boolean(message)}>{busy ? 'Updating…' : 'Update password'}<ArrowRight size={16} /></button></form><Link className="inline-link" to="/login">Back to sign in</Link></div></div>;
}

export function DashboardPage() {
  const { user, signOut } = useAuth();
  const [requests, setRequests] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [provider, setProvider] = useState(null);
  const [users, setUsers] = useState([]);
  const [reportedReviews, setReportedReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState('overview');
  const [reviewing, setReviewing] = useState('');
  const [reviewData, setReviewData] = useState({ rating: 5, comment: '' });
  const navigate = useNavigate();
  const loadDashboard = async () => {
    setLoading(true); setError('');
    try {
      if (user.role === 'admin') {
        const [summary, allUsers, allRequests, reports] = await Promise.all([api('/admin/stats'), api('/admin/users'), api('/admin/requests'), api('/admin/reviews/reported')]);
        setStats(summary); setUsers(allUsers); setRequests(allRequests); setReportedReviews(reports);
      } else {
        const [loadedRequests, loadedReviews] = await Promise.all([
          api('/requests'),
          user.role === 'customer' ? api('/reviews/mine') : Promise.resolve([])
        ]);
        setRequests(loadedRequests);
        setMyReviews(loadedReviews);
        if (user.role === 'provider') setProvider(await api('/providers/me'));
      }
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  };
  useEffect(() => { loadDashboard(); }, [user]);
  const completed = requests.filter((request) => request.status === 'completed');
  const pending = requests.filter((request) => request.status === 'requested');
  async function updateStatus(requestId, status) {
    showLoading('Updating your request…');
    try {
      await api(`/requests/${requestId}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
      closeAlert();
      await loadDashboard();
      showSuccess('Data updated successfully!', `Request ${status}.`);
    } catch (e) { closeAlert(); showError('Request could not be updated', e.message); }
  }
  async function cancelRequest(requestId) {
    const confirmation = await confirmAction('Cancel this service request?', 'This request will be removed from your active requests.', 'Cancel request');
    if (!confirmation.isConfirmed) return;
    showLoading('Cancelling your request…');
    try {
      await api(`/requests/${requestId}`, { method: 'DELETE' });
      closeAlert();
      await loadDashboard();
      showSuccess('Request cancelled', 'Your service request has been cancelled.');
    } catch (e) { closeAlert(); showError('Request could not be cancelled', e.message); }
  }
  async function submitReview(event) {
    event.preventDefault();
    showLoading('Sharing your review…');
    try {
      await api('/reviews', { method: 'POST', body: JSON.stringify({ requestId: reviewing, ...reviewData }) });
      closeAlert();
      setReviewing('');
      await loadDashboard();
      showSuccess('Data saved successfully!', 'Thank you — your review has been shared.');
    } catch (e) { closeAlert(); showError('Review could not be shared', e.message); }
  }
  async function setActive(id, active) {
    showLoading('Updating account status…');
    try {
      await api(`/admin/users/${id}`, { method: 'PATCH', body: JSON.stringify({ active }) });
      closeAlert();
      await loadDashboard();
      showSuccess('Data updated successfully!', `This account is now ${active ? 'active' : 'inactive'}.`);
    } catch (e) { closeAlert(); showError('Account could not be updated', e.message); }
  }
  async function resolveReport(id, action) {
    if (action === 'remove') {
      const confirmation = await confirmAction('Delete this reported review?', 'This action cannot be undone.', 'Delete review');
      if (!confirmation.isConfirmed) return;
    }
    showLoading(action === 'remove' ? 'Removing review…' : 'Updating report…');
    try {
      await api(`/admin/reviews/${id}`, { method: 'PATCH', body: JSON.stringify({ action }) });
      closeAlert();
      await loadDashboard();
      showSuccess(action === 'remove' ? 'Data deleted successfully!' : 'Data updated successfully!', action === 'remove' ? 'The reported review has been removed.' : 'The report has been dismissed.');
    } catch (e) { closeAlert(); showError('Report could not be updated', e.message); }
  }
  async function saveProfile(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    showLoading('Saving your profile…');
    try {
      await api('/providers/me', { method: 'PATCH', body: JSON.stringify({ ...data, rate: Number(data.rate), experience: Number(data.experience), skills: data.skills, available: data.available === 'true' }) });
      closeAlert();
      await loadDashboard();
      showSuccess('Data saved successfully!', 'Your professional profile has been saved.');
    } catch (e) { closeAlert(); showError('Profile could not be saved', e.message); }
  }
  async function logout() {
    const confirmation = await confirmAction('Are you sure you want to logout?', 'You can sign back in whenever you need local help.', 'Log out');
    if (!confirmation.isConfirmed) return;
    try {
      await signOut();
      navigate('/');
      showSuccess('Successfully logged out!', 'See you again soon.');
    } catch (e) {
      navigate('/');
      showError('Logout could not be confirmed', e.message);
    }
  }
  if (loading) return <div className="dashboard-loading"><Loading label="Getting your dashboard ready…" /></div>;
  return <div className="dashboard-page"><aside className="dash-sidebar"><Link className="brand" to="/"><span className="brand-mark"><Check size={19} strokeWidth={3} /></span>fixnear<span className="brand-dot">.</span></Link><div className="dash-user"><div className="dash-avatar">{user.name.slice(0, 1).toUpperCase()}</div><div><strong>{user.name}</strong><span>{user.role}</span></div></div><span className="dash-nav-label">WORKSPACE</span><button className={tab === 'overview' ? 'dash-nav active' : 'dash-nav'} onClick={() => setTab('overview')}><ClipboardList size={17} />Overview</button>{user.role === 'provider' && <button className={tab === 'profile' ? 'dash-nav active' : 'dash-nav'} onClick={() => setTab('profile')}><Users size={17} />My profile</button>}{user.role === 'admin' && <><button className={tab === 'users' ? 'dash-nav active' : 'dash-nav'} onClick={() => setTab('users')}><Users size={17} />Manage users</button><button className={tab === 'providers' ? 'dash-nav active' : 'dash-nav'} onClick={() => setTab('providers')}><Wrench size={17} />Manage providers</button><button className={tab === 'requests' ? 'dash-nav active' : 'dash-nav'} onClick={() => setTab('requests')}><ClipboardList size={17} />Service requests</button><button className={tab === 'reviews' ? 'dash-nav active' : 'dash-nav'} onClick={() => setTab('reviews')}><ShieldCheck size={17} />Reported reviews</button></>}<Link className="dash-nav" to="/find"><Search size={17} />Find professionals</Link><div className="dash-sidebar-bottom"><div className="dash-help"><ShieldCheck size={18} /><strong>Need a hand?</strong><span>We’re here to help you feel at home.</span></div><button className="dash-nav logout-nav" onClick={logout}><ArrowRight className="logout-icon" size={16} />Sign out</button></div></aside>
    <main className="dash-main"><header className="dash-topbar"><div><span className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span><h1>Your FixNear space</h1></div><Link className="button button-small" to="/find">Find a professional <ArrowRight size={15} /></Link></header>
      {error && <ErrorMessage>{error}</ErrorMessage>}
      {user.role === 'admin' && stats && <AdminDashboard stats={stats} users={users} requests={requests} reportedReviews={reportedReviews} tab={tab} setActive={setActive} resolveReport={resolveReport} />}
      {user.role === 'customer' && <CustomerDashboard user={user} requests={requests} completed={completed} pending={pending} myReviews={myReviews} reviewing={reviewing} setReviewing={setReviewing} reviewData={reviewData} setReviewData={setReviewData} submitReview={submitReview} cancelRequest={cancelRequest} />}
      {user.role === 'provider' && <ProviderDashboard user={user} provider={provider} requests={requests} completed={completed} pending={pending} tab={tab} setTab={setTab} saveProfile={saveProfile} updateStatus={updateStatus} />}
    </main>
  </div>;
}

function CustomerDashboard({ user, requests, completed, pending, myReviews, reviewing, setReviewing, reviewData, setReviewData, submitReview, cancelRequest }) {
  const stats = [{ label: 'My requests', value: requests.length, icon: ClipboardList, tone: 'blue' }, { label: 'In progress', value: requests.filter((r) => r.status === 'accepted').length, icon: Clock3, tone: 'orange' }, { label: 'Completed', value: completed.length, icon: Check, tone: 'green' }];
  return <><div className="dash-welcome"><div><span className="eyebrow">YOUR NEIGHBORHOOD, ON CALL</span><h2>Good to see you, {user.name.split(' ')[0]}.</h2><p>Here’s what’s happening with your home services.</p></div><span className="welcome-spark"><Sparkles size={23} /></span></div><div className="dash-stat-grid">{stats.map(({ label, value, icon: Icon, tone }) => <DashboardStatCard key={label} label={label} value={value} icon={Icon} tone={tone} />)}</div><div className="dash-columns"><section className="dash-panel"><DashboardSectionTitle title="Your service requests" subtitle="Every little fix, all in one place." action={<Link to="/find" className="inline-link">Find help <ArrowRight size={15} /></Link>} />{requests.length ? <div className="request-list">{requests.map((r) => <RequestRow key={r._id} request={r} customer onReview={() => setReviewing(r._id)} onCancel={cancelRequest} />)}</div> : <EmptyDashboard title="No requests yet" copy="When you book a local professional, your request will show up here." />}</section><section className="dash-panel dash-profile-panel"><DashboardSectionTitle title="A little about you" subtitle="Your account details." /><div className="account-info"><span>Name</span><strong>{user.name}</strong><span>Email</span><strong>{user.email}</strong><span>Phone</span><strong>{user.phone || 'Add a phone number'}</strong></div><Link to="/find" className="button button-outline full-button">Find local help <ArrowRight size={16} /></Link></section></div>
    <section className="dash-panel customer-reviews-panel"><DashboardSectionTitle title="My reviews" subtitle="Feedback you’ve shared after completed jobs." />{myReviews.length ? <div className="customer-review-list">{myReviews.map((review) => <article className="customer-review" key={review._id}><span className="review-rating"><Star size={14} fill="currentColor" />{review.rating}</span><div><strong>{review.provider?.user?.name || 'Local professional'}</strong><p>{review.comment || 'Rated this professional after a completed job.'}</p><small>{new Date(review.createdAt).toLocaleDateString()}</small></div></article>)}</div> : <p className="muted-copy">Your reviews will appear here after you’ve shared feedback on a completed job.</p>}</section>
    {reviewing && <div className="modal-backdrop" onClick={() => setReviewing('')}><div className="review-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setReviewing('')}>×</button><span className="eyebrow">CLOSE THE LOOP</span><h2>How did it go?</h2><p>Your feedback helps neighbors find great local help.</p><form className="stack-form" onSubmit={submitReview}><label>Rating<select value={reviewData.rating} onChange={(e) => setReviewData({ ...reviewData, rating: Number(e.target.value) })}>{[5, 4, 3, 2, 1].map((n) => <option value={n} key={n}>{n} stars</option>)}</select></label><label>Your review<textarea rows="4" value={reviewData.comment} onChange={(e) => setReviewData({ ...reviewData, comment: e.target.value })} placeholder="Share a few words…" /></label><button className="button">Share review <ArrowRight size={16} /></button></form></div></div>}
  </>;
}

function ProviderDashboard({ user, provider, requests, completed, pending, tab, setTab, saveProfile, updateStatus }) {
  const active = requests.filter((r) => r.status === 'accepted');
  if (tab === 'profile') return <section className="dash-panel profile-edit-panel"><DashboardSectionTitle title="Your professional profile" subtitle="Help your neighbors get to know the person behind the work." /><form className="profile-edit-form" onSubmit={saveProfile}><label>About you<textarea name="bio" defaultValue={provider?.bio || ''} rows="4" placeholder="Tell customers about your experience and how you work…" /></label><label>Skills and services<input name="skills" defaultValue={provider?.skills?.join(', ') || ''} placeholder="Plumbing, fixture repair, …" /></label><label>Service area<input name="serviceArea" defaultValue={provider?.serviceArea || ''} placeholder="Neighborhood or city" /></label><label>Profile photo URL<input type="url" name="photoUrl" defaultValue={provider?.photoUrl || ''} placeholder="https://…" /></label><div className="profile-form-row"><label>Rate ($)<input type="number" min="0" name="rate" defaultValue={provider?.rate || ''} /></label><label>Rate type<select name="rateType" defaultValue={provider?.rateType || 'hourly'}><option value="hourly">Per hour</option><option value="fixed">Per job</option></select></label><label>Years of experience<input type="number" min="0" name="experience" defaultValue={provider?.experience || 0} /></label><label>Accepting requests<select name="available" defaultValue={provider?.available === false ? 'false' : 'true'}><option value="true">Available</option><option value="false">Unavailable</option></select></label></div><button className="button">Save profile <Check size={16} /></button></form></section>;
  const stats = [{ label: 'Incoming requests', value: pending.length, icon: ClipboardList, tone: 'orange' }, { label: 'Active jobs', value: active.length, icon: Clock3, tone: 'blue' }, { label: 'Jobs completed', value: completed.length, icon: Check, tone: 'green' }];
  return <><div className="dash-welcome"><div><span className="eyebrow">YOUR LOCAL BUSINESS, GROWING</span><h2>Make good work count, {user.name.split(' ')[0]}.</h2><p>Show your neighbors what makes you the right person for the job.</p></div><span className="welcome-spark"><Wrench size={23} /></span></div><div className="dash-stat-grid">{stats.map(({ label, value, icon: Icon, tone }) => <DashboardStatCard key={label} label={label} value={value} icon={Icon} tone={tone} />)}</div><div className="dash-columns"><section className="dash-panel"><DashboardSectionTitle title="Job requests" subtitle="New opportunities and work in progress." action={<span className="live-label"><i /> {pending.length} waiting</span>} />{requests.length ? <div className="request-list">{requests.map((r) => <RequestRow key={r._id} request={r} onStatus={updateStatus} />)}</div> : <EmptyDashboard title="It’s quiet for now" copy="Your new job requests will show up here." />}</section><section className="dash-panel trust-dashboard-panel"><DashboardSectionTitle title="Your trust score" subtitle="Built by your great work." /><TrustScore trust={provider?.trust} />  <button className="button button-outline full-button" onClick={() => setTab('profile')}>Complete your profile <ArrowRight size={16} /></button></section></div></>;
}

function AdminDashboard({ stats, users, requests, reportedReviews, tab, setActive, resolveReport }) {
  const cards = [{ label: 'Total users', value: stats.users, icon: Users, tone: 'blue' }, { label: 'Customers', value: stats.customers, icon: HeartIcon, tone: 'green' }, { label: 'Providers', value: stats.providers, icon: Wrench, tone: 'orange' }, { label: 'Service requests', value: stats.requests, icon: ClipboardList, tone: 'violet' }, { label: 'Completed jobs', value: stats.completedJobs, icon: Check, tone: 'green' }, { label: 'Reviews', value: stats.reviews, icon: Star, tone: 'orange' }];
  return <><div className="dash-welcome"><div><span className="eyebrow">FIXNEAR OPERATIONS</span><h2>The neighborhood, at a glance.</h2><p>A clear view of the people and work that make FixNear.</p></div><span className="welcome-spark"><ShieldCheck size={23} /></span></div><div className="dash-stat-grid admin-stat-grid">{cards.map(({ label, value, icon: Icon, tone }) => <DashboardStatCard key={label} label={label} value={value} icon={Icon} tone={tone} />)}</div>
    {tab === 'overview' && <section className="dash-panel admin-chart"><DashboardSectionTitle title="Community activity" subtitle="Completed work compared with total requests." /><div className="chart-row"><span>Completed jobs</span><div><i style={{ width: `${stats.requests ? Math.min(100, stats.completedJobs / stats.requests * 100) : 0}%` }} /></div><strong>{stats.completedJobs}</strong></div><div className="chart-row"><span>Other requests</span><div><i style={{ width: `${stats.requests ? Math.min(100, (stats.requests - stats.completedJobs) / stats.requests * 100) : 0}%` }} /></div><strong>{Math.max(0, stats.requests - stats.completedJobs)}</strong></div></section>}
    {['users', 'providers'].includes(tab) && <section className="dash-panel admin-table-panel"><DashboardSectionTitle title={tab === 'providers' ? 'Professionals on FixNear' : 'People on FixNear'} subtitle={`${tab === 'providers' ? users.filter((u) => u.role === 'provider').length : users.length} ${tab === 'providers' ? 'provider' : 'account'} records.`} /><div className="table-scroll"><table><thead><tr><th>Person</th><th>Role</th><th>Phone</th><th>Status</th><th>Action</th></tr></thead><tbody>{users.filter((u) => tab === 'users' || u.role === 'provider').map((u) => <tr key={u._id}><td><strong>{u.name}</strong><small>{u.email}</small></td><td><span className={`role-tag role-${u.role}`}>{u.role}</span></td><td>{u.phone || '—'}</td><td><span className={u.active ? 'status-enabled' : 'status-disabled'}>{u.active ? 'Active' : 'Inactive'}</span></td><td><button className="table-action" onClick={() => setActive(u._id, !u.active)}>{u.active ? 'Deactivate' : 'Activate'}</button></td></tr>)}</tbody></table></div></section>}
    {tab === 'requests' && <section className="dash-panel admin-table-panel"><DashboardSectionTitle title="Recent service requests" subtitle="A snapshot of the community’s latest activity." action={<span className="live-label"><i /> Live data</span>} /><div className="table-scroll"><table><thead><tr><th>Service</th><th>Customer</th><th>Professional</th><th>Date</th><th>Status</th></tr></thead><tbody>{requests.slice(0, 100).map((r) => <tr key={r._id}><td><strong>{r.service}</strong><small>{r.location}</small></td><td>{r.customer?.name}</td><td>{r.provider?.user?.name}</td><td>{new Date(r.createdAt).toLocaleDateString()}</td><td><StatusBadge status={r.status} /></td></tr>)}</tbody></table></div></section>}
    {tab === 'reviews' && <section className="dash-panel admin-table-panel"><DashboardSectionTitle title="Reported reviews" subtitle={`${reportedReviews.length} reviews need attention.`} />{reportedReviews.length ? <div className="table-scroll"><table><thead><tr><th>Review</th><th>Customer</th><th>Professional</th><th>Report reason</th><th>Actions</th></tr></thead><tbody>{reportedReviews.map((review) => <tr key={review._id}><td><strong>{review.rating}/5 stars</strong><small>{review.comment || 'No written comment'}</small></td><td>{review.customer?.name}</td><td>{review.provider?.user?.name}</td><td>{review.reportReason}</td><td><button className="table-action" onClick={() => resolveReport(review._id, 'dismiss')}>Dismiss</button> <button className="table-action" onClick={() => resolveReport(review._id, 'remove')}>Remove</button></td></tr>)}</tbody></table></div> : <EmptyDashboard title="All clear" copy="There are no reported reviews to review." />}</section>}
  </>;
}

function DashboardStatCard({ label, value, icon: Icon, tone }) {
  return <article className="dash-stat-card"><span className={`stat-icon stat-${tone}`}><Icon size={19} /></span><div><span>{label}</span><strong>{value}</strong></div><span className="stat-decoration">✳</span></article>;
}
function DashboardSectionTitle({ title, subtitle, action }) {
  return <div className="dash-panel-heading"><div><h3>{title}</h3><p>{subtitle}</p></div>{action}</div>;
}
function StatusBadge({ status }) {
  return <span className={`status-badge status-${status}`}>{status}</span>;
}
function RequestRow({ request, customer, onStatus, onReview, onCancel }) {
  const providerName = request.provider?.user?.name || 'Local professional';
  const customerName = request.customer?.name || 'FixNear customer';
  const reviewExists = request.review || request.reviewed;
  return <article className="request-row"><div className="request-row-icon"><Wrench size={18} /></div><div className="request-row-content"><div className="request-row-heading"><strong>{request.service}</strong><StatusBadge status={request.status} /></div><p>{customer ? `With ${providerName}` : `From ${customerName}`} · {request.location}</p><span>{new Date(request.createdAt).toLocaleDateString()}</span></div><div className="request-row-actions">
    {!customer && request.status === 'requested' && <><button className="mini-action mini-accept" onClick={() => onStatus(request._id, 'accepted')}>Accept</button><button className="mini-action" onClick={() => onStatus(request._id, 'rejected')}>Decline</button></>}
    {!customer && request.status === 'accepted' && <button className="mini-action mini-accept" onClick={() => onStatus(request._id, 'completed')}>Mark complete</button>}
    {customer && request.status === 'completed' && !reviewExists && <button className="mini-action mini-review" onClick={onReview}><Star size={13} /> Review</button>}
    {customer && request.status === 'requested' && <button className="mini-action" onClick={() => onCancel(request._id)}>Cancel request</button>}
  </div></article>;
}
function EmptyDashboard({ title, copy }) {
  return <div className="empty-dashboard"><span className="empty-icon"><ClipboardList size={19} /></span><strong>{title}</strong><p>{copy}</p></div>;
}
