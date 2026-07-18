import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/UseAuth';
import './AuthPage.css';

function AuthPage({ initialTab = 'signin' }) {
  const [tab, setTab] = useState(initialTab);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const { login, register } = useAuth();
  const navigate = useNavigate();

  // Sign in fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Sign up fields
  const [name, setName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const switchTab = (next) => {
    setFormError(null);
    setTab(next);
  };

  const handleSignIn = async (e) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate('/');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setFormError(null);
    if (regPassword !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await register({ name, email: regEmail, phone, password: regPassword });
      navigate('/');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="cj-auth-page">
      <div className="cj-auth-bg-shape shape-a"></div>
      <div className="cj-auth-bg-shape shape-b"></div>

      <div className="cj-auth-card">
        <div className="cj-auth-logo">
          <i className="bi bi-bar-chart-line-fill"></i>
        </div>

        <div className="cj-auth-tabs">
          <button
            type="button"
            className={`cj-auth-tab${tab === 'signin' ? ' is-active' : ''}`}
            onClick={() => switchTab('signin')}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`cj-auth-tab${tab === 'signup' ? ' is-active' : ''}`}
            onClick={() => switchTab('signup')}
          >
            Sign Up
          </button>
          <span className={`cj-auth-tab-indicator${tab === 'signup' ? ' is-right' : ''}`}></span>
        </div>

        {formError && (
          <div className="alert-banner is-error cj-auth-alert">
            <i className="bi bi-exclamation-circle"></i> {formError}
          </div>
        )}

        {tab === 'signin' ? (
          <form className="cj-auth-form" onSubmit={handleSignIn} key="signin">
            <div className="cj-underline-field">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="cj-underline-field">
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div className="cj-auth-forgot">
              <Link to="#">Forgot Password?</Link>
            </div>
            <button type="submit" className="cj-auth-submit" disabled={submitting}>
              {submitting ? <span className="spinner"></span> : 'SIGN IN'}
            </button>
          </form>
        ) : (
          <form className="cj-auth-form" onSubmit={handleSignUp} key="signup">
            <div className="cj-underline-field">
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="cj-underline-field">
              <input
                type="email"
                placeholder="Email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                required
              />
            </div>
            <div className="cj-underline-field">
              <input
                type="tel"
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="cj-underline-field">
              <input
                type="password"
                placeholder="Password"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                required
              />
            </div>
            <div className="cj-underline-field">
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="cj-auth-submit" disabled={submitting}>
              {submitting ? <span className="spinner"></span> : 'SIGN UP'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default AuthPage;
