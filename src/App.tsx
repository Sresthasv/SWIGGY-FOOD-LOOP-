import AdminPage from './features/returns/AdminPage';
import { useState, useRef, useEffect } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { apiRequest } from './api';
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
          onClick={() => setOpen(value => !value)}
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
          when you are done, earn rewards, and help reduce packaging waste.
        </p>
        <div className="hero-actions">
          <Link to="/signup" className="button button-dark">
            Join the loop <ArrowUpRight size={17} />
          </Link>
          <a href="#how-it-works" className="text-link">
            See how it works <ArrowDownRight size={17} />
          </a>
        </div>
      </div>

      <div className="hero-visual reveal">
        <div className="hero-image-wrap">
          <img
            src="https://images.unsplash.com/photo-1547592180-85f173990554?w=1000&auto=format&fit=crop&q=85"
            alt="Fresh meal served in a reusable container"
          />
        </div>
        <div className="hero-sticker">
          <Recycle size={22} />
          <span>Return. Reuse.<br />Repeat.</span>
        </div>
        <div className="hero-note">
          <span className="hero-note-dot" />
          A little good goes around.
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="about-section section-pad">
      <div className="container about-grid">
        <div>
          <Eyebrow>What is FoodLoop?</Eyebrow>
          <h2>
            A smarter way to
            <br />
            <span>serve every meal.</span>
          </h2>
        </div>
        <div className="about-copy">
          <p>
            FoodLoop is a reusable food-packaging system designed for campus
            communities. Students receive meals in reusable containers and
            return them through designated collection points.
          </p>
          <p>
            The containers can then be cleaned and circulated again, helping
            reduce single-use packaging waste without making everyday meals
            complicated.
          </p>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="how-section section-pad">
      <div className="container">
        <div className="section-heading">
          <Eyebrow>Simple by design</Eyebrow>
          <h2>
            Four steps.
            <br />
            <span>One better loop.</span>
          </h2>
        </div>

        <div className="steps-grid">
          {steps.map(step => {
            const Icon = step.icon;

            return (
              <article className="step-card" key={step.n}>
                <div className="step-top">
                  <span>{step.n}</span>
                  <Icon size={23} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Benefits() {
  return (
    <section id="benefits" className="benefits-section section-pad">
      <div className="container">
        <div className="section-heading">
          <Eyebrow>Why join the loop?</Eyebrow>
          <h2>
            Good for your day.
            <br />
            <span>Better for the planet.</span>
          </h2>
        </div>

        <div className="benefits-grid">
          {benefits.map(({ icon: Icon, title, text }) => (
            <article className="benefit-card" key={title}>
              <div className="benefit-icon">
                <Icon size={23} />
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Impact() {
  return (
    <section className="impact-section section-pad">
      <div className="container impact-grid">
        <div>
          <Eyebrow>Small action, shared impact</Eyebrow>
          <h2>
            Every return
            <br />
            <span>keeps good going.</span>
          </h2>
        </div>
        <p>
          Reusable packaging works when everyone is part of the loop. Return
          your container at a campus collection point and help make reuse a
          normal part of campus life.
        </p>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="final-cta section-pad">
      <div className="container final-cta-inner">
        <Eyebrow>Ready to make a difference?</Eyebrow>
        <h2>
          Your next meal
          <br />
          can do more.
        </h2>
        <Link to="/signup" className="button button-light">
          Get started <ArrowUpRight size={17} />
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <Brand />
        <p>Return. Reuse. Repeat.</p>
        <span>© {new Date().getFullYear()} FoodLoop. Built for campus communities.</span>
      </div>
    </footer>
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
  containerCode?: string;
  qrUrl?: string;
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
  const [loading, setLoading] = useState(false);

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
    setProfile(old => ({
      ...old,
      [field]: value,
    }));
  };

  const verifyOtp = () => {
    setError('');

    // Demo OTP verification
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

    if (!profile.phone.trim() || !profile.firstName.trim()) {
      setError('Please complete all required details.');
      return;
    }

    setLoading(true);

    try {
      // Register student in Flask backend
      const response = await apiRequest('/students', {
        method: 'POST',
        body: JSON.stringify({
          name: `${profile.firstName.trim()} ${profile.lastName.trim()}`,
          email: email.trim().toLowerCase(),
        }),
      });

      const account: StudentProfile = {
        email: email.trim().toLowerCase(),
        password,
        ...profile,
        studentId: response.student_id,
      };

      // Save account details locally for demo login
      localStorage.setItem(
        'foodloop_account',
        JSON.stringify(account)
      );

      setStage(4);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Registration failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      {stage === 1 && (
        <>
          <h1 style={{ textAlign: 'center' }}>
            Create your account
          </h1>

          <p style={{ textAlign: 'center' }}>
            Start your FoodLoop journey with your email address.
          </p>

          <form
            className="checkout-form"
            onSubmit={event => {
              event.preventDefault();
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
                onChange={event => setEmail(event.target.value)}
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
              onChange={event => setOtp(event.target.value)}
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
            onSubmit={event => {
              event.preventDefault();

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
                onChange={event => setPassword(event.target.value)}
              />
            </div>

            <div className="checkout-field">
              <label>Confirm password</label>

              <input
                type="password"
                required
                value={confirmPassword}
                onChange={event =>
                  setConfirmPassword(event.target.value)
                }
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
                onChange={event =>
                  updateProfile('firstName', event.target.value)
                }
              />
            </div>

            <div className="checkout-field">
              <label>Last name</label>

              <input
                required
                value={profile.lastName}
                onChange={event =>
                  updateProfile('lastName', event.target.value)
                }
              />
            </div>

            <div className="checkout-field">
              <label>Phone number</label>

              <input
                required
                type="tel"
                value={profile.phone}
                onChange={event =>
                  updateProfile('phone', event.target.value)
                }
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
                onChange={event =>
                  updateProfile('age', event.target.value)
                }
              />
            </div>

            <div className="checkout-field">
              <label>Gender</label>

              <select
                required
                value={profile.gender}
                onChange={event =>
                  updateProfile('gender', event.target.value)
                }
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
                onChange={event =>
                  updateProfile('college', event.target.value)
                }
                placeholder="Enter college name"
              />
            </div>

            <div className="checkout-field">
              <label>College campus</label>

              <input
                required
                value={profile.campus}
                onChange={event =>
                  updateProfile('campus', event.target.value)
                }
                placeholder="Enter campus"
              />
            </div>

            <div className="checkout-field">
              <label>Campus collection point</label>

              <select
                required
                value={profile.collectionPoint}
                onChange={event =>
                  updateProfile('collectionPoint', event.target.value)
                }
              >
                <option value="">Choose collection point</option>
                <option>Main Gate</option>
                <option>Central Food Court</option>
                <option>Library Block</option>
                <option>Student Activity Centre</option>
              </select>
            </div>

            <button
              className="button button-dark checkout-button"
              disabled={loading}
            >
              {loading ? 'Registering...' : 'Register Account'}
              {!loading && <ArrowRight size={17} />}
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
        <p
          role="alert"
          style={{ color: '#b42318', marginTop: 14 }}
        >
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
  
  const [orderPlaced, setOrderPlaced] = useState(false);

  const [scannerActive, setScannerActive] = useState(false);
  const [scanMessage, setScanMessage] = useState('');

  const [rewardPoints, setRewardPoints] = useState(0);
  const [totalEarned, setTotalEarned] = useState(0);
  const [totalRedeemed, setTotalRedeemed] = useState(0);
  const [returnedContainers, setReturnedContainers] = useState(0);

  const [containerCode, setContainerCode] = useState('');
  const [containerStatus, setContainerStatus] = useState('Not Assigned');
  const [containerLoading, setContainerLoading] = useState(false);
  const [containerError, setContainerError] = useState('');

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

  // Issue a container through Flask backend
  const issueContainer = async () => {
    if (!student?.studentId) {
      setContainerError(
        'Student record not found. Please sign out and sign in again, or register again if needed.'
      );
      return;
    }

    if (containerCode) {
      setContainerError(
        'A container is already assigned to this account.'
      );
      return;
    }

    try {
      setContainerLoading(true);
      setContainerError('');

      const result = await apiRequest('/containers/issue', {
        method: 'POST',
        body: JSON.stringify({
          student_id: student.studentId,
        }),
      });

      const updatedAccount = {
        ...student,
        containerCode: result.container_code,
        qrUrl:
          result.qr_url ||
          `http://127.0.0.1:5000${result.qr_code}`,
      };

      localStorage.setItem(
        'foodloop_account',
        JSON.stringify(updatedAccount)
      );

      setContainerCode(result.container_code);
      setContainerStatus(result.status || 'Issued');
    } catch (error) {
      setContainerError(
        error instanceof Error
          ? error.message
          : 'Container could not be issued.'
      );
    } finally {
      setContainerLoading(false);
    }
  };

 useEffect(() => {
  const loadContainer = async () => {
    if (!student?.studentId) return;

    try {
      const containers = await apiRequest(
        `/students/${student.studentId}/containers`
      );

      if (containers && containers.length > 0) {
        const latestContainer = containers[containers.length - 1];

        setContainerCode(latestContainer.container_code);
        setContainerStatus(latestContainer.status);

        const updatedAccount = {
          ...student,
          containerCode: latestContainer.container_code,
          qrUrl: latestContainer.qr_url,
        };

        localStorage.setItem(
          'foodloop_account',
          JSON.stringify(updatedAccount)
        );
      }
    } catch (error) {
      console.error('Could not load container:', error);
    }
  };

  loadContainer();
}, [student?.studentId]);

  // QR scanner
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

        async decodedText => {
          await scanner.stop();
          await scanner.clear();

          scannerRef.current = null;
          setScannerActive(false);

          const scannedCode = decodedText.trim();

          if (scannedCodes.current.has(scannedCode)) {
            setScanMessage(
              'This container has already been scanned in this session.'
            );
            return;
          }

          try {
            const verification = await apiRequest(
              `/containers/verify/${encodeURIComponent(scannedCode)}`
            );

            if (!verification?.valid) {
              setScanMessage(
                verification?.message || 'This QR code is not valid.'
              );
              return;
            }

            if (verification.status === 'Returned') {
              setScanMessage(
                'This container has already been returned.'
              );
              return;
            }

            await apiRequest(
              `/containers/${encodeURIComponent(scannedCode)}/status`,
              {
                method: 'PUT',
                body: JSON.stringify({ status: 'Returned' }),
              }
            );

            scannedCodes.current.add(scannedCode);

            setScanMessage(
              `Container ${scannedCode} returned successfully!`
            );

            setContainerStatus('Returned');
            setRewardPoints(points => points + 50);
            setTotalEarned(points => points + 50);
            setReturnedContainers(count => count + 1);

            setReturnHistory(items => [
              {
                id: scannedCode,
                date: new Date().toLocaleString(),
                points: 50,
              },
              ...items,
            ]);

            setTransactions(items => [
              '+50 points · Container return',
              ...items,
            ]);
          } catch (error) {
            setScanMessage(
              error instanceof Error
                ? error.message
                : 'Could not verify this QR code with the server.'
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

  return (    <div className="dashboard-page">
      <Header />

      <main className="container section-pad">
        <div className="dashboard-heading">
          <div>
            <Eyebrow>Student dashboard</Eyebrow>
            <h1>
              Welcome back,{' '}
              {student?.firstName || 'Student'}!
            </h1>
            <p>Manage your orders, containers and rewards.</p>
          </div>

          <button
            className="button button-dark"
            onClick={() => {
              localStorage.removeItem('foodloop_session');
              navigate('/signin');
            }}
          >
            Sign Out
          </button>
        </div>

        {notice && (
          <div className="dashboard-notice">
            {notice}
            <button onClick={() => setNotice('')}>
              <X size={16} />
            </button>
          </div>
        )}

        <div className="dashboard-grid">
          <MetricCard
            title="Available points"
            icon={WalletCards}
            value={rewardPoints}
            text="Points available to redeem"
          />

          <MetricCard
            title="Containers returned"
            icon={Recycle}
            value={returnedContainers}
            text="Successful returns"
          />

          <MetricCard
            title="Points earned"
            icon={Trophy}
            value={totalEarned}
            text="Total points collected"
          />

          <MetricCard
            title="Points redeemed"
            icon={Gift}
            value={totalRedeemed}
            text="Points used for rewards"
          />
        </div>

        <section className="dashboard-panel">
          <div className="dashboard-section-heading">
            <div>
              <Eyebrow>Your FoodLoop profile</Eyebrow>
              <h2>Student details</h2>
            </div>
          </div>

          <div className="profile-details">
            <p>
              <strong>Name:</strong>{' '}
              {student?.firstName} {student?.lastName}
            </p>

            <p>
              <strong>Email:</strong> {student?.email}
            </p>

            <p>
              <strong>College:</strong> {student?.college}
            </p>

            <p>
              <strong>Campus:</strong> {student?.campus}
            </p>

            <p>
              <strong>Collection point:</strong>{' '}
              {student?.collectionPoint}
            </p>
          </div>
        </section>

        <section id="menu-order" className="dashboard-panel">
          <div className="dashboard-section-heading">
            <div>
              <Eyebrow>Campus food</Eyebrow>
              <h2>Order your favourite meal</h2>
            </div>

            <span className="dashboard-badge">
              {cartCount} items in cart
            </span>
          </div>

          <div className="checkout-field">
            <label>Select restaurant</label>

            <select
              value={restaurant}
              onChange={event => setRestaurant(event.target.value)}
            >
              <option>Campus Cafe</option>
              <option>Food Court</option>
              <option>Green Kitchen</option>
            </select>
          </div>

          <div className="menu-grid">
            {menuItems.map(item => (
              <article className="menu-card" key={item.name}>
                <img src={item.image} alt={item.name} />

                <div className="menu-card-content">
                  <span className="menu-category">
                    {item.category}
                  </span>

                  <h3>{item.name}</h3>
                  <p>{item.description}</p>

                  <div className="menu-card-footer">
                    <strong>₹{item.price}</strong>

                    <button
                      className="button button-dark"
                      onClick={() => {
                        
                        addToCart(item.name, item.price);
                      }}
                    >
                      Add +
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {cart.length > 0 && (
            <div id="checkout" className="checkout-summary">
              <h3>Your cart</h3>

              {cart.map(item => (
                <div className="cart-item" key={item.name}>
                  <div>
                    <strong>{item.name}</strong>
                    <p>₹{item.price} each</p>
                  </div>

                  <div className="quantity-controls">
                    <button
                      onClick={() => changeQuantity(item.name, -1)}
                    >
                      −
                    </button>

                    <span>{item.qty}</span>

                    <button
                      onClick={() => changeQuantity(item.name, 1)}
                    >
                      +
                    </button>
                  </div>

                  <strong>₹{item.price * item.qty}</strong>
                </div>
              ))}

              <hr />

              <p>Food total: ₹{itemTotal}</p>
              <p>Reusable packaging: ₹{packagingFee}</p>
              <p>Delivery fee: ₹{deliveryFee}</p>

              <h3>Total: ₹{orderTotal}</h3>

              <div className="checkout-field">
                <label>Payment method</label>

                <select
                  value={paymentMethod}
                  onChange={event =>
                    setPaymentMethod(event.target.value)
                  }
                >
                  <option>Cash on Delivery</option>
                  <option>UPI</option>
                  <option>Card</option>
                </select>
              </div>

              <button
                className="button button-dark checkout-button"
                onClick={placeFoodOrder}
              >
                Place Order
              </button>
            </div>
          )}

          {orderMessage && (
            <p className="dashboard-notice">{orderMessage}</p>
          )}

          {orderPlaced && (
            <p className="success-message">
              Your demo order has been placed successfully!
            </p>
          )}
        </section>

        <section
          id="assigned-container"
          className="dashboard-panel"
        >
          <div className="dashboard-section-heading">
            <div>
              <Eyebrow>Reusable packaging</Eyebrow>
              <h2>My container</h2>
            </div>

            <span className="dashboard-badge">
              {containerStatus}
            </span>
          </div>

          {!containerCode ? (
            <>
              <p>
                You don't have a container assigned yet. Request one
                to get your unique container ID and QR code.
              </p>

              <button
                className="button button-dark"
                disabled={containerLoading}
                onClick={issueContainer}
              >
                {containerLoading
                  ? 'Assigning container...'
                  : 'Get My Container'}
                <ArrowRight size={17} />
              </button>
            </>
          ) : (
            <div className="container-details">
              <div>
                <h3>Container assigned!</h3>

                <p>
                  <strong>Container ID:</strong> {containerCode}
                </p>

                <p>
                  <strong>Status:</strong> {containerStatus}
                </p>
              </div>

              {student?.qrUrl && (
                <div className="qr-display">
                  <img
                    src={student.qrUrl}
                    alt="Your FoodLoop container QR code"
                    style={{
                      width: 190,
                      height: 190,
                      objectFit: 'contain',
                    }}
                  />

                  <p>Scan this QR code at the collection point.</p>
                </div>
              )}
            </div>
          )}

          {containerError && (
            <p role="alert" style={{ color: '#b42318' }}>
              {containerError}
            </p>
          )}
        </section>

        <section
          id="return-container"
          className="dashboard-panel"
        >
          <div className="dashboard-section-heading">
            <div>
              <Eyebrow>Complete your loop</Eyebrow>
              <h2>Return your container</h2>
            </div>

            <Recycle size={26} />
          </div>

          <p>
            Visit a designated campus collection point and scan the
            QR code on your reusable container.
          </p>

          <div
            id="foodloop-qr-reader"
            style={{
              width: '100%',
              maxWidth: 420,
              margin: '20px auto',
            }}
          />

          {!scannerActive ? (
            <button
              className="button button-dark"
              onClick={startQrScanner}
            >
              <Recycle size={17} />
              Start QR Scanner
            </button>
          ) : (
            <button
              className="button button-dark"
              onClick={stopQrScanner}
            >
              Stop Scanner
            </button>
          )}

          {scanMessage && (
            <p className="dashboard-notice">
              {scanMessage}
            </p>
          )}

          <p className="reward-hint">
            Earn 50 demo reward points for a successful container return.
          </p>
        </section>

        <section id="rewards" className="dashboard-panel">
          <div className="dashboard-section-heading">
            <div>
              <Eyebrow>Your rewards</Eyebrow>
              <h2>Redeem your points</h2>
            </div>

            <div className="points-display">
              <WalletCards size={20} />
              {rewardPoints} points
            </div>
          </div>

          <div className="rewards-grid">
            {rewardOptions.map(reward => {
              const Icon = reward.icon;

              return (
                <article className="reward-card" key={reward.id}>
                  <Icon size={27} />

                  <h3>{reward.title}</h3>
                  <p>{reward.description}</p>

                  <strong>{reward.points} points</strong>

                  <button
                    className="button button-dark"
                    disabled={rewardPoints < reward.points}
                    onClick={() => redeemReward(reward)}
                  >
                    {rewardPoints >= reward.points
                      ? 'Redeem reward'
                      : 'Not enough points'}
                  </button>
                </article>
              );
            })}
          </div>

          {redeemedRewards.length > 0 && (
            <div>
              <h3>Redeemed rewards</h3>

              {redeemedRewards.map((reward, index) => (
                <p key={`${reward}-${index}`}>
                  <Check size={15} /> {reward}
                </p>
              ))}
            </div>
          )}
        </section>

        <section id="return-history" className="dashboard-panel">
          <div className="dashboard-section-heading">
            <div>
              <Eyebrow>Your activity</Eyebrow>
              <h2>Return history</h2>
            </div>

            <History size={24} />
          </div>

          {returnHistory.length === 0 ? (
            <p>No container returns recorded in this session yet.</p>
          ) : (
            <div className="history-list">
              {returnHistory.map((item, index) => (
                <div
                  className="history-item"
                  key={`${item.id}-${index}`}
                >
                  <div>
                    <strong>{item.id}</strong>
                    <p>{item.date}</p>
                  </div>

                  <span>+{item.points} points</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section id="impact" className="dashboard-panel">
          <div className="dashboard-section-heading">
            <div>
              <Eyebrow>Your contribution</Eyebrow>
              <h2>My impact</h2>
            </div>

            <Leaf size={24} />
          </div>

          <div className="dashboard-grid">
            <MetricCard
              title="Returns completed"
              icon={Recycle}
              value={returnedContainers}
              text="Containers returned"
            />

            <MetricCard
              title="Points earned"
              icon={Trophy}
              value={totalEarned}
              text="Reward points earned"
            />
          </div>

          <h3>Achievements</h3>

          <div className="rewards-grid">
            {achievements.map(achievement => {
              const Icon = achievement.icon;

              return (
                <article
                  className="reward-card"
                  key={achievement.title}
                >
                  <Icon size={26} />

                  <h3>{achievement.title}</h3>
                  <p>{achievement.description}</p>

                  {achievement.unlocked ? (
                    <span className="success-message">
                      <Check size={15} /> Unlocked
                    </span>
                  ) : (
                    <span>
                      <Lock size={15} /> Locked
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        </section>

        <section className="dashboard-panel">
          <div className="dashboard-section-heading">
            <div>
              <Eyebrow>Recent activity</Eyebrow>
              <h2>Points transactions</h2>
            </div>
          </div>

          {transactions.length === 0 ? (
            <p>No transactions yet.</p>
          ) : (
            transactions.map((transaction, index) => (
              <p key={`${transaction}-${index}`}>
                {transaction}
              </p>
            ))
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}

function ProtectedDashboard() {
  const navigate = useNavigate();

  useEffect(() => {
    const session = localStorage.getItem('foodloop_session');
    const account = localStorage.getItem('foodloop_account');

    if (session !== 'true' || !account) {
      navigate('/signin', { replace: true });
    }
  }, [navigate]);

  if (
    localStorage.getItem('foodloop_session') !== 'true' ||
    !localStorage.getItem('foodloop_account')
  ) {
    return null;
  }

  return <DashboardPage />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        <Route path="/signup" element={<SignUpPage />} />

        <Route path="/signin" element={<SignInPage />} />

        <Route
          path="/forgot-password"
          element={<ForgotPasswordPage />}
        />

        <Route
          path="/dashboard"
          element={<ProtectedDashboard />}
        />

        <Route path="/admin" element={<AdminPage />} />

        <Route
          path="*"
          element={<LandingPage />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;