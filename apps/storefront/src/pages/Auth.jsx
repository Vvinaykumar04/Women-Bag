import { Icon, Notice } from "../../../shared/ui.jsx";
import React, { useEffect, useState } from "react";
import { displayHeading } from "../../../shared/content.js";
import { useShop } from "../context/ShopContext.jsx";
function Auth({
  mode
}) {
  const s = useShop(),
    signup = mode === 'signup',
    reset = mode === 'forgot-password',
    [pw, setPw] = useState(''),
    [reveal, setReveal] = useState(false),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    setPw('');
    setError('');
    setReveal(false);
  }, [mode]);
  async function submit(e) {
    e.preventDefault();
    setError('');
    if (reset) {
      setError('Password reset email delivery is not configured on this local store. Contact an administrator.');
      return;
    }
    let d = new FormData(e.currentTarget);
    if (signup && d.get('confirm') !== d.get('password')) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await s.signIn({
        name: d.get('name'),
        email: d.get('email'),
        password: d.get('password'),
        remember: d.has('remember')
      }, signup ? 'signup' : 'login');
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return <main className="auth-page">
    <div className="auth-layout">
      <section className="auth-visual">
        <img src={s.cms.pages[mode].image || "/assets/auth-editorial.png"} alt="Premium burgundy handbag editorial" />
        <div className="auth-visual-gradient" />
        <div className="auth-visual-copy">
          <span className="auth-visual-kicker">THE WOMEN. EXPERIENCE</span>
          <h2>Beautifully Yours</h2>
          <p>Timeless pieces. Personal style. Every detail designed around you.</p>
          <div className="auth-visual-benefits">
            <span>
              <Icon name="heart" /> Save Your Favourites</span>
            <span>
              <Icon name="truck" /> Track Every Order</span>
          </div>
        </div>
      </section>
      <section className="auth-content">
        <div className="auth-content-inner">
          <div className="auth-mode-tabs">
            <button className={!signup && !reset ? 'active' : ''} onClick={() => s.auth('login')}>Log In</button>
            <button className={signup ? 'active' : ''} onClick={() => s.auth('signup')}>Sign Up</button>
          </div>
          <h1>
            {displayHeading(s.cms.pages[mode].title)}
          </h1>
          <p className="auth-intro">
            {s.cms.pages[mode].intro}
          </p>
          {s.authReturn === '/checkout' && <div className="auth-return-notice">
            <Icon name="bag" />
            <span>Your shopping bag is saved. You will return to checkout after signing in.</span>
          </div>}
          <form className="auth-form" onSubmit={submit}>
            {signup && <label className="auth-field">Full Name<input
                name="name"
                required
                minLength={2}
                placeholder="Your Full Name"
                autoComplete="name"
              />
            </label>}
            <label className="auth-field">Email Address<input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="name@example.com"
              />
            </label>
            {!reset && <>
              <label className="auth-field">Password<div className="password-wrap">
                  <input
                    name="password"
                    type={reveal ? 'text' : 'password'}
                    value={pw}
                    onChange={e => setPw(e.target.value)}
                    minLength={signup ? 12 : 8}
                    required
                    autoComplete={signup ? 'new-password' : 'current-password'}
                    placeholder="Enter Password"
                  />
                  <button
                    className="password-toggle"
                    type="button"
                    aria-label="Show or hide password"
                    onClick={() => setReveal(!reveal)}
                  >
                    <Icon name="eye" />
                  </button>
                </div>
              </label>
              {signup && <>
                <div className="password-check">
                  <div className="password-meter">
                    {[0, 1, 2, 3].map(i => <i
                      className={i < Math.min(4, (pw.length >= 8 ? 1 : 0) + (/[A-Z]/.test(pw) ? 1 : 0) + (/\d/.test(pw) ? 1 : 0) + (/[^a-zA-Z0-9]/.test(pw) ? 1 : 0)) ? 'filled' : ''}
                      key={i}
                    />)}
                  </div>
                  <small>At Least 12 Characters</small>
                </div>
                <label className="auth-field">Confirm Password<input
                    name="confirm"
                    required
                    type={reveal ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={12}
                  />
                </label>
              </>}
              {signup ? <label className="auth-check">
                <input type="checkbox" required /> I agree to the local store terms.</label> : <div className="row between auth-options">
                <label className="auth-check">
                  <input type="checkbox" name="remember" /> Remember Me</label>
                <button type="button" className="auth-forgot" onClick={() => s.auth('forgot-password')}>Forgot Password?</button>
              </div>}
            </>}
            <Notice message={error} />
            <button className="btn auth-submit" disabled={busy}>
              {busy ? 'Please Wait…' : signup ? 'Create Account' : reset ? 'Request Password Reset' : 'Log In'}
            </button>
            <div className="auth-divider">
              <span />
              <small>
                {signup ? 'Already A Member?' : 'New To WOMEN.?'}
              </small>
              <span />
            </div>
            <button
              className="btn secondary auth-switch"
              type="button"
              onClick={() => s.auth(signup || reset ? 'login' : 'signup')}
            >
              {signup || reset ? 'Log In To Your Account' : 'Create An Account'}
            </button>
          </form>
          <div className="auth-preview-note">
            <Icon name="shield" />
            <span>Passwords are securely hashed by the local identity service; session cookies are HTTP-only.</span>
          </div>
        </div>
      </section>
    </div>
  </main>;
}
export { Auth };
