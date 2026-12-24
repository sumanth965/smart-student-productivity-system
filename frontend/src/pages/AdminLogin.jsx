import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

const ADMIN_CREDENTIALS = {
  email: 'admin@nmamit.in',
  password: '123',
};

const adminStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');

  .al-page {
    font-family: 'Inter', sans-serif;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    background: #f9fafb;
    color: #111827;
    overflow-x: hidden;
  }

  /* ── Top Navbar (matches LandingPage) ── */
  .al-nav {
    position: sticky;
    top: 0;
    z-index: 100;
    background: rgba(255,255,255,0.94);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border-bottom: 1px solid rgba(25,32,123,0.08);
    box-shadow: 0 2px 24px rgba(25,32,123,0.06);
    padding: 0.7rem 1.5rem;
  }
  .al-nav-inner {
    max-width: 1280px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
  }
  .al-logo {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    text-decoration: none;
    flex-shrink: 0;
  }
  .al-logo-icon {
    width: 40px;
    height: 40px;
    background: linear-gradient(135deg, #19207b 0%, #2d3ec7 100%);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #ffc107;
    font-weight: 900;
    font-size: 1.1rem;
    box-shadow: 0 4px 14px rgba(25,32,123,0.28);
    letter-spacing: -0.02em;
    flex-shrink: 0;
  }
  .al-logo-text {
    font-size: 1.1rem;
    font-weight: 800;
    color: #19207b;
    letter-spacing: -0.025em;
    line-height: 1.1;
  }
  .al-logo-text span { color: #ffc107; }
  .al-logo-sub {
    display: block;
    font-size: 0.58rem;
    color: #9ca3af;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-top: 1px;
  }
  .al-nav-actions {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .al-nav-link {
    text-decoration: none;
    color: #374151;
    font-weight: 500;
    font-size: 0.875rem;
    padding: 0.45rem 0.85rem;
    border-radius: 8px;
    transition: color 0.18s, background 0.18s;
    white-space: nowrap;
  }
  .al-nav-link:hover {
    color: #19207b;
    background: rgba(25,32,123,0.06);
  }
  .al-nav-btn {
    background: linear-gradient(135deg, #ffc107 0%, #e6ac00 100%);
    color: #19207b;
    padding: 0.525rem 1.25rem;
    border-radius: 9999px;
    font-weight: 700;
    font-size: 0.85rem;
    text-decoration: none;
    white-space: nowrap;
    box-shadow: 0 3px 12px rgba(255,193,7,0.4);
    transition: transform 0.2s, box-shadow 0.2s, filter 0.2s;
  }
  .al-nav-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 6px 18px rgba(255,193,7,0.5);
    filter: brightness(1.05);
  }

  /* ── Hero Section (matches LandingPage hero) ── */
  .al-main {
    flex: 1;
    background: linear-gradient(135deg, rgba(25,32,123,0.9) 0%, rgba(25,32,123,0.74) 100%),
      url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1920') center/cover no-repeat;
    display: flex;
    align-items: center;
    padding: 3.5rem 1.5rem;
  }
  .al-container {
    width: 100%;
    max-width: 1280px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(0, 440px);
    gap: 3.5rem;
    align-items: center;
  }

  /* ── Left Column ── */
  .al-left {
    display: flex;
    flex-direction: column;
    gap: 1.35rem;
    color: #fff;
  }
  .al-badge {
    display: inline-flex;
    align-items: center;
    gap: 0.45rem;
    padding: 0.35rem 1rem;
    background: #ffc107;
    color: #19207b;
    font-weight: 800;
    border-radius: 9999px;
    font-size: 0.72rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    width: fit-content;
    box-shadow: 0 4px 14px rgba(0,0,0,0.18);
  }
  .al-badge-dot {
    width: 7px;
    height: 7px;
    background: #19207b;
    border-radius: 50%;
  }
  .al-left-title {
    font-size: clamp(2.1rem, 4.2vw, 3.35rem);
    font-weight: 800;
    line-height: 1.14;
    letter-spacing: -0.025em;
    color: #ffffff;
  }
  .al-left-title span { color: #ffc107; }
  .al-left-desc {
    font-size: 1.05rem;
    color: #f3f4f6;
    line-height: 1.65;
    max-width: 34rem;
  }
  .al-feature-list {
    display: flex;
    flex-direction: column;
    gap: 0.875rem;
    max-width: 32rem;
    margin-top: 0.25rem;
  }
  .al-feature {
    display: flex;
    align-items: center;
    gap: 0.9rem;
    background: rgba(255,255,255,0.1);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border: 1px solid rgba(255,255,255,0.18);
    border-radius: 10px;
    padding: 0.85rem 1.1rem;
    transition: background 0.2s, transform 0.2s;
  }
  .al-feature:hover {
    background: rgba(255,255,255,0.16);
    transform: translateX(3px);
  }
  .al-feature-icon {
    width: 38px;
    height: 38px;
    background: #ffc107;
    border-radius: 8px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 4px 10px rgba(0,0,0,0.15);
  }
  .al-feature-icon svg {
    width: 18px;
    height: 18px;
    stroke: #19207b;
    fill: none;
  }
  .al-feature-text {
    font-size: 0.92rem;
    color: #ffffff;
    font-weight: 600;
  }
  .al-trust {
    font-size: 0.82rem;
    font-weight: 500;
    color: #dbe4ff;
    line-height: 1.7;
  }

  /* ── Right Column (Crisp White Card matching LandingPage) ── */
  .al-card {
    width: 100%;
    background: #ffffff;
    border-radius: 16px;
    padding: 2.35rem 2.25rem;
    box-shadow: 0 25px 50px rgba(0,0,0,0.28);
    border: 1px solid rgba(255,255,255,0.6);
    border-top: 5px solid #ffc107;
    position: relative;
  }
  .al-card.animate-in {
    animation: alCardIn 0.5s cubic-bezier(0.22,1,0.36,1) both;
  }
  @keyframes alCardIn {
    from { opacity: 0; transform: translateY(18px); }
    to { opacity: 1; transform: translateY(0); }
  }
  .al-shield {
    width: 58px;
    height: 58px;
    background: linear-gradient(135deg, #19207b 0%, #2d3ec7 100%);
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 1.25rem;
    box-shadow: 0 10px 24px rgba(25,32,123,0.28);
  }
  .al-shield svg {
    width: 26px;
    height: 26px;
    stroke: #ffc107;
    fill: none;
  }
  .al-card-title {
    text-align: center;
    font-size: 1.55rem;
    font-weight: 800;
    color: #19207b;
    letter-spacing: -0.02em;
    margin-bottom: 0.35rem;
  }
  .al-card-sub {
    text-align: center;
    font-size: 0.875rem;
    color: #6b7280;
    margin-bottom: 1.75rem;
  }

  /* ── Form ── */
  .al-form {
    display: flex;
    flex-direction: column;
    gap: 1.15rem;
  }
  .al-field {
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
  }
  .al-label {
    font-size: 0.72rem;
    font-weight: 700;
    color: #19207b;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }
  .al-input-wrap { position: relative; }
  .al-input-icon {
    position: absolute;
    left: 13px;
    top: 50%;
    transform: translateY(-50%);
    width: 18px;
    height: 18px;
    pointer-events: none;
    stroke: #6b7280;
  }
  .al-input {
    width: 100%;
    background: #f9fafb;
    border: 1.5px solid #d1d5db;
    border-radius: 10px;
    padding: 0.78rem 0.875rem 0.78rem 2.65rem;
    font-size: 0.92rem;
    color: #111827;
    font-family: inherit;
    outline: none;
    transition: border-color 0.2s, background 0.2s, box-shadow 0.2s;
  }
  .al-input::placeholder { color: #9ca3af; }
  .al-input:hover { border-color: #9ca3af; }
  .al-input:focus {
    background: #ffffff;
    border-color: #19207b;
    box-shadow: 0 0 0 3px rgba(25,32,123,0.14);
  }
  .al-input.error {
    border-color: #dc2626;
    background: #fef2f2;
  }
  .al-eye-btn {
    position: absolute;
    right: 10px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    color: #6b7280;
    transition: color 0.2s;
    padding: 4px;
    display: flex;
    align-items: center;
  }
  .al-eye-btn:hover { color: #19207b; }
  .al-eye-btn svg {
    width: 18px;
    height: 18px;
    stroke: currentColor;
    fill: none;
  }

  .al-alert {
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-left: 4px solid #dc2626;
    border-radius: 8px;
    padding: 0.72rem 0.9rem;
    font-size: 0.825rem;
    font-weight: 500;
    color: #991b1b;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .al-alert svg {
    width: 16px;
    height: 16px;
    stroke: currentColor;
    fill: none;
    flex-shrink: 0;
  }

  .al-extras {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-top: 0.1rem;
  }
  .al-remember {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    cursor: pointer;
  }
  .al-checkbox {
    width: 15px;
    height: 15px;
    accent-color: #19207b;
    cursor: pointer;
  }
  .al-remember-label {
    font-size: 0.825rem;
    color: #4b5563;
    user-select: none;
  }
  .al-forgot {
    font-size: 0.825rem;
    color: #19207b;
    text-decoration: none;
    font-weight: 600;
    transition: color 0.2s;
  }
  .al-forgot:hover {
    color: #d4a000;
    text-decoration: underline;
  }

  .al-submit {
    width: 100%;
    padding: 0.88rem 1.5rem;
    background: linear-gradient(135deg, #19207b 0%, #2634b6 100%);
    border: none;
    border-radius: 8px;
    color: #ffffff;
    font-size: 0.95rem;
    font-weight: 700;
    font-family: inherit;
    cursor: pointer;
    transition: transform 0.2s, box-shadow 0.2s, background 0.2s;
    box-shadow: 0 6px 18px rgba(25,32,123,0.28);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
  }
  .al-submit:hover:not(:disabled) {
    background: linear-gradient(135deg, #ffc107 0%, #e0a800 100%);
    color: #19207b;
    transform: translateY(-1px);
    box-shadow: 0 8px 22px rgba(255,193,7,0.4);
  }
  .al-submit:active:not(:disabled) { transform: translateY(0); }
  .al-submit:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  .al-submit svg {
    width: 18px;
    height: 18px;
    stroke: currentColor;
    fill: none;
  }
  .al-spinner {
    width: 18px;
    height: 18px;
    border: 2px solid rgba(255,255,255,0.35);
    border-top-color: #fff;
    border-radius: 50%;
    animation: alSpin 0.7s linear infinite;
  }
  @keyframes alSpin { to { transform: rotate(360deg); } }

  .al-hint {
    margin-top: 1.25rem;
    background: #eff6ff;
    border: 1px solid #dbeafe;
    border-left: 4px solid #19207b;
    border-radius: 8px;
    padding: 0.8rem 1rem;
    font-size: 0.78rem;
    color: #374151;
    line-height: 1.6;
  }
  .al-hint strong { color: #19207b; }

  .al-back {
    margin-top: 1.25rem;
    text-align: center;
    font-size: 0.82rem;
    color: #6b7280;
  }
  .al-back a {
    color: #19207b;
    text-decoration: none;
    font-weight: 700;
    transition: color 0.2s;
  }
  .al-back a:hover {
    color: #d4a000;
    text-decoration: underline;
  }

  /* ── Highlight Footer Bar (matches LandingPage) ── */
  .al-footer-strip {
    background: #19207b;
    color: #dbe4ff;
    padding: 1rem 1.5rem;
    font-size: 0.8rem;
  }
  .al-footer-inner {
    max-width: 1280px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .al-footer-links {
    display: flex;
    gap: 1.5rem;
  }
  .al-footer-links a {
    color: #ffc107;
    text-decoration: none;
    font-weight: 600;
  }
  .al-footer-links a:hover { text-decoration: underline; }

  /* ── Responsive ── */
  @media (max-width: 960px) {
    .al-container {
      grid-template-columns: 1fr;
      max-width: 500px;
      gap: 2.25rem;
    }
    .al-left {
      align-items: center;
      text-align: center;
    }
    .al-feature-list {
      width: 100%;
      text-align: left;
    }
    .al-main {
      padding: 2.5rem 1.25rem;
    }
  }
  @media (max-width: 520px) {
    .al-nav { padding: 0.65rem 1rem; }
    .al-nav-link { display: none; }
    .al-card { padding: 1.85rem 1.4rem; }
    .al-left-title { font-size: 1.9rem; }
    .al-footer-inner {
      flex-direction: column;
      text-align: center;
    }
  }
`;

// ── SVG Icons ──
const ShieldIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);
const MailIcon = () => (
  <svg className="al-input-icon" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" fill="none">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
  </svg>
);
const LockIcon = () => (
  <svg className="al-input-icon" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" fill="none">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);
const EyeIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const EyeOffIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);
const AlertIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
    <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
  </svg>
);
const UsersIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);
const CheckListIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
    <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
  </svg>
);
const ChartIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
    <line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/><line x1="2" y1="20" x2="22" y2="20"/>
  </svg>
);
const ArrowRightIcon = () => (
  <svg viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2">
    <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
  </svg>
);

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [mounted] = useState(true);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    await new Promise(r => setTimeout(r, 900));

    if (
      email.trim().toLowerCase() === ADMIN_CREDENTIALS.email &&
      password === ADMIN_CREDENTIALS.password
    ) {
      const store = rememberMe ? localStorage : sessionStorage;
      store.setItem('admin_token', 'admin_jwt_token_secure');
      store.setItem('admin_user', JSON.stringify({ email: email.trim(), role: 'admin' }));
      navigate('/admin');
    } else {
      setError('Invalid admin credentials. Please try again.');
    }

    setIsLoading(false);
  };

  const features = [
    { icon: <UsersIcon />, text: 'Manage student accounts and credentials' },
    { icon: <CheckListIcon />, text: 'Assign and track tasks by class & section' },
    { icon: <ChartIcon />, text: 'Monitor academic performance metrics' },
  ];

  return (
    <div className="al-page">
      <style>{adminStyles}</style>

      {/* ── Navbar (matching LandingPage) ── */}
      <nav className="al-nav">
        <div className="al-nav-inner">
          <Link to="/" className="al-logo">
            <div className="al-logo-icon">S</div>
            <span className="al-logo-text">
              SMART<span>STUDENT</span>
              <span className="al-logo-sub">Productivity System</span>
            </span>
          </Link>

          <div className="al-nav-actions">
            <Link to="/" className="al-nav-link">Home</Link>
            <Link to="/login" className="al-nav-btn">Student Login →</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero Split Layout ── */}
      <main className="al-main">
        <div className="al-container">
          {/* ── Left Panel ── */}
          <div className="al-left">
            <div className="al-badge">
              <span className="al-badge-dot" />
              Admin &amp; Teacher Portal
            </div>

            <h1 className="al-left-title">
              Teacher &amp; Admin<br />
              <span>Control Center</span>
            </h1>
            <p className="al-left-desc">
              Securely access your administrative dashboard to manage students, assign tasks, and track academic progress across all classes.
            </p>

            <div className="al-feature-list">
              {features.map((f, i) => (
                <div className="al-feature" key={i}>
                  <div className="al-feature-icon">{f.icon}</div>
                  <span className="al-feature-text">{f.text}</span>
                </div>
              ))}
            </div>

            <p className="al-trust">✓ Role-Based Access | ✓ Class &amp; Section Control | ✓ Live Task Tracking</p>
          </div>

          {/* ── Right Panel (Crisp White Sign-In Card) ── */}
          <div className={`al-card ${mounted ? 'animate-in' : ''}`}>
            <div className="al-shield">
              <ShieldIcon />
            </div>
            <h2 className="al-card-title">Admin Sign In</h2>
            <p className="al-card-sub">Restricted access — administrators only</p>

            <form className="al-form" onSubmit={handleSubmit}>
              {error && (
                <div className="al-alert">
                  <AlertIcon />
                  {error}
                </div>
              )}

              {/* Email */}
              <div className="al-field">
                <label className="al-label" htmlFor="admin-email">Admin Email</label>
                <div className="al-input-wrap">
                  <MailIcon />
                  <input
                    id="admin-email"
                    className={`al-input${error ? ' error' : ''}`}
                    type="email"
                    placeholder="admin@smartstudent.edu"
                    value={email}
                    onChange={e => { setEmail(e.target.value); setError(''); }}
                    required
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="al-field">
                <label className="al-label" htmlFor="admin-password">Password</label>
                <div className="al-input-wrap">
                  <LockIcon />
                  <input
                    id="admin-password"
                    className={`al-input${error ? ' error' : ''}`}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••"
                    value={password}
                    onChange={e => { setPassword(e.target.value); setError(''); }}
                    required
                    autoComplete="current-password"
                    style={{ paddingRight: '2.75rem' }}
                  />
                  <button
                    type="button"
                    className="al-eye-btn"
                    onClick={() => setShowPassword(v => !v)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
              </div>

              {/* Extras */}
              <div className="al-extras">
                <label className="al-remember">
                  <input
                    type="checkbox"
                    className="al-checkbox"
                    checked={rememberMe}
                    onChange={e => setRememberMe(e.target.checked)}
                  />
                  <span className="al-remember-label">Remember me</span>
                </label>
                <a href="#" className="al-forgot">Forgot password?</a>
              </div>

              {/* Submit */}
              <button type="submit" className="al-submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <div className="al-spinner" />
                    <span>Authenticating...</span>
                  </>
                ) : (
                  <>
                    <span>Access Admin Dashboard</span>
                    <ArrowRightIcon />
                  </>
                )}
              </button>
            </form>

            {/* Demo hint */}
            <div className="al-hint">
              <strong>Demo credentials:</strong><br />
              Email: admin@nmamit.in<br />
              Password: 123
            </div>

            <div className="al-back">
              Not an admin?{' '}
              <Link to="/login">Go to Student Login</Link>
              {' · '}
              <Link to="/">Home</Link>
            </div>
          </div>
        </div>
      </main>

      {/* ── Footer Strip (matching LandingPage) ── */}
      <footer className="al-footer-strip">
        <div className="al-footer-inner">
          <span>© 2025 Smart Student Productivity System. All rights reserved.</span>
          <div className="al-footer-links">
            <Link to="/">Home</Link>
            <Link to="/login">Student Login</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
