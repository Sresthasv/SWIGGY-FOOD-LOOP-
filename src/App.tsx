import AdminPage from './features/returns/AdminPage';
import { apiRequest } from './api';
import { useState, useRef, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useNavigate,
} from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Box,
  Check,
  ChevronRight,
  Leaf,
  MapPin,
  Menu,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Utensils,
  WalletCards,
  X,
  Gift,
  Trophy,
  History,
  Lock,

} from 'lucide-react';

const steps = [
  {
    icon: Utensils,
    n: '01',
    title: 'Order',
    text: 'Choose a meal from a participating campus restaurant.',
  },
  {
    icon: Box,
    n: '02',
    title: 'Enjoy',
    text: 'Enjoy your food in a reusable FoodLoop container.',
  },
  {
    icon: MapPin,
    n: '03',
    title: 'Return',
    text: 'Drop the empty container at your campus collection point.',
  },
  {
    icon: Sparkles,
    n: '04',
    title: 'Earn',
    text: 'Collect reward points every time you complete a return.',
  },
];

const benefits = [
  {
    icon: WalletCards,
    title: 'Rewards that add up',
    text: 'Earn points with every successful container return and redeem them for your next meal.',
  },
  {
    icon: ShieldCheck,
    title: 'Simple for everyone',
    text: 'A shared return-and-sanitize loop makes reusable packaging easy for students and restaurants.',
  },
  {
    icon: Leaf,
    title: 'Less single-use waste',
    text: 'Keep reusable containers in circulation instead of reaching for another disposable one.',
  },
];

const dashboardLinks = [
  { id: 'menu-order', label: 'Order food', icon: Utensils },
  { id: 'checkout', label: 'Checkout', icon: ShoppingBag },
  { id: 'assigned-container', label: 'My container', icon: Box },
  { id: 'return-container', label: 'Return container', icon: Recycle },
  { id: 'return-history', label: 'Return history', icon: History },
  { id: 'rewards', label: 'Rewards', icon: WalletCards },
  { id: 'impact', label: 'My impact', icon: Leaf },
];

const rewardOptions = [
  {
    id: 1,
    title: '₹10 Food Discount',
    description: 'Get ₹10 off your next campus meal.',
    points: 50,
    icon: Gift,
  },
  {
    id: 2,
    title: '₹25 Food Discount',
    description: 'Save ₹25 on your next eligible order.',
    points: 100,
    icon: ShoppingBag,
  },
  {
    id: 3,
    title: 'Free Meal Upgrade',
    description: 'Upgrade your meal with a complimentary add-on.',
    points: 200,
    icon: Sparkles,
  },
];

const menuItems = [
  {
    name: 'Veg Rice Bowl',
    description: 'Seasonal vegetables served with rice.',
    price: 120,
    category: 'Bowls',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Paneer Wrap',
    description: 'Paneer, fresh vegetables and mint dressing.',
    price: 140,
    category: 'Wraps',
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Classic Sandwich',
    description: 'Toasted sandwich with a fresh filling.',
    price: 90,
    category: 'Sandwiches',
    image:
      'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&auto=format&fit=crop&q=80',
  },
  {
    name: 'Fresh Salad Bowl',
    description: 'Fresh greens and seasonal vegetables.',
    price: 110,
    category: 'Bowls',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=700&auto=format&fit=crop&q=80',
  },
];

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="FoodLoop home">
      <img
        src="/images/foodloop-logo.png"
        alt="FoodLoop"
        className="foodloop-logo"
      />
    </Link>
  );
}


function Header() {
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="nav-wrap">
        <Brand />

        <button
          className="menu-toggle"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>

        <nav className={open ? 'nav-links is-open' : 'nav-links'}>
          <a href="/#how-it-works" onClick={closeMenu}>
            How it works
          </a>
          <a href="/#benefits" onClick={closeMenu}>
            Why FoodLoop
          </a>
          <Link to="/signin" className="nav-cta" onClick={closeMenu}>
            Get started <ArrowUpRight size={16} />
          </Link>
        </nav>
      </div>
    </header>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="eyebrow">
      <span className="eyebrow-dot" />
      {children}
    </span>
  );
}

function Hero() {
  return (
    <section className="hero container">
      <div className="hero-copy reveal">
        <Eyebrow>Good things go around</Eyebrow>
        <h1>
          Your favourite
          <br />
          campus meals.
          <br />
          <span>A better way.</span>
        </h1>
        <p className="hero-lede">
          Enjoy campus meals in reusable FoodLoop containers. Return them
          after eating, earn reward points, and help reduce single-use packaging waste.
        </p>
        <div className="hero-actions">
          <Link to="/signup" className="button button-dark">
            Start your FoodLoop journey <ArrowRight size={18} />
          </Link>
          <a href="#how-it-works" className="text-link">
            Discover how <ArrowDownRight size={17} />
          </a>
        </div>
        <div className="hero-proof">
          <div className="proof-icon"><Recycle size={18} /></div>
          <span>
            A simple loop.
            <br />
            <strong>Made for campus life.</strong>
          </span>
          <span className="proof-divider" />
          <span>By <strong>Swiggy</strong></span>
        </div>
      </div>
      <div className="hero-visual reveal reveal-delay">
        <div className="hero-glow" />
        <img
          src="https://plus.unsplash.com/premium_photo-1700061780538-79192a193d2e?q=80&w=900&auto=format&fit=crop"
          alt="Freshly prepared meal"
        />
        <div className="hero-image-overlay" />
        <div className="image-caption">
          <span className="caption-icon"><Leaf size={16} /></span>
          <span>Made to make<em> another round.</em></span>
        </div>
        <div className="floating-card">
          <span className="float-icon"><Recycle size={18} /></span>
          <span>
            <strong>Use it. Return it.</strong>
            <small>It’s that easy.</small>
          </span>
          <Check size={17} className="float-check" />
        </div>
        <div className="hero-floating-pill hero-pill-top"><Leaf size={15} />Reuse more</div>
        <div className="hero-floating-pill hero-pill-bottom"><Sparkles size={15} />Earn rewards</div>
        <span className="hero-orb hero-orb-one" />
        <span className="hero-orb hero-orb-two" />
      </div>
      <div className="hero-bottom-note">
        <span>01</span>
        <span className="hero-bottom-line" />
        <span>THE REUSE REVOLUTION</span>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="about-section">
      <div className="container about-grid">
        <div className="about-image">
          <img
            src="https://images.unsplash.com/photo-1594955332421-2033cfd867b4?w=800&auto=format&fit=crop&q=80"
            alt="Reusable food containers"
          />
          <div className="image-stamp">
            <Recycle size={18} />
            <span>
              One loop
              <br />
              at a time
            </span>
          </div>
        </div>

        <div className="about-copy">
          <Eyebrow>A better kind of takeout</Eyebrow>

          <h2>
            Good meals.
            <br />
            <span>Many more rounds.</span>
          </h2>

          <p>
            FoodLoop is a reusable packaging initiative by Swiggy, designed
            around the way college campuses actually eat. Get your food in a
            reusable container, then return it at a campus collection point
            when you’re done.
          </p>

          <p>
            Containers are collected, sanitized and returned to restaurant
            partners for the next meal. Less one-and-done. More good things
            going around.
          </p>

          <a className="text-link green-link" href="#how-it-works">
            Follow the loop <ArrowRight size={17} />
          </a>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section className="steps-section section-pad" id="how-it-works">
      <div className="container">
        <div className="section-heading">
          <div>
            <Eyebrow>Four simple steps</Eyebrow>
            <h2>
              FoodLoop <span>in a nutshell.</span>
            </h2>
          </div>

          <p>
            Good for your lunch break.
            <br />
            Better when it comes back.
          </p>
        </div>

        <div className="steps-grid">
          {steps.map(({ icon: Icon, n, title, text }) => (
            <article className="step-card" key={title}>
              <div className="step-top">
                <span className="step-icon">
                  <Icon size={20} />
                </span>
                <span className="step-number">{n}</span>
              </div>

              <h3>
                {title}
                <span className="step-period">.</span>
              </h3>

              <p>{text}</p>

              {title === 'Return' && (
                <span className="step-note">
                  <MapPin size={13} /> Campus collection point
                </span>
              )}
            </article>
          ))}
        </div>

        <div className="loop-note">
          <Recycle size={17} />
          <span>
            Returned containers are collected, sanitized and ready for another
            meal.
          </span>
        </div>
      </div>
    </section>
  );
}

function Benefits() {
  return (
    <section className="benefits-section section-pad" id="benefits">
      <div className="container">
        <div className="section-heading benefits-heading">
          <div>
            <Eyebrow>Good all around</Eyebrow>
            <h2>
              A small return.
              <br />
              <span>A better routine.</span>
            </h2>
          </div>

          <p>
            When campus makes reuse easy,
            <br />
            everyone gets to be part of it.
          </p>
        </div>

        <div className="benefit-grid">
          {benefits.map(({ icon: Icon, title, text }, index) => (
            <article
              className={`benefit-card benefit-${index + 1}`}
              key={title}
            >
              <span className="benefit-icon">
                <Icon size={21} />
              </span>

              <span className="benefit-kicker">
                0{index + 1} / THE GOOD STUFF
              </span>

              <h3>{title}</h3>
              <p>{text}</p>

              <span className="benefit-arrow">
                <ArrowUpRight size={17} />
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Impact() {
  return (
    <section className="impact-section">
      <div className="container impact-inner">
        <div className="impact-copy">
          <Eyebrow>Better, by design</Eyebrow>

          <h2>
            Impact isn’t a number
            <br />
            we need to guess.
          </h2>

          <p>
            It’s the reusable container you bring back, the one our restaurant
            partners sanitize, and the next meal it helps carry. FoodLoop is
            built around that real, repeatable action.
          </p>

          <div className="impact-tag">
            <span className="impact-mark">
              <Recycle size={18} />
            </span>
            Reuse is the point. The loop is the proof.
          </div>
        </div>

        <div className="impact-art">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />

          <span className="orbit-center">
            <Recycle size={56} strokeWidth={1.55} />
          </span>

          <span className="orbit-label label-order">
            <Utensils size={16} /> A meal
          </span>
          <span className="orbit-label label-return">
            <MapPin size={16} /> A return
          </span>
          <span className="orbit-label label-again">
            <Leaf size={16} /> Again
          </span>
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="final-cta">
      <div className="container cta-inner">
        <div>
          <Eyebrow>Start with one return</Eyebrow>

          <h2>
            Make your next meal
            <br />
            part of something <em>good.</em>
          </h2>

          <p>
            Join the FoodLoop campus community. Your first loop starts with
            lunch.
          </p>
        </div>

        <Link to="/signup" className="button button-light">
          Get started <ArrowRight size={18} />
        </Link>

        <span className="cta-decoration">
          <Recycle size={138} strokeWidth={0.75} />
        </span>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-top">
        <Brand />
        <p>Good food. On repeat.</p>

        <a href="#top" className="back-top" aria-label="Back to top">
          <ArrowUpRight size={18} />
        </a>
      </div>

      <div className="container footer-bottom">
        <span>© 2026 FoodLoop by Swiggy</span>
        <span>Thoughtfully made for campus life.</span>
        <a href="#how-it-works">
          How it works <ChevronRight size={14} />
        </a>
      </div>
    </footer>
  );
}

function CollectionPointsSection() {
  const [points, setPoints] = useState<
    { id: number; name: string; active: boolean }[]
  >([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest('/collection-points')
      .then((data) => {
        setPoints(data.filter((point: any) => point.active));
      })
      .catch((error) => {
        console.error('Failed to load collection points:', error);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="benefits-section section-pad">
      <div className="container">
        <div className="section-heading">
          <div>
            <Eyebrow>Find your nearest return spot</Eyebrow>
            <h2>
              Campus <span>collection points.</span>
            </h2>
          </div>
          <p>
            Return your empty FoodLoop container
            <br />
            at any active collection point.
          </p>
        </div>

        {loading ? (
          <p>Loading collection points...</p>
        ) : points.length === 0 ? (
          <p>No active collection points available right now.</p>
        ) : (
          <div className="benefit-grid">
            {points.map((point) => (
              <article className="benefit-card" key={point.id}>
                <span className="benefit-icon">
                  <MapPin size={21} />
                </span>
                <span className="benefit-kicker">ACTIVE RETURN LOCATION</span>
                <h3>{point.name}</h3>
                <p>Drop off your reusable FoodLoop container here.</p>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function LandingPage() {
  return (
    <div className="landing-page">
      <div id="top" />
      <Header />
      <main>
        <Hero />
        <About />
        <HowItWorks />
        <CollectionPointsSection />
        <Benefits />
        <Impact />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

type StudentProfile = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  age: string;
  gender: string;
  college: string;
  campus: string;
  collectionPoint: string;
  studentId?: number;
};

function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="dashboard-page">
        <div
          className="container"
          style={{
            maxWidth: 620,
            paddingTop: 54,
            paddingBottom: 70,
          }}
        >
          <div className="dashboard-panel" style={{ padding: 32 }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <span className="dashboard-panel-icon">
                <Recycle size={22} />
              </span>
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
  const [stage, setStage] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    age: '',
    gender: '',
    college: '',
    campus: '',
    collectionPoint: '',
  });

  const updateProfile = (field: string, value: string) => {
    setProfile(old => ({ ...old, [field]: value }));
  };

  const verifyOtp = () => {
    setError('');

    if (otp !== '123456') {
      setError('Incorrect OTP. Please try again.');
      return;
    }

    setStage(3);
  };

  const saveAccount = async (event: React.FormEvent) => {
  event.preventDefault();
  setError('');

  if (password.length < 8) {
    setError('Password must contain at least 8 characters.');
    return;
  }

  if (password !== confirmPassword) {
    setError('Passwords do not match.');
    return;
  }

  try {
    // Register student in Flask backend
    const result = await apiRequest('/students', {
      method: 'POST',
      body: JSON.stringify({
        name: `${profile.firstName} ${profile.lastName}`,
        email: email,
      }),
    });

    // Save the complete profile locally
    const account = {
      email,
      password,
      ...profile,
      studentId: result.student_id,
    };

    localStorage.setItem(
      'foodloop_account',
      JSON.stringify(account)
    );

    setStage(4);
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : 'Student registration failed. Please try again.'
    );
  }
};

  return (
    <AuthShell>
      {stage === 1 && (
        <>
          <h1 style={{ textAlign: 'center' }}>Create your account</h1>
          <p style={{ textAlign: 'center' }}>
            Start your FoodLoop journey with your email address.
          </p>

          <form
            className="checkout-form"
            onSubmit={e => {
              e.preventDefault();
              setError('');

              if (!email.includes('@')) {
                setError('Enter a valid email address.');
                return;
              }

              setStage(2);
            }}
          >
            <div className="checkout-field">
              <label>Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@college.edu"
              />
            </div>

            <button className="button button-dark checkout-button">
              Continue <ArrowRight size={17} />
            </button>
          </form>
        </>
      )}

      {stage === 2 && (
        <>
          <h1>Verify your email</h1>
          <p>
            Enter the 6-digit code sent to <strong>{email}</strong>.
          </p>

          <div className="checkout-field">
            <label>One-time password</label>
            <input
              value={otp}
              onChange={e => setOtp(e.target.value)}
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter OTP"
            />
          </div>

          <button
            className="button button-dark checkout-button"
            onClick={verifyOtp}
          >
            Verify OTP
          </button>
        </>
      )}

      {stage === 3 && (
        <>
          <h1>Create a password</h1>
          <p>Choose a password for your FoodLoop account.</p>

          <form
            className="checkout-form"
            onSubmit={e => {
              e.preventDefault();

              if (password.length < 8) {
                setError('Use at least 8 characters.');
                return;
              }

              if (password !== confirmPassword) {
                setError('Passwords do not match.');
                return;
              }

              setError('');
              setStage(3.5);
            }}
          >
            <div className="checkout-field">
              <label>Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={e => setPassword(e.target.value)}
              />
            </div>

            <div className="checkout-field">
              <label>Confirm password</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
              />
            </div>

            <button className="button button-dark checkout-button">
              Continue to registration
            </button>
          </form>
        </>
      )}

      {(stage as number) === 3.5 && (
        <>
          <h1>Student registration</h1>
          <p>Tell us a little about yourself and your campus.</p>

          <form className="checkout-form" onSubmit={saveAccount}>
            <div className="checkout-field">
              <label>First name</label>
              <input
                required
                value={profile.firstName}
                onChange={e => updateProfile('firstName', e.target.value)}
              />
            </div>

            <div className="checkout-field">
              <label>Last name</label>
              <input
                required
                value={profile.lastName}
                onChange={e => updateProfile('lastName', e.target.value)}
              />
            </div>

            <div className="checkout-field">
              <label>Phone number</label>
              <input
                required
                type="tel"
                value={profile.phone}
                onChange={e => updateProfile('phone', e.target.value)}
              />
            </div>

            <div className="checkout-field">
              <label>Age</label>
              <input
                required
                type="number"
                min="16"
                max="100"
                value={profile.age}
                onChange={e => updateProfile('age', e.target.value)}
              />
            </div>

            <div className="checkout-field">
              <label>Gender</label>
              <select
                required
                value={profile.gender}
                onChange={e => updateProfile('gender', e.target.value)}
              >
                <option value="">Select gender</option>
                <option>Female</option>
                <option>Male</option>
                <option>Non-binary</option>
                <option>Prefer not to say</option>
              </select>
            </div>

            <div className="checkout-field">
              <label>College name</label>
              <input
                required
                value={profile.college}
                onChange={e => updateProfile('college', e.target.value)}
                placeholder="Enter college name"
              />
            </div>

            <div className="checkout-field">
              <label>College campus</label>
              <input
                required
                value={profile.campus}
                onChange={e => updateProfile('campus', e.target.value)}
                placeholder="Enter campus"
              />
            </div>

            <div className="checkout-field">
              <label>Campus collection point</label>
              <select
                required
                value={profile.collectionPoint}
                onChange={e =>
                  updateProfile('collectionPoint', e.target.value)
                }
              >
                <option value="">Choose collection point</option>
                <option>Main Gate</option>
                <option>Central Food Court</option>
                <option>Library Block</option>
                <option>Student Activity Centre</option>
              </select>
            </div>

            <button className="button button-dark checkout-button">
              Register Account <ArrowRight size={17} />
            </button>
          </form>
        </>
      )}

      {stage === 4 && (
        <div style={{ textAlign: 'center' }}>
          <Check size={42} />
          <h1>Account created!</h1>
          <p>
            Your FoodLoop student account is ready. Sign in using your
            credentials.
          </p>
          <button
            className="button button-dark checkout-button"
            onClick={() => navigate('/signin')}
          >
            Go to Sign In
          </button>
        </div>
      )}

      {error && (
        <p role="alert" style={{ color: '#b42318', marginTop: 14 }}>
          {error}
        </p>
      )}

      {stage !== 4 && (
        <p style={{ textAlign: 'center', marginTop: 22 }}>
          Already have an account?{' '}
          <Link className="text-link green-link" to="/signin">
            Sign in
          </Link>
        </p>
      )}
    </AuthShell>
  );
}

function SignInPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  return (
    <AuthShell>
      <h1 style={{ textAlign: 'center' }}>Sign in to your account</h1>
      <p style={{ textAlign: 'center' }}>
        Use your registered credentials to continue.
      </p>

      <form
        className="checkout-form"
        onSubmit={e => {
          e.preventDefault();

          const account = JSON.parse(
            localStorage.getItem('foodloop_account') || 'null'
          ) as StudentProfile | null;

          if (
            !account ||
            account.email.toLowerCase() !== email.toLowerCase() ||
            account.password !== password
          ) {
            setError('Email or password is incorrect. Please try again.');
            return;
          }

          localStorage.setItem('foodloop_session', 'true');
          navigate('/dashboard');
        }}
      >
        <div className="checkout-field">
          <label>Email address</label>
          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@college.edu"
          />
        </div>

        <div className="checkout-field">
          <label>Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>

        <div style={{ textAlign: 'right' }}>
          <Link className="text-link green-link" to="/forgot-password">
            Forgot Password?
          </Link>
        </div>

        <button className="button button-dark checkout-button">
          Sign In <ArrowRight size={17} />
        </button>
      </form>

      {error && (
        <p role="alert" style={{ color: '#b42318' }}>
          {error}
        </p>
      )}

      <p style={{ textAlign: 'center', marginTop: 22 }}>
        New to FoodLoop?{' '}
        <Link className="text-link green-link" to="/signup">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [stage, setStage] = useState(1);
  const [error, setError] = useState('');

  return (
    <AuthShell>
      <h1>Reset your password</h1>

      {stage === 1 && (
        <form
          className="checkout-form"
          onSubmit={e => {
            e.preventDefault();

            const account = JSON.parse(
              localStorage.getItem('foodloop_account') || 'null'
            ) as StudentProfile | null;

            if (
              !account ||
              account.email.toLowerCase() !== email.toLowerCase()
            ) {
              setError('No account found with this email address.');
              return;
            }

            setError('');
            setStage(2);
          }}
        >
          <p>Enter your registered email address to receive a reset OTP.</p>

          <div className="checkout-field">
            <label>Registered email</label>
            <input
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
            />
          </div>

          <button className="button button-dark checkout-button">
            Send OTP
          </button>
        </form>
      )}

      {stage === 2 && (
        <>
          <p>Enter the 6-digit OTP sent to {email}.</p>

          <div className="checkout-field">
            <label>OTP</label>
            <input
              value={otp}
              onChange={e => setOtp(e.target.value)}
              inputMode="numeric"
              maxLength={6}
            />
          </div>

          <button
            className="button button-dark checkout-button"
            onClick={() => {
              if (otp === '123456') {
                setError('');
                setStage(3);
              } else {
                setError('Incorrect OTP.');
              }
            }}
          >
            Verify OTP
          </button>
        </>
      )}

      {stage === 3 && (
        <form
          className="checkout-form"
          onSubmit={e => {
            e.preventDefault();

            if (password.length < 8 || password !== confirm) {
              setError(
                'Passwords must match and contain at least 8 characters.'
              );
              return;
            }

            const account = JSON.parse(
              localStorage.getItem('foodloop_account') || 'null'
            ) as StudentProfile;

            account.password = password;

            localStorage.setItem(
              'foodloop_account',
              JSON.stringify(account)
            );

            navigate('/signin');
          }}
        >
          <div className="checkout-field">
            <label>New password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={e => setPassword(e.target.value)}
            />
          </div>

          <div className="checkout-field">
            <label>Confirm new password</label>
            <input
              type="password"
              required
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
            />
          </div>

          <button className="button button-dark checkout-button">
            Update Password
          </button>
        </form>
      )}

      {error && <p style={{ color: '#b42318' }}>{error}</p>}

      <Link to="/signin" className="text-link green-link">
        Back to sign in
      </Link>
    </AuthShell>
  );
}

function MetricCard({
  title,
  icon: Icon,
  text,
  value,
}: {
  title: string;
  icon: typeof WalletCards;
  text: string;
  value: string | number;
}) {
  return (
    <article className="dashboard-card">
      <div className="dash-card-head">
        <span>{title}</span>
        <Icon size={19} />
      </div>
      <div className="no-data">{value}</div>
      <p>{text}</p>
    </article>
  );
}

function DashboardPage() {
  const navigate = useNavigate();

  const [restaurant, setRestaurant] = useState('Campus Cafe');
  const [meal, setMeal] = useState('Veg Rice Bowl');
  const [orderPlaced, setOrderPlaced] = useState(false);

  const [scannerActive, setScannerActive] = useState(false);
  const [scanMessage, setScanMessage] = useState('');

  const [rewardPoints, setRewardPoints] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [totalRedeemed, setTotalRedeemed] = useState(0);
  const [returnedContainers, setReturnedContainers] = useState(0);

  const [transactions, setTransactions] = useState<string[]>([]);
  const [redeemedRewards, setRedeemedRewards] = useState<string[]>([]);
  const [notice, setNotice] = useState('');

  const [cart, setCart] = useState<
    { name: string; price: number; qty: number }[]
  >([]);

  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [orderMessage, setOrderMessage] = useState('');

  const [returnHistory, setReturnHistory] = useState<
    { id: string; date: string; points: number }[]
  >([]);

  const student = JSON.parse(
    localStorage.getItem('foodloop_account') || 'null'
  ) as StudentProfile | null;

  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const itemTotal = cart.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  const packagingFee = cartCount > 0 ? 10 : 0;
  const deliveryFee = cartCount > 0 ? 20 : 0;
  const orderTotal = itemTotal + packagingFee + deliveryFee;

  const addToCart = (name: string, price: number) => {
    setCart(old =>
      old.some(item => item.name === name)
        ? old.map(item =>
            item.name === name
              ? { ...item, qty: item.qty + 1 }
              : item
          )
        : [...old, { name, price, qty: 1 }]
    );

    setOrderMessage('');
  };

  const changeQuantity = (name: string, delta: number) => {
    setCart(old =>
      old
        .map(item =>
          item.name === name
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter(item => item.qty > 0)
    );
  };

  const placeFoodOrder = () => {
    if (!cart.length) {
      setOrderMessage('Add at least one menu item to your cart.');
      return;
    }

    setOrderPlaced(true);

    setOrderMessage(
      `Demo order placed. Payment method: ${paymentMethod}. Total: ₹${orderTotal}.`
    );

    setCart([]);
  };

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scannedCodes = useRef<Set<string>>(new Set());

  const startQrScanner = async () => {
    setScanMessage('');
    setNotice('');

    const scanner = new Html5Qrcode('foodloop-qr-reader');
    scannerRef.current = scanner;

    try {
      await scanner.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },

        async (decodedText) => {
          await scanner.stop();
          await scanner.clear();

          scannerRef.current = null;
          setScannerActive(false);
          setScanMessage('Checking container with FoodLoop server...');

          try {
            // Verify the scanned container
            const verified = await apiRequest(
              `/containers/verify/${encodeURIComponent(decodedText)}`
            );

            if (!verified.valid) {
              throw new Error('Invalid container QR code.');
            }

            // Find the student's active collection point
            const points = await apiRequest('/collection-points');
            const point = points.find(
              (p: any) =>
                p.active && p.name === student?.collectionPoint
            );

            if (!point) {
              throw new Error('Your selected collection point is unavailable.');
            }

            // Mark container as returned in the backend
            await apiRequest(
              `/containers/${encodeURIComponent(decodedText)}/status`,
              {
                method: 'PUT',
                body: JSON.stringify({
                  status: 'Returned',
                  point_id: point.id,
                }),
              }
            );

            // Award points only after backend confirms return
            setRewardPoints(value => value + 50);
            setTotalEarned(value => value + 50);
            setReturnedContainers(value => value + 1);

            setReturnHistory(items => [
              {
                id: decodedText,
                date: new Date().toLocaleString(),
                points: 50,
              },
              ...items,
            ]);

            setTransactions(items => [
              '+50 points · Verified container return',
              ...items,
            ]);

            setScanMessage(`Container ${decodedText} successfully returned!`);
          } catch (error) {
            setScanMessage(
              error instanceof Error ? error.message : 'Container return failed.'
            );
          }
        },

        () => {}
      );

      setScannerActive(true);
    } catch (error) {
      console.error('QR Scanner error:', error);

      setScanMessage(
        'Unable to access camera. Please allow camera permission and try again.'
      );

      scannerRef.current = null;
      setScannerActive(false);
    }
  };

  const stopQrScanner = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        await scannerRef.current.clear();
      } catch (error) {
        console.error('Error stopping scanner:', error);
      }

      scannerRef.current = null;
    }

    setScannerActive(false);
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current
          .stop()
          .then(() => scannerRef.current?.clear())
          .catch(() => {});
      }
    };
  }, []);

  const redeemReward = (reward: typeof rewardOptions[number]) => {
    if (rewardPoints < reward.points) {
      setNotice(
        `You need ${reward.points - rewardPoints} more points to redeem ${reward.title}.`
      );
      return;
    }

    setRewardPoints(points => points - reward.points);
    setTotalRedeemed(points => points + reward.points);

    setRedeemedRewards(items => [...items, reward.title]);

    setTransactions(items => [
      `-${reward.points} points · ${reward.title}`,
      ...items,
    ]);

    setNotice(`${reward.title} redeemed successfully!`);
  };

  const achievements = [
    {
      title: 'First Return',
      description: 'Return your first container.',
      unlocked: returnedContainers >= 1,
      icon: Recycle,
    },
    {
      title: 'Eco Starter',
      description: 'Complete 5 container returns.',
      unlocked: returnedContainers >= 5,
      icon: Leaf,
    },
    {
      title: 'Green Champion',
      description: 'Complete 10 container returns.',
      unlocked: returnedContainers >= 10,
      icon: Trophy,
    },
  ];

  return (
    <>
      <div id="top" />
      <Header />

      <main className="dashboard-page">
        <div className="container dashboard-container">

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <Link to="/" className="back-link">
              <ArrowRight size={16} /> Back to FoodLoop
            </Link>

            <button
              className="reward-redeem-button"
              onClick={() => {
                localStorage.removeItem('foodloop_session');
                navigate('/signin');
              }}
            >
              Sign Out
            </button>
          </div>

          <div className="dashboard-title">
            <Eyebrow>Your campus, your loop</Eyebrow>
            <h1>A little good<br /><span>goes around.</span></h1>
            <p>
              Welcome{student ? `, ${student.firstName}` : ''}!
              Your FoodLoop student dashboard — one place to see what’s next.
            </p>
          </div>

          <div className="preview-banner">
            <span className="preview-dot" />
            <div>
              <strong>FoodLoop Demo</strong>
              <span>Explore your reusable packaging experience.</span>
            </div>
          </div>

          <nav className="dashboard-nav" aria-label="Student dashboard">
            <span className="dash-nav-label">YOUR FOODLOOP</span>
            {dashboardLinks.map(({ id, label, icon: Icon }) => (
              <a className="dash-nav-link" href={`#${id}`} key={id}>
                <Icon size={16} />
                {label}
                <ChevronRight size={14} />
              </a>
            ))}
          </nav>

          <div className="dashboard-grid">
            <MetricCard
              title="REWARD POINTS"
              icon={WalletCards}
              text="Your available FoodLoop points."
              value={rewardPoints}
            />
            <MetricCard
              title="ACTIVE ORDERS"
              icon={ShoppingBag}
              text="Your FoodLoop demo orders."
              value={orderPlaced ? 1 : 0}
            />
            <MetricCard
              title="CONTAINERS RETURNED"
              icon={Recycle}
              text="Successful returns in this demo."
              value={returnedContainers}
            />
          </div>

          <section className="dashboard-panels">

            {/* FOOD MENU AND ORDER */}
            <article id="menu-order" className="dashboard-panel checkout-panel">
              <span className="dashboard-panel-icon"><Utensils size={19} /></span>
              <span className="benefit-kicker">01 / CAMPUS MENU</span>
              <h2>Order from the menu</h2>
              <p>Choose your meal and add it to your cart. Prices are demo values.</p>

              <div className="reward-list">
                {menuItems.map(item => (
                  <div className="reward-option" key={item.name}>
                    <span className="reward-option-icon"><Utensils size={20} /></span>
                    <div className="reward-option-info">
                      <strong>{item.name}</strong>
                      <p>{item.description}</p>
                      <span>₹{item.price}</span>
                    </div>
                    <button
                      className="reward-redeem-button"
                      onClick={() => addToCart(item.name, item.price)}
                    >
                      Add
                    </button>
                  </div>
                ))}
              </div>

              <h3 style={{ marginTop: 24 }}>Your cart ({cartCount})</h3>

              {cart.length === 0 ? (
                <p>Your cart is empty.</p>
              ) : (
                cart.map(item => (
                  <div
                    className="transaction-row"
                    key={item.name}
                    style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}
                  >
                    <span>{item.name} · ₹{item.price}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <button onClick={() => changeQuantity(item.name, -1)}>−</button>
                      <strong>{item.qty}</strong>
                      <button onClick={() => changeQuantity(item.name, 1)}>+</button>
                    </div>
                  </div>
                ))
              )}

              <div className="wallet-history">
                <h3>Order price details</h3>
                <div className="transaction-row">Item total: ₹{itemTotal}</div>
                <div className="transaction-row">Reusable packaging: ₹{packagingFee}</div>
                <div className="transaction-row">Delivery fee: ₹{deliveryFee}</div>
                <strong style={{ display: 'block', marginTop: 10 }}>
                  Total payable: ₹{orderTotal}
                </strong>
              </div>

              <div className="checkout-field" style={{ marginTop: 18 }}>
                <label htmlFor="payment-method">Payment method</label>
                <select
                  id="payment-method"
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                >
                  <option>Cash on Delivery</option>
                  <option>Online Payment</option>
                </select>
              </div>

              <button
                className="button button-dark checkout-button"
                onClick={placeFoodOrder}
              >
                Place Order · ₹{orderTotal}
              </button>

              {orderMessage && (
                <div className="order-success">
                  <div>
                    <strong>Order update</strong>
                    <p>{orderMessage}</p>
                  </div>
                </div>
              )}
            </article>

            {/* CHECKOUT */}
            <article id="checkout" className="dashboard-panel checkout-panel">
              <span className="dashboard-panel-icon"><ShoppingBag size={19} /></span>
              <span className="benefit-kicker">02 / CHECKOUT</span>
              <h2>Order your meal</h2>
              <p>Select your restaurant and meal to place a demo order.</p>

              <div className="checkout-form">
                <div className="checkout-field">
                  <label htmlFor="restaurant">Choose restaurant</label>
                  <select
                    id="restaurant"
                    value={restaurant}
                    onChange={e => {
                      setRestaurant(e.target.value);
                      setOrderPlaced(false);
                    }}
                  >
                    <option>Campus Cafe</option>
                    <option>Green Bowl Kitchen</option>
                    <option>Food Court Express</option>
                  </select>
                </div>

                <div className="checkout-field">
                  <label htmlFor="meal">Choose your meal</label>
                  <select
                    id="meal"
                    value={meal}
                    onChange={e => {
                      setMeal(e.target.value);
                      setOrderPlaced(false);
                    }}
                  >
                    <option>Veg Rice Bowl</option>
                    <option>Paneer Wrap</option>
                    <option>Classic Sandwich</option>
                    <option>Fresh Salad Bowl</option>
                  </select>
                </div>
              </div>

              <div className="packaging-info">
                <Recycle size={18} />
                <div>
                  <strong>Reusable FoodLoop packaging</strong>
                  <span>Your meal comes in a reusable container.</span>
                </div>
              </div>

              <button
                className="button button-dark checkout-button"
                onClick={() => setOrderPlaced(true)}
              >
                Place demo order <ArrowRight size={17} />
              </button>

              {orderPlaced && (
                <div className="order-success">
                  <span className="success-icon"><Check size={20} /></span>
                  <div>
                    <strong>Order placed successfully!</strong>
                    <p>{meal} from {restaurant}</p>
                    <span>
                      Your meal will be served in a reusable FoodLoop container.
                    </span>
                  </div>
                </div>
              )}
            </article>

            {/* RETURN CONTAINER */}
            <article id="return-container" className="dashboard-panel">
              <span className="dashboard-panel-icon"><Recycle size={19} /></span>
              <span className="benefit-kicker">03 / RETURN CONTAINER</span>
              <h2>Return a container</h2>
              <p>
                Scan the QR code on your FoodLoop container to complete your return.
              </p>

              <div
                id="foodloop-qr-reader"
                style={{ width: '100%', marginTop: 15 }}
              />

              {!scannerActive ? (
                <button
                  className="button button-dark checkout-button"
                  onClick={startQrScanner}
                >
                  <Recycle size={17} /> Scan QR Code
                </button>
              ) : (
                <button
                  className="button button-dark checkout-button"
                  onClick={stopQrScanner}
                >
                  Stop Scanner
                </button>
              )}

              {scanMessage && (
                <div className="order-success" style={{ marginTop: 15 }}>
                  <span className="success-icon"><Check size={20} /></span>
                  <div>
                    <strong>Return scan result</strong>
                    <p>{scanMessage}</p>
                    <span>Demo reward: 50 points for a new QR code.</span>
                  </div>
                </div>
              )}
            </article>

            {/* FOODLOOP WALLET */}
            <article id="rewards" className="dashboard-panel">
              <span className="dashboard-panel-icon"><WalletCards size={19} /></span>
              <span className="benefit-kicker">04 / FOODLOOP WALLET</span>
              <h2>Your rewards wallet</h2>
              <p>Your points balance and reward activity, all in one place.</p>

              <div className="wallet-balance">
                <span>AVAILABLE BALANCE</span>
                <div className="wallet-points">
                  {rewardPoints} <small>pts</small>
                </div>
                <span className="wallet-caption">
                  Keep returning containers to earn more.
                </span>
              </div>

              <div className="wallet-stats">
                <div>
                  <strong>{totalEarned}</strong>
                  <span>Total earned</span>
                </div>
                <div>
                  <strong>{totalRedeemed}</strong>
                  <span>Total redeemed</span>
                </div>
              </div>

              <div className="wallet-history">
                <h3><History size={16} /> Recent activity</h3>
                {transactions.length === 0 ? (
                  <p>No transactions yet. Return a container to get started!</p>
                ) : (
                  transactions.slice(0, 5).map((item, index) => (
                    <div className="transaction-row" key={`${item}-${index}`}>
                      <span>{item}</span>
                    </div>
                  ))
                )}
              </div>
            </article>

            {/* REDEEM REWARDS */}
            <article className="dashboard-panel">
              <span className="dashboard-panel-icon"><Gift size={19} /></span>
              <span className="benefit-kicker">05 / REDEEM REWARDS</span>
              <h2>Choose your reward</h2>
              <p>Use your earned points to unlock exciting campus food offers.</p>

              {notice && (
                <div className="reward-notice" role="status">{notice}</div>
              )}

              <div className="reward-list">
                {rewardOptions.map(({ id, title, description, points, icon: Icon }) => {
                  const redeemed = redeemedRewards.includes(title);
                  const canRedeem = rewardPoints >= points;

                  return (
                    <div className="reward-option" key={id}>
                      <span className="reward-option-icon"><Icon size={20} /></span>
                      <div className="reward-option-info">
                        <strong>{title}</strong>
                        <p>{description}</p>
                        <span>{points} points</span>
                      </div>
                      <button
                        className="reward-redeem-button"
                        disabled={!canRedeem}
                        onClick={() => redeemReward(rewardOptions[id - 1])}
                      >
                        {redeemed ? 'Redeem again' : canRedeem ? 'Redeem' : <><Lock size={12} /> Locked</>}
                      </button>
                    </div>
                  );
                })}
              </div>
            </article>

            {/* GREEN ACHIEVEMENTS */}
            <article className="dashboard-panel">
              <span className="dashboard-panel-icon"><Trophy size={19} /></span>
              <span className="benefit-kicker">06 / GREEN ACHIEVEMENTS</span>
              <h2>Your green milestones</h2>
              <p>Every return brings you closer to becoming a FoodLoop champion.</p>

              <div className="achievement-list">
                {achievements.map(({ title, description, unlocked }) => {
                  const target =
                    title === 'First Return' ? 1 :
                    title === 'Eco Starter' ? 5 : 10;

                  const progress = Math.min(returnedContainers, target);

                  const badgeImage =
                    title === 'First Return'
                      ? 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/267b.png'
                      : title === 'Eco Starter'
                      ? 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f331.png'
                      : 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72/1f3c6.png';

                  return (
                    <div
                      className={`achievement-item ${unlocked ? 'unlocked' : 'locked'}`}
                      key={title}
                    >
                      <span className="achievement-icon">
                        <img src={badgeImage} alt={`${title} badge`} />
                        {!unlocked && (
                          <span className="badge-lock">
                            <Lock size={13} />
                          </span>
                        )}
                      </span>

                      <div className="achievement-details">
                        <div className="achievement-heading">
                          <strong>{title}</strong>
                          <span>{unlocked ? 'Unlocked' : `${progress}/${target}`}</span>
                        </div>
                        <p>{description}</p>
                        <div className="achievement-progress">
                          <span style={{ width: `${(progress / target) * 100}%` }} />
                        </div>
                      </div>

                      {unlocked && <Check size={17} className="achievement-check" />}
                    </div>
                  );
                })}
              </div>

              <span className="preview-state">
                {achievements.filter(item => item.unlocked).length} of 3 achievements unlocked
              </span>
            </article>

            {/* ASSIGNED CONTAINER */}
            <article id="assigned-container" className="dashboard-panel">
              <span className="dashboard-panel-icon"><Box size={19} /></span>
              <span className="benefit-kicker">07 / MY CONTAINER</span>
              <h2>Assigned container details</h2>
              <p>Your reusable packaging information.</p>

              <div className="wallet-balance">
                <span>DEMO CONTAINER ID</span>
                <div className="wallet-points" style={{ fontSize: 25 }}>
                  FL-CON-001
                </div>
                <span className="wallet-caption">
                  Status: {returnedContainers > 0 ? 'Return recorded in demo' : 'Assigned to you'}
                </span>
              </div>

              <div className="transaction-row">
                Student: {student ? `${student.firstName} ${student.lastName}` : 'Demo student'}
              </div>
              <div className="transaction-row">
                Campus: {student?.campus || 'Your registered campus'}
              </div>
            </article>

            {/* RETURN INSTRUCTIONS */}
            <article id="return-instructions" className="dashboard-panel">
              <span className="dashboard-panel-icon"><MapPin size={19} /></span>
              <span className="benefit-kicker">08 / RETURN GUIDE</span>
              <h2>How to return your container</h2>
              <p>Follow these steps after finishing your meal.</p>

              <ol style={{ paddingLeft: 20, lineHeight: 1.9 }}>
                <li>Empty the reusable container.</li>
                <li>Keep the QR label visible and undamaged.</li>
                <li>Visit your assigned campus collection point.</li>
                <li>Scan the QR code using the Return Container section.</li>
                <li>Wait for return confirmation and reward points.</li>
              </ol>

              <div className="packaging-info">
                <MapPin size={18} />
                <div>
                  <strong>{student?.collectionPoint || 'Central Food Court'}</strong>
                  <span>Your selected campus collection point.</span>
                </div>
              </div>
            </article>

            {/* RETURN HISTORY */}
            <article id="return-history" className="dashboard-panel">
              <span className="dashboard-panel-icon"><History size={19} /></span>
              <span className="benefit-kicker">09 / RETURN HISTORY</span>
              <h2>Your container returns</h2>
              <p>Track the containers you have returned.</p>

              {returnHistory.length === 0 ? (
                <p>No returns recorded yet. Scan a container QR code to get started.</p>
              ) : (
                returnHistory.map((item, index) => (
                  <div className="transaction-row" key={`${item.id}-${index}`}>
                    <strong>{item.id}</strong>
                    <p>{item.date}</p>
                    <span>Returned · +{item.points} points</span>
                  </div>
                ))
              )}
            </article>

            {/* IMPACT */}
            <article id="impact" className="dashboard-panel">
              <span className="dashboard-panel-icon"><Leaf size={19} /></span>
              <span className="benefit-kicker">10 / YOUR IMPACT</span>
              <h2>Impact, one loop at a time</h2>
              <p>Your returns help keep reusable packaging in circulation.</p>
              <div className="no-data">{returnedContainers}</div>
              <span className="preview-state">Containers returned in this demo.</span>
            </article>

          </section>

          <section className="dashboard-next">
            <div className="next-icon"><MapPin size={21} /></div>
            <div>
              <span className="benefit-kicker">READY WHEN YOUR CAMPUS IS</span>
              <h2>Your next step? Spot a collection point.</h2>
              <p>Return your empty container at a designated campus collection point.</p>
            </div>
            <Link to="/#how-it-works" className="text-link">
              How it works <ArrowUpRight size={16} />
            </Link>
          </section>

          <div className="dashboard-footnote">
            <ShieldCheck size={16} />
            QR validation, wallet and rewards are frontend features. Backend integration will come next.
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
    if (localStorage.getItem('foodloop_session') !== 'true') {
      navigate('/signin');
    }
  }, [navigate]);

  if (localStorage.getItem('foodloop_session') !== 'true') {
    return null;
  }

  return <DashboardPage />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/dashboard" element={<ProtectedDashboard />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </BrowserRouter>
  );
}