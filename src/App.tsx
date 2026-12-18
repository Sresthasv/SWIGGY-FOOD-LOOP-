
import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useNavigate } from 'react-router-dom';
import {
  ArrowRight, ArrowUpRight, Box, Check, ChevronRight, Gift, History,
  Leaf, Lock, MapPin, Menu, Recycle, ShieldCheck, ShoppingBag,
  Sparkles, Trophy, Utensils, WalletCards, X
} from 'lucide-react';
import { Html5Qrcode } from 'html5-qrcode';
import AdminPage from './features/returns/AdminPage';
import { apiRequest } from './api';

type StudentProfile = {
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  age: string;
  gender: string;
  college: string;
  campus: string;
  collectionPoint: string;
  studentId: number;
};

type Restaurant = {
  id?: string;
  restaurantId?: string;
  name?: string;
  title?: string;
  address?: string;
  rating?: number;
  [key: string]: unknown;
};

type MenuItem = {
  id?: string;
  itemId?: string;
  name?: string;
  title?: string;
  description?: string;
  price?: number | string;
  [key: string]: unknown;
};

const getStudent = (): StudentProfile | null => {
  try {
    return JSON.parse(localStorage.getItem('foodloop_account') || 'null');
  } catch {
    return null;
  }
};

const steps = [
  { icon: Utensils, title: 'Order', text: 'Discover participating restaurants and order through Swiggy.' },
  { icon: Box, title: 'Enjoy', text: 'Receive your meal in a reusable FoodLoop container.' },
  { icon: MapPin, title: 'Return', text: 'Drop the empty container at your campus collection point.' },
  { icon: Sparkles, title: 'Earn', text: 'Earn rewards after your container return is verified.' },
];

const benefits = [
  { icon: WalletCards, title: 'Rewards that add up', text: 'Earn points with successful container returns.' },
  { icon: ShieldCheck, title: 'Simple for everyone', text: 'A shared return-and-sanitize loop makes reuse easy.' },
  { icon: Leaf, title: 'Less single-use waste', text: 'Keep reusable containers in circulation.' },
];

const rewardOptions = [
  { id: 1, title: '₹10 Food Discount', description: 'Save ₹10 on an eligible meal.', points: 50, icon: Gift },
  { id: 2, title: '₹25 Food Discount', description: 'Save ₹25 on an eligible meal.', points: 100, icon: ShoppingBag },
  { id: 3, title: 'Free Meal Upgrade', description: 'Unlock a complimentary add-on.', points: 200, icon: Sparkles },
];

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="FoodLoop home">
      <img src="/images/foodloop-logo.png" alt="FoodLoop" className="foodloop-logo" />
    </Link>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Brand />
        <button className="menu-toggle" aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={open ? 'nav-links is-open' : 'nav-links'}>
          <a href="/#how-it-works" onClick={() => setOpen(false)}>How it works</a>
          <a href="/#benefits" onClick={() => setOpen(false)}>Why FoodLoop</a>
          <Link to="/signin" className="nav-cta" onClick={() => setOpen(false)}>
            Get started <ArrowUpRight size={16} />
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <span className="eyebrow"><span className="eyebrow-dot" />{children}</span>;
}

function LandingPage() {
  return (
    <div className="landing-page">
      <div id="top" />
      <Header />
      <main>
        <section className="hero container">
          <div className="hero-copy reveal">
            <Eyebrow>Good things go around</Eyebrow>
            <h1>Your favourite<br />campus meals.<br /><span>A better way.</span></h1>
            <p className="hero-lede">
              Enjoy campus meals in reusable FoodLoop containers. Return them
              after eating, earn reward points, and help reduce single-use packaging waste.
            </p>
            <div className="hero-actions">
              <Link to="/signup" className="button button-dark">Start your FoodLoop journey <ArrowRight size={18} /></Link>
              <a href="#how-it-works" className="text-link">Discover how <ArrowRight size={17} /></a>
            </div>
            <div className="hero-proof">
              <div className="proof-icon"><Recycle size={18} /></div>
              <span>A simple loop.<br /><strong>Made for campus life.</strong></span>
              <span className="proof-divider" />
              <span>By <strong>Swiggy</strong></span>
            </div>
          </div>
          <div className="hero-visual reveal reveal-delay">
            <div className="hero-glow" />
            <img src="https://plus.unsplash.com/premium_photo-1700061780538-79192a193d2e?q=80&w=900&auto=format&fit=crop" alt="Freshly prepared meal" />
            <div className="hero-image-overlay" />
            <div className="image-caption"><span className="caption-icon"><Leaf size={16} /></span><span>Made to make<em> another round.</em></span></div>
            <div className="floating-card"><span className="float-icon"><Recycle size={18} /></span><span><strong>Use it. Return it.</strong><small>It’s that easy.</small></span><Check size={17} className="float-check" /></div>
            <div className="hero-floating-pill hero-pill-top"><Leaf size={15} />Reuse more</div>
            <div className="hero-floating-pill hero-pill-bottom"><Sparkles size={15} />Earn rewards</div>
            <span className="hero-orb hero-orb-one" /><span className="hero-orb hero-orb-two" />
          </div>
          <div className="hero-bottom-note"><span>01</span><span className="hero-bottom-line" /><span>THE REUSE REVOLUTION</span></div>
        </section>

        <section className="about-section">
          <div className="container about-grid">
            <div className="about-image">
              <img src="https://images.unsplash.com/photo-1594955332421-2033cfd867b4?w=800&auto=format&fit=crop&q=80" alt="Reusable food containers" />
              <div className="image-stamp"><Recycle size={18} /><span>One loop<br />at a time</span></div>
            </div>
            <div className="about-copy">
              <Eyebrow>A better kind of takeout</Eyebrow>
              <h2>Good meals.<br /><span>Many more rounds.</span></h2>
              <p>FoodLoop is a reusable packaging initiative by Swiggy, designed around the way college campuses actually eat. Get your food in a reusable container, then return it at a campus collection point when you’re done.</p>
              <p>Containers are collected, sanitized and returned to restaurant partners for the next meal. Less one-and-done. More good things going around.</p>
              <a className="text-link green-link" href="#how-it-works">Follow the loop <ArrowRight size={17} /></a>
            </div>
          </div>
        </section>

        <section className="steps-section section-pad" id="how-it-works">
          <div className="container">
            <div className="section-heading">
              <div><Eyebrow>Four simple steps</Eyebrow><h2>FoodLoop <span>in a nutshell.</span></h2></div>
              <p>Good for your lunch break.<br />Better when it comes back.</p>
            </div>
            <div className="steps-grid">
              {steps.map(({ icon: Icon, title, text }, i) => (
                <article className="step-card" key={title}>
                  <div className="step-top"><span className="step-icon"><Icon size={20} /></span><span className="step-number">0{i + 1}</span></div>
                  <h3>{title}<span className="step-period">.</span></h3>
                  <p>{text}</p>
                </article>
              ))}
            </div>
            <div className="loop-note"><Recycle size={17} /><span>Returned containers are collected, sanitized and ready for another meal.</span></div>
          </div>
        </section>

        <section className="benefits-section section-pad" id="benefits">
          <div className="container">
            <div className="section-heading benefits-heading">
              <div><Eyebrow>Good all around</Eyebrow><h2>A small return.<br /><span>A better routine.</span></h2></div>
              <p>When campus makes reuse easy,<br />everyone gets to be part of it.</p>
            </div>
            <div className="benefit-grid">
              {benefits.map(({ icon: Icon, title, text }, i) => (
                <article className={`benefit-card benefit-${i + 1}`} key={title}>
                  <span className="benefit-icon"><Icon size={21} /></span>
                  <span className="benefit-kicker">0{i + 1} / THE GOOD STUFF</span>
                  <h3>{title}</h3><p>{text}</p>
                  <span className="benefit-arrow"><ArrowUpRight size={17} /></span>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="impact-section">
          <div className="container impact-inner">
            <div className="impact-copy">
              <Eyebrow>Better, by design</Eyebrow>
              <h2>Impact isn’t a number<br />we need to guess.</h2>
              <p>It’s the reusable container you bring back, the one our restaurant partners sanitize, and the next meal it helps carry. FoodLoop is built around that real, repeatable action.</p>
              <div className="impact-tag"><span className="impact-mark"><Recycle size={18} /></span>Reuse is the point. The loop is the proof.</div>
            </div>
            <div className="impact-art">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <span className="orbit-center"><Recycle size={56} strokeWidth={1.55} /></span>
              <span className="orbit-label label-order"><Utensils size={16} /> A meal</span>
              <span className="orbit-label label-return"><MapPin size={16} /> A return</span>
              <span className="orbit-label label-again"><Leaf size={16} /> Again</span>
            </div>
          </div>
        </section>

        <section className="final-cta">
          <div className="container cta-inner">
            <div><Eyebrow>Start with one return</Eyebrow><h2>Make your next meal<br />part of something <em>good.</em></h2><p>Join the FoodLoop campus community. Your first loop starts with lunch.</p></div>
            <Link to="/signup" className="button button-light">Get started <ArrowRight size={18} /></Link>
            <span className="cta-decoration"><Recycle size={138} strokeWidth={0.75} /></span>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-top"><Brand /><p>Good food. On repeat.</p><a href="#top" className="back-top" aria-label="Back to top"><ArrowUpRight size={18} /></a></div>
      <div className="container footer-bottom"><span>© 2026 FoodLoop by Swiggy</span><span>Thoughtfully made for campus life.</span><a href="#how-it-works">How it works <ChevronRight size={14} /></a></div>
    </footer>
  );
}

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="dashboard-page">
        <div className="container" style={{ maxWidth: 620, paddingTop: 54, paddingBottom: 70 }}>
          <div className="dashboard-panel" style={{ padding: 32 }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <span className="dashboard-panel-icon"><Recycle size={22} /></span>
              <Eyebrow>FoodLoop Student Portal</Eyebrow>
            </div>
            {children}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function SignUpPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [profile, setProfile] = useState({
    firstName: '', lastName: '', phone: '', age: '', gender: '',
    college: '', campus: '', collectionPoint: '',
  });

  const update = (field: string, value: string) => setProfile(old => ({ ...old, [field]: value }));

  const submit = async (event: React.FormEvent) => {
  event.preventDefault();
  setError('');
  if (password.length < 8) return setError('Password must contain at least 8 characters.');
  if (password !== confirm) return setError('Passwords do not match.');

  setBusy(true);
  try {
    const result = await apiRequest('/students', {
      method: 'POST',
      body: JSON.stringify({
        name: `${profile.firstName} ${profile.lastName}`.trim(),
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    const account: StudentProfile = {
      email: email.trim().toLowerCase(),
      ...profile,
      studentId: result.student_id,
    };
    localStorage.setItem('foodloop_account', JSON.stringify(account));
    localStorage.setItem('foodloop_session', 'true');
    localStorage.removeItem('foodloop_demo_password');
    navigate('/dashboard');
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
  } finally {
    setBusy(false);
  }
};
  

  return (
    <AuthShell>
      <h1 style={{ textAlign: 'center' }}>Create your account</h1>
      <p style={{ textAlign: 'center' }}>Join the FoodLoop campus community.</p>
      <form className="checkout-form" onSubmit={submit}>
        {[
          ['First name', 'firstName'], ['Last name', 'lastName'],
          ['Phone number', 'phone'], ['Age', 'age'],
          ['College name', 'college'], ['College campus', 'campus'],
        ].map(([label, field]) => (
          <div className="checkout-field" key={field}>
            <label>{label}</label>
            <input required type={field === 'age' ? 'number' : 'text'}
              value={profile[field as keyof typeof profile]}
              onChange={e => update(field, e.target.value)} />
          </div>
        ))}
        <div className="checkout-field">
          <label>Email address</label>
          <input type="email" required value={email} onChange={e => setEmail(e.target.value)} />
        </div>
        <div className="checkout-field">
          <label>Gender</label>
          <select required value={profile.gender} onChange={e => update('gender', e.target.value)}>
            <option value="">Select gender</option><option>Female</option><option>Male</option>
            <option>Non-binary</option><option>Prefer not to say</option>
          </select>
        </div>
        <div className="checkout-field">
          <label>Campus collection point</label>
          <select required value={profile.collectionPoint} onChange={e => update('collectionPoint', e.target.value)}>
            <option value="">Choose collection point</option>
            <option>Main Gate</option><option>Central Food Court</option>
            <option>Library Block</option><option>Student Activity Centre</option>
          </select>
        </div>
        <div className="checkout-field">
          <label>Create a password</label>
          <input type="password" minLength={8} required value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <div className="checkout-field">
          <label>Confirm password</label>
          <input type="password" required value={confirm} onChange={e => setConfirm(e.target.value)} />
        </div>
        <button className="button button-dark checkout-button" disabled={busy}>
          {busy ? 'Creating account…' : 'Create FoodLoop account'} <ArrowRight size={17} />
        </button>
      </form>
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      <p style={{ textAlign: 'center', marginTop: 22 }}>Already registered? <Link to="/signin" className="text-link green-link">Sign in</Link></p>
    </AuthShell>
  );
}

function SignInPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

const submit = async (event: React.FormEvent) => {
  event.preventDefault();
  setError('');

  try {
    const result = await apiRequest('/students/login', {
      method: 'POST',
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    const existingProfile = getStudent();
    const sameStudent = existingProfile?.email === result.email;
    const nameParts = (result.name || '').split(' ');

    const account: StudentProfile = {
      email: result.email,
      firstName: sameStudent ? existingProfile.firstName : nameParts[0] || '',
      lastName: sameStudent ? existingProfile.lastName : nameParts.slice(1).join(' '),
      phone: sameStudent ? existingProfile.phone : '',
      age: sameStudent ? existingProfile.age : '',
      gender: sameStudent ? existingProfile.gender : '',
      college: sameStudent ? existingProfile.college : '',
      campus: sameStudent ? existingProfile.campus : '',
      collectionPoint: sameStudent ? existingProfile.collectionPoint : '',
      studentId: result.student_id,
    };

    localStorage.setItem('foodloop_account', JSON.stringify(account));
    localStorage.setItem('foodloop_session', 'true');
    localStorage.removeItem('foodloop_demo_password');

    navigate('/dashboard');
  } catch (err) {
    setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
  }
};

 

  return (
    <AuthShell>
      <h1 style={{ textAlign: 'center' }}>Sign in to FoodLoop</h1>
      <p style={{ textAlign: 'center' }}>Continue to your student dashboard.</p>
      <form className="checkout-form" onSubmit={submit}>
        <div className="checkout-field"><label>Email address</label><input type="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
        <div className="checkout-field"><label>Password</label><input type="password" required value={password} onChange={e => setPassword(e.target.value)} /></div>
        <button className="button button-dark checkout-button">Sign In <ArrowRight size={17} /></button>
      </form>
      {error && <p role="alert" style={{ color: '#b42318' }}>{error}</p>}
      <p style={{ textAlign: 'center', marginTop: 22 }}>New here? <Link to="/signup" className="text-link green-link">Create an account</Link></p>
    </AuthShell>
  );
}

function MetricCard({ title, icon: Icon, text, value }: {
  title: string; icon: typeof WalletCards; text: string; value: string | number;
}) {
  return <article className="dashboard-card"><div className="dash-card-head"><span>{title}</span><Icon size={19} /></div><div className="no-data">{value}</div><p>{text}</p></article>;
}

function DashboardPage() {
  const navigate = useNavigate();
  const student = getStudent();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [cart, setCart] = useState<{ item: MenuItem; qty: number }[]>([]);
  const [tools, setTools] = useState<{
    name: string;
    description?: string;
    inputSchema?: Record<string, unknown>;
  }[]>([]);
  const [addresses, setAddresses] = useState<unknown[]>([]);
  const [mcpMessage, setMcpMessage] = useState('Connect your Swiggy account to load restaurants and menus.');
  const [swiggyConnected, setSwiggyConnected] = useState(false);
  const [connectionChecking, setConnectionChecking] = useState(true);
  const [loading, setLoading] = useState(false);
  const [scannerActive, setScannerActive] = useState(false);
  const [scanMessage, setScanMessage] = useState('');
  const [containers, setContainers] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [backendMessage, setBackendMessage] = useState('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const studentId = student?.studentId;
  const connectSwiggy = () => {
  if (!studentId) {
    setMcpMessage('Please sign in to FoodLoop first.');
    return;
  }

  window.location.href =
    `http://localhost:5000/swiggy/connect/${studentId}`;
};
  const cartCount = cart.reduce((sum, row) => sum + row.qty, 0);
  const cartTotal = cart.reduce((sum, row) => sum + Number(row.item.price || 0) * row.qty, 0);

  const loadContainers = async () => {
    if (!studentId) return;
    try {
      const data = await apiRequest(`/students/${studentId}/containers`);
      setContainers(Array.isArray(data) ? data : data.containers || []);
    } catch (err) {
      setBackendMessage(err instanceof Error ? err.message : 'Could not load containers.');
    }
  };

  const loadTransactions = async () => {
    try {
      const data = await apiRequest('/transactions');
      setTransactions(Array.isArray(data) ? data : []);
    } catch {
      setTransactions([]);
    }
  };

  
const loadSwiggyTools = async () => {
  if (!studentId) return;

  setLoading(true);
  setMcpMessage('Connecting to Swiggy Food MCP...');

  try {
    const result = await apiRequest(`/swiggy/tools/${studentId}`);
    const available = result.tools || result.data || [];

    setTools(available);
    setSwiggyConnected(true);
    setMcpMessage('Swiggy connected! Fetch your addresses to begin.');
  } catch (err) {
    setSwiggyConnected(false);
    setTools([]);
    setMcpMessage(
      err instanceof Error
        ? err.message
        : 'Swiggy connection failed.'
    );
  } finally {
    setLoading(false);
    setConnectionChecking(false);
  }
};



  const callSwiggy = async (toolName: string, args: Record<string, unknown>) => {
    if (!studentId) throw new Error('Student account is missing.');
    const result = await apiRequest(`/swiggy/call/${studentId}`, {
      method: 'POST',
      body: JSON.stringify({ tool_name: toolName, arguments: args }),
    });
    if (result.success === false) throw new Error(result.error || 'Swiggy MCP tool failed.');
    return result.data ?? result;
  };

  const fetchAddresses = async () => {
    setLoading(true);
    try {
      const result: any = await callSwiggy('get_addresses', {});
      const list = Array.isArray(result) ? result : result.addresses || [];
      setAddresses(list);
      setMcpMessage(list.length ? 'Choose an address to search restaurants.' : 'No Swiggy delivery addresses were returned.');
    } catch (err) {
      setMcpMessage(err instanceof Error ? err.message : 'Could not retrieve Swiggy addresses.');
    } finally {
      setLoading(false);
    }
  };

  const searchRestaurants = async (address: any) => {
    setLoading(true);
    try {
      const addressId = address?.id || address?.addressId || address?.address_id;
      if (!addressId) throw new Error('The selected address did not include an address ID.');
      const result: any = await callSwiggy('search_restaurants', { addressId });
      const list = Array.isArray(result) ? result : result.restaurants || result.data || [];
      setRestaurants(list);
      setSelectedRestaurant(null);
      setMenu([]);
      setMcpMessage(list.length ? 'Restaurants loaded from Swiggy.' : 'No restaurants were returned for this address.');
    } catch (err) {
      setMcpMessage(err instanceof Error ? err.message : 'Restaurant search failed.');
    } finally {
      setLoading(false);
    }
  };

  const loadMenu = async (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setLoading(true);
    try {
      const restaurantId = restaurant.id || restaurant.restaurantId || (restaurant as any).restaurant_id;
      if (!restaurantId) throw new Error('Restaurant ID is missing from the MCP result.');
      const tool = tools.find(t => /menu/i.test(t.name))?.name || 'get_restaurant_menu';
      const result: any = await callSwiggy(tool, { restaurantId });
      const list = Array.isArray(result) ? result : result.items || result.menu || result.menuItems || result.data || [];
      setMenu(list);
      setMcpMessage(list.length ? 'Menu loaded from Swiggy.' : 'No menu items were returned.');
    } catch (err) {
      setMcpMessage(err instanceof Error ? err.message : 'Could not load the restaurant menu.');
    } finally {
      setLoading(false);
    }
  };

  const addToCart = (item: MenuItem) => {
    setCart(old => {
      const name = item.name || item.title || JSON.stringify(item);
      const existing = old.find(row => (row.item.name || row.item.title) === name);
      return existing
        ? old.map(row => (row.item.name || row.item.title) === name ? { ...row, qty: row.qty + 1 } : row)
        : [...old, { item, qty: 1 }];
    });
  };

  const startQrScanner = async () => {
    setScanMessage('');
    try {
      const scanner = new Html5Qrcode('foodloop-qr-reader');
      scannerRef.current = scanner;
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async decodedText => {
          await scanner.stop();
          await scanner.clear();
          scannerRef.current = null;
          setScannerActive(false);
          try {
            const result = await apiRequest(`/containers/verify/${encodeURIComponent(decodedText)}`);
            setScanMessage(result.message || 'Container QR verified. Follow the return process with campus admin.');
            await loadContainers();
            await loadTransactions();
          } catch (err) {
            setScanMessage(err instanceof Error ? err.message : 'Container verification failed.');
          }
        },
        () => {}
      );
      setScannerActive(true);
    } catch {
      setScanMessage('Camera unavailable. Allow camera access and try again.');
      setScannerActive(false);
    }
  };

  const stopQrScanner = async () => {
    if (scannerRef.current) {
      try { await scannerRef.current.stop(); await scannerRef.current.clear(); } catch {}
      scannerRef.current = null;
    }
    setScannerActive(false);
  };

  
useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const swiggyStatus = params.get('swiggy');

  if (swiggyStatus === 'connected') {
    setMcpMessage('Swiggy authorization returned. Verifying your connection...');
    window.history.replaceState({}, '', '/dashboard');
  } else if (swiggyStatus === 'error') {
    setSwiggyConnected(false);
    setMcpMessage(
      params.get('message') || 'Swiggy connection failed.'
    );
    window.history.replaceState({}, '', '/dashboard');
  }

  loadContainers();
  loadTransactions();

  if (swiggyStatus === 'connected') {
    loadSwiggyTools();
  } else {
    setConnectionChecking(false);
  }

  return () => {
    if (scannerRef.current) {
      scannerRef.current.stop()
        .then(() => scannerRef.current?.clear())
        .catch(() => {});
    }
  };
}, []);


  const signOut = () => {
    localStorage.removeItem('foodloop_session');
    navigate('/signin');
  };

  return (
    <>
      <Header />
      <main className="dashboard-page">
        <div className="container dashboard-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <Link to="/" className="back-link"><ArrowRight size={16} /> Back to FoodLoop</Link>
            <button className="reward-redeem-button" onClick={signOut}>Sign Out</button>
          </div>

          <div className="dashboard-title">
            <Eyebrow>Your campus, your loop</Eyebrow>
            <h1>A little good<br /><span>goes around.</span></h1>
            <p>Welcome{student ? `, ${student.firstName}` : ''}! Your FoodLoop student dashboard.</p>
          </div>

          <div className="preview-banner">
            <span className="preview-dot" />
            <div><strong>FoodLoop + Swiggy MCP</strong><span>Discover food through Swiggy and return reusable containers.</span></div>
          </div>

          <nav className="dashboard-nav" aria-label="Student dashboard">
            <span className="dash-nav-label">YOUR FOODLOOP</span>
            {[
              ['menu-order', 'Swiggy restaurants', Utensils],
              ['checkout', 'Your cart', ShoppingBag],
              ['assigned-container', 'My container', Box],
              ['return-container', 'Return container', Recycle],
              ['return-history', 'Return history', History],
              ['impact', 'My impact', Leaf],
            ].map(([id, label, Icon]: any) => (
              <a className="dash-nav-link" href={`#${id}`} key={id}><Icon size={16} />{label}<ChevronRight size={14} /></a>
            ))}
          </nav>

          <div className="dashboard-grid">
            <MetricCard title="CART ITEMS" icon={ShoppingBag} text="Items currently in your cart." value={cartCount} />
            <MetricCard title="ASSIGNED CONTAINERS" icon={Box} text="Containers assigned by FoodLoop." value={containers.length} />
            <MetricCard title="RECORDED TRANSACTIONS" icon={History} text="Backend transaction records." value={transactions.length} />
          </div>

          <section className="dashboard-panels">
            <article id="menu-order" className="dashboard-panel checkout-panel">
              <span className="dashboard-panel-icon"><Utensils size={19} /></span>
              <span className="benefit-kicker">01 / SWIGGY FOOD MCP</span>
              <h2>Discover restaurants</h2>
              <p>Use your Swiggy account's delivery addresses to find available restaurants.</p>
              <div className="packaging-info">
                <ShieldCheck size={18} />
                <div><strong>Swiggy connection</strong><span>{mcpMessage}</span></div>
              </div>
             {!swiggyConnected ? (
  <button
    className="button button-dark checkout-button"
    disabled={loading || connectionChecking}
    onClick={connectSwiggy}
  >
    {connectionChecking ? 'Checking connection…' : 'Connect Swiggy account'}
    <ArrowRight size={17} />
  </button>
) : (
  <>
    <div className="packaging-info">
      <ShieldCheck size={18} />
      <div>
        <strong>Swiggy account connected</strong>
        <span>Your account is authorized for FoodLoop.</span>
      </div>
    </div>

    <button
      className="button button-dark checkout-button"
      disabled={loading}
      onClick={loadSwiggyTools}
    >
      {loading ? 'Loading…' : 'Refresh Swiggy connection'}
    </button>
  </>
)}
              <button className="button button-dark checkout-button" disabled={loading || !tools.length} onClick={fetchAddresses}>
                Fetch Swiggy addresses
              </button>
              {addresses.map((address: any, index) => (
                <div className="reward-option" key={address.id || index}>
                  <div className="reward-option-info">
                    <strong>{address.label || address.name || address.address || `Address ${index + 1}`}</strong>
                    <p>{address.address || address.locality || ''}</p>
                  </div>
                  <button className="reward-redeem-button" onClick={() => searchRestaurants(address)}>Find restaurants</button>
                </div>
              ))}
              {restaurants.map((restaurant, index) => (
                <div className="reward-option" key={String(restaurant.id || restaurant.name || index)}>
                  <span className="reward-option-icon"><Utensils size={20} /></span>
                  <div className="reward-option-info">
                    <strong>{restaurant.name || restaurant.title || `Restaurant ${index + 1}`}</strong>
                    <p>{restaurant.address || ''}</p>
                    {restaurant.rating && <span>Rating: {restaurant.rating}</span>}
                  </div>
                  <button className="reward-redeem-button" onClick={() => loadMenu(restaurant)}>View menu</button>
                </div>
              ))}
              {selectedRestaurant && <h3>Menu — {selectedRestaurant.name || selectedRestaurant.title}</h3>}
              {menu.map((item, index) => (
                <div className="reward-option" key={String(item.id || item.name || index)}>
                  <div className="reward-option-info">
                    <strong>{item.name || item.title || `Menu item ${index + 1}`}</strong>
                    <p>{item.description || ''}</p>
                    {item.price !== undefined && <span>₹{item.price}</span>}
                  </div>
                  <button className="reward-redeem-button" onClick={() => addToCart(item)}>Add</button>
                </div>
              ))}
              {!tools.length && <p style={{ color: '#9b4b18' }}>If MCP tools cannot load, check that the Swiggy account is connected and the backend OAuth routes are available.</p>}
            </article>

            <article id="checkout" className="dashboard-panel checkout-panel">
              <span className="dashboard-panel-icon"><ShoppingBag size={19} /></span>
              <span className="benefit-kicker">02 / CART & CHECKOUT</span>
              <h2>Your cart</h2>
              <p>Review the items returned by Swiggy MCP.</p>
              {!cart.length ? <p>Your cart is empty. Select items from a restaurant menu.</p> : cart.map((row, index) => (
                <div className="transaction-row" key={index} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span>{row.item.name || row.item.title} · ₹{row.item.price ?? 'Price unavailable'}</span>
                  <div>
                    <button onClick={() => setCart(old => old.map((r, i) => i === index ? { ...r, qty: Math.max(0, r.qty - 1) } : r).filter(r => r.qty > 0))}>−</button>
                    {' '}<strong>{row.qty}</strong>{' '}
                    <button onClick={() => setCart(old => old.map((r, i) => i === index ? { ...r, qty: r.qty + 1 } : r))}>+</button>
                  </div>
                </div>
              ))}
              <div className="wallet-balance">
                <span>ITEM TOTAL (DISPLAY ESTIMATE)</span>
                <div className="wallet-points">₹{cartTotal}</div>
                <span className="wallet-caption">Final pricing, fees and payment must be confirmed by Swiggy checkout.</span>
              </div>
              <button className="button button-dark checkout-button" disabled={!cart.length} onClick={() => setMcpMessage('Cart prepared. Real checkout/order placement requires the Swiggy checkout MCP tool and its backend integration.')}>
                Continue to Swiggy checkout <ArrowRight size={17} />
              </button>
              <p>{mcpMessage}</p>
            </article>

            <article id="assigned-container" className="dashboard-panel">
              <span className="dashboard-panel-icon"><Box size={19} /></span>
              <span className="benefit-kicker">03 / MY CONTAINER</span>
              <h2>Assigned containers</h2>
              <p>Container details loaded from the FoodLoop backend.</p>
              {!containers.length ? <p>No container has been assigned yet. A container is associated after an order is confirmed and recorded by the backend.</p> : containers.map((container: any) => (
                <div className="transaction-row" key={container.id}>
                  <strong>{container.container_code}</strong>
                  <p>Status: {container.status}</p>
                  <p>Order reference: {container.order_id || 'Not linked'}</p>
                </div>
              ))}
              {backendMessage && <p role="status">{backendMessage}</p>}
            </article>

            <article id="return-container" className="dashboard-panel">
              <span className="dashboard-panel-icon"><Recycle size={19} /></span>
              <span className="benefit-kicker">04 / RETURN CONTAINER</span>
              <h2>Return a container</h2>
              <p>Scan the QR code on your FoodLoop container. Verification is handled by the backend.</p>
              <div id="foodloop-qr-reader" style={{ width: '100%', marginTop: 15 }} />
              {!scannerActive ? (
                <button className="button button-dark checkout-button" onClick={startQrScanner}><Recycle size={17} /> Scan container QR</button>
              ) : (
                <button className="button button-dark checkout-button" onClick={stopQrScanner}>Stop scanner</button>
              )}
              {scanMessage && <div className="order-success"><strong>Verification result</strong><p>{scanMessage}</p></div>}
              <div className="packaging-info"><MapPin size={18} /><div><strong>{student?.collectionPoint || 'Campus collection point'}</strong><span>Your selected return location.</span></div></div>
            </article>

            <article id="return-history" className="dashboard-panel">
              <span className="dashboard-panel-icon"><History size={19} /></span>
              <span className="benefit-kicker">05 / RETURN HISTORY</span>
              <h2>Container activity</h2>
              <p>Recent backend transactions.</p>
              {!transactions.length ? <p>No transactions recorded yet.</p> : transactions.map((item: any) => (
                <div className="transaction-row" key={item.id}>
                  <strong>{item.action}</strong>
                  <p>Container ID: {item.container_id}</p>
                  <span>{item.timestamp ? new Date(item.timestamp).toLocaleString() : ''}</span>
                </div>
              ))}
            </article>

            <article id="impact" className="dashboard-panel">
              <span className="dashboard-panel-icon"><Leaf size={19} /></span>
              <span className="benefit-kicker">06 / YOUR IMPACT</span>
              <h2>Impact, one loop at a time</h2>
              <p>Your verified container returns help keep reusable packaging in circulation.</p>
              <div className="no-data">{containers.filter((c: any) => c.status === 'Returned' || c.status === 'Sanitized' || c.status === 'Ready for Reuse').length}</div>
              <span className="preview-state">Containers with a recorded return or later status.</span>
            </article>

            <article className="dashboard-panel">
              <span className="dashboard-panel-icon"><Gift size={19} /></span>
              <span className="benefit-kicker">07 / REWARDS</span>
              <h2>FoodLoop rewards</h2>
              <p>Rewards are displayed as a prototype. Points are not credited until the backend reward ledger is implemented.</p>
              {rewardOptions.map(({ id, title, description, points }) => (
                <div className="reward-option" key={id}>
                  <div className="reward-option-info"><strong>{title}</strong><p>{description}</p><span>{points} points</span></div>
                  <button className="reward-redeem-button" disabled><Lock size={12} /> Not available yet</button>
                </div>
              ))}
            </article>

            <article className="dashboard-panel">
              <span className="dashboard-panel-icon"><MapPin size={19} /></span>
              <span className="benefit-kicker">08 / RETURN GUIDE</span>
              <h2>How to return your container</h2>
              <ol style={{ paddingLeft: 20, lineHeight: 1.9 }}>
                <li>Empty the reusable container.</li>
                <li>Keep the QR label visible.</li>
                <li>Visit your selected campus collection point.</li>
                <li>Scan the QR code and wait for backend verification.</li>
                <li>Campus staff complete the return and sanitization process.</li>
              </ol>
            </article>
          </section>

          <section className="dashboard-next">
            <div className="next-icon"><MapPin size={21} /></div>
            <div><span className="benefit-kicker">READY WHEN YOUR CAMPUS IS</span><h2>Your next step? Spot a collection point.</h2><p>Return your empty container at a designated campus collection point.</p></div>
            <Link to="/#how-it-works" className="text-link">How it works <ArrowUpRight size={16} /></Link>
          </section>

          <div className="dashboard-footnote">
            <ShieldCheck size={16} />
            Swiggy restaurant discovery and menu retrieval use MCP. Real checkout, container assignment and rewards depend on their corresponding backend integrations.
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function ProtectedDashboard() {
  const navigate = useNavigate();
  useEffect(() => {
    if (localStorage.getItem('foodloop_session') !== 'true' || !getStudent()) navigate('/signin');
  }, [navigate]);
  if (localStorage.getItem('foodloop_session') !== 'true' || !getStudent()) return null;
  return <DashboardPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/dashboard" element={<ProtectedDashboard />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}
