import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { BrandLogo, Field } from "../components/UI";
import { useApp } from "../context/AppContext";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  updateProfile as firebaseUpdateProfile
} from "firebase/auth";
import { auth, firebaseConfigured } from "../firebase";

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth-page">
      <div className="auth-brand">
        <BrandLogo to="/" />
        <div className="auth-promo">
          <div className="promo-icon">
            <Sparkles />
          </div>
          <h2>Your feed. Your rules. Zero addiction.</h2>
          <p>
            Honysta puts you in full control — pick the topics you want, reject what you dislike
            forever, and stay focused without manipulative algorithms.
          </p>
          <div className="promo-people">
            <img src="https://i.pravatar.cc/100?img=47" alt="" />
            <img src="https://i.pravatar.cc/100?img=12" alt="" />
            <img src="https://i.pravatar.cc/100?img=44" alt="" />
            <span>and an intentional community</span>
          </div>
        </div>
        <small>© 2026 Honysta · Intentional Social Networking</small>
      </div>

      <div className="auth-main">
        <div className="auth-form-wrap">
          <Link to="/" className="back-link">
            <ArrowLeft size={16} /> Back to home
          </Link>
          <h1>{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
          {children}
          <div className="auth-footer">{footer}</div>
        </div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const { setCurrentUser } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (firebaseConfigured && auth) {
        const result = await signInWithEmailAndPassword(auth, email, password);
        setCurrentUser((u) => ({
          ...u,
          id: result.user.uid,
          name: result.user.displayName || u.name,
          email
        }));
      } else {
        setCurrentUser((u) => ({ ...u, email }));
      }
      navigate("/feed");
    } catch (err) {
      setError(err.message || "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your intentional Honysta journey."
      footer={
        <>
          Don't have an account? <Link to="/register">Create account</Link>
        </>
      }
    >
      <form onSubmit={submit} className="stack-form">
        <Field
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <div className="form-between">
          <span />
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
        {error && <p className="error-text">{error}</p>}
        <button className="primary-button full" disabled={busy}>
          {busy ? "Signing in..." : "Sign in"}
        </button>
        <p className="demo-hint">
          Demo mode: enter any email and password to explore Honysta immediately.
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { setCurrentUser } = useApp();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      return setError("Password must contain at least 6 characters.");
    }
    setBusy(true);
    const username = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, ".") || "member";
    try {
      if (firebaseConfigured && auth) {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        await firebaseUpdateProfile(result.user, { displayName: name });
        setCurrentUser((u) => ({ ...u, id: result.user.uid, name, email, username }));
      } else {
        setCurrentUser((u) => ({ ...u, name, email, username }));
      }
      navigate("/feed");
    } catch (err) {
      setError(err.message || "Could not create account.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join a calmer social network built around your real goals."
      footer={
        <>
          Already a member? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form onSubmit={submit} className="stack-form">
        <Field
          label="Full name"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Field
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Field
          label="Password"
          type="password"
          placeholder="At least 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="error-text">{error}</p>}
        <button className="primary-button full" disabled={busy}>
          {busy ? "Creating..." : "Create account"}
        </button>
      </form>
    </AuthShell>
  );
}

export function ForgotPage() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      if (firebaseConfigured && auth) await sendPasswordResetEmail(auth, email);
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll send instructions to your email address."
      footer={<Link to="/login">Back to sign in</Link>}
    >
      {done ? (
        <div className="success-panel">
          If an account exists for {email}, password reset instructions have been sent.
        </div>
      ) : (
        <form onSubmit={submit} className="stack-form">
          <Field
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {error && <p className="error-text">{error}</p>}
          <button className="primary-button full">Send reset link</button>
        </form>
      )}
    </AuthShell>
  );
}

export function VerifyPage() {
  return (
    <AuthShell
      title="Check your email"
      subtitle="Email verification is part of the Honysta security workflow."
      footer={<Link to="/feed">Continue to Honysta</Link>}
    >
      <div className="success-panel">
        In Firebase mode, verify your email using the link sent to your inbox, then return here and
        refresh your account status.
      </div>
    </AuthShell>
  );
}
