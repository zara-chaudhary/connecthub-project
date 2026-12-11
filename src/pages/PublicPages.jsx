import { Link } from "react-router-dom";
import { useState } from "react";
import {
  ArrowRight, Compass, MessageCircle, Users, SlidersHorizontal,
  ShieldCheck, Clock, EyeOff, Sparkles
} from "lucide-react";
import { Avatar, BrandLogo, Card, Field, TextAreaField } from "../components/UI";

function PublicNav() {
  return (
    <nav className="landing-nav">
      <BrandLogo to="/" />
      <div>
        <Link to="/features">Features</Link>
        <Link to="/about">About</Link>
        <Link to="/login">Sign in</Link>
        <Link className="primary-button small-button" to="/register">
          Join Honysta
        </Link>
      </div>
    </nav>
  );
}

function PublicFooter() {
  return (
    <footer className="landing-footer">
      <div className="footer-links">
        <Link to="/about">About</Link>
        <Link to="/features">Features</Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/guidelines">Guidelines</Link>
        <Link to="/contact">Contact</Link>
      </div>
      <div>© 2026 Honysta · Your feed, your rules, zero addiction.</div>
    </footer>
  );
}

export function LandingPage() {
  return (
    <div className="landing">
      <PublicNav />
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="status-dot" /> ANTI-ADDICTION SOCIAL PLATFORM
          </span>
          <h1>
            A social feed that
            <br />
            <span>obeys you.</span>
          </h1>
          <p>
            Honysta beats traditional social media by putting you in total command. Pick the exact
            topics you want, permanently reject what you dislike, and set mindful session limits
            to end phone addiction.
          </p>
          <div className="hero-actions">
            <Link className="primary-button" to="/register">
              Start on Honysta <ArrowRight size={17} />
            </Link>
            <Link className="secondary-button" to="/feed">
              Try custom feed demo
            </Link>
          </div>
          <div className="hero-proof">
            <div className="avatar-stack">
              <Avatar src="https://i.pravatar.cc/80?img=47" />
              <Avatar src="https://i.pravatar.cc/80?img=12" />
              <Avatar src="https://i.pravatar.cc/80?img=32" />
            </div>
            <span>
              <b>Built to respect your focus.</b>
              <br />
              Zero dark patterns. Transparent algorithms.
            </span>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
          <div className="hero-preview">
            <div className="preview-top">
              <span className="brand-mark">
                <Sparkles size={14} />
              </span>
              <b>Honysta Custom Feed</b>
              <span className="preview-live">● MINDFUL</span>
            </div>
            <div className="preview-person">
              <Avatar src="https://i.pravatar.cc/100?img=32" />
              <div>
                <b>Zoya Tariq</b>
                <span>Digital Wellbeing · Chosen Topic</span>
              </div>
            </div>
            <h3>Reject a topic once, never see it again.</h3>
            <p>
              Unlike legacy platforms that force unwanted rage-bait, Honysta adapts instantly when
              you click "Not for me" and stops at your daily goal.
            </p>
            <img
              className="preview-photo"
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900"
              alt="Calm landscape"
            />
            <div className="preview-reactions">
              <span>♥ 118</span>
              <span>◌ Focus timer: 12m left</span>
            </div>
          </div>

          <div className="float-card float-top">
            <span>
              <EyeOff size={16} />
            </span>
            <div>
              <b>Permanent Reject</b>
              <small>Block posts, tags &amp; topics forever</small>
            </div>
          </div>
          <div className="float-card float-bottom">
            <span className="float-check">
              <Clock size={16} />
            </span>
            <div>
              <b>Anti-Addiction Timer</b>
              <small>Clear stopping cues, zero doomscroll</small>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-features">
        <div>
          <span className="eyebrow">WHY HONYSTA BEATS LEGACY PLATFORMS</span>
          <h2>
            Social networking without
            <br />
            the dopamine trap.
          </h2>
        </div>
        <div className="feature-grid">
          <article>
            <SlidersHorizontal />
            <h3>Custom Feed Modes</h3>
            <p>Switch instantly between Following, Deep Learning, Calm Mode, or your own topic mix.</p>
          </article>
          <article>
            <EyeOff />
            <h3>Never Show Rejected Feeds</h3>
            <p>Reject a post, hashtag, category, or author once and Honysta adapts your feed forever.</p>
          </article>
          <article>
            <Clock />
            <h3>Cure Mobile Addiction</h3>
            <p>Finite post batches, session timers, and low-stimulation Calm Mode protect your time.</p>
          </article>
          <article>
            <Users />
            <h3>Focused Communities</h3>
            <p>Join purposeful groups for developers, designers, students, and mindful living.</p>
          </article>
          <article>
            <MessageCircle />
            <h3>Real Conversations</h3>
            <p>Direct messaging and thoughtful discussions without noisy vanity metrics.</p>
          </article>
          <article>
            <Compass />
            <h3>Full Profile Control</h3>
            <p>Customize your profile photo, cover, interests, and privacy with Firebase readiness.</p>
          </article>
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}

function PublicDocPage({ eyebrow, title, children }) {
  return (
    <div className="landing">
      <PublicNav />
      <main className="public-doc">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <Card className="public-doc-card">{children}</Card>
      </main>
      <PublicFooter />
    </div>
  );
}

export function AboutPage() {
  return (
    <PublicDocPage eyebrow="ABOUT HONYSTA" title="Built to solve mobile addiction and feed fatigue.">
      <p>
        Honysta is an intentional, full-stack social networking platform built with React, Vite, and
        Firebase. Traditional platforms optimize for watch-time and outrage, trapping users in
        endless feeds they didn't ask for.
      </p>
      <p>
        Honysta flips the model: every user owns their feed weights, permanent rejection rules,
        topic selections, and session time limits.
      </p>
    </PublicDocPage>
  );
}

export function FeaturesPage() {
  return (
    <PublicDocPage eyebrow="PLATFORM FEATURES" title="Everything in Honysta.">
      <ul className="doc-list">
        <li><b>Custom Feed Engine:</b> Switch between For You, Following Only, Deep Learning, Calm &amp; Mindful, and Fresh Vibe.</li>
        <li><b>Permanent Rejection Shield:</b> Hide individual posts, block categories, block keywords/hashtags, or mute authors permanently.</li>
        <li><b>Anti-Addiction Guardrails:</b> Built-in session timer, finite feed batches, "You're caught up" end states, Calm Mode, and a daily intention prompt before the feed.</li>
        <li><b>Profile Photo &amp; Identity Editor:</b> Upload profile &amp; cover photos directly from your device or choose presets.</li>
        <li><b>Communities, Messaging &amp; Moderation:</b> Join interest groups, chat in real time, and review reports in Admin.</li>
      </ul>
    </PublicDocPage>
  );
}

export function PrivacyPage() {
  return (
    <PublicDocPage eyebrow="PRIVACY POLICY" title="Your data belongs to you.">
      <p>
        Honysta never sells attention or behavioral profiles to advertisers. Feed rejection rules,
        muted creators, and wellbeing limits exist solely to serve your preferences.
      </p>
      <p>
        In Demo Mode, preferences stay strictly in your browser's localStorage. When connected to
        Firebase, user preferences are protected per user ID using Firestore Security Rules.
      </p>
    </PublicDocPage>
  );
}

export function TermsPage() {
  return (
    <PublicDocPage eyebrow="TERMS & CONDITIONS" title="Using Honysta responsibly.">
      <p>
        By using Honysta, you agree to share authentic, respectful content, refrain from spam or
        harassment, and respect community guidelines and intellectual property.
      </p>
    </PublicDocPage>
  );
}

export function GuidelinesPage() {
  return (
    <PublicDocPage eyebrow="COMMUNITY GUIDELINES" title="Keeping Honysta healthy.">
      <ul className="doc-list">
        <li>Share constructive ideas, honest questions, and helpful resources.</li>
        <li>No clickbait, harassment, hate speech, or manipulative spam.</li>
        <li>Use the Report button for harmful content and "Not for me" to tune personal taste.</li>
      </ul>
    </PublicDocPage>
  );
}

export function ContactPage() {
  const [sent, setSent] = useState(false);
  return (
    <PublicDocPage eyebrow="CONTACT" title="Get in touch with the Honysta team.">
      {sent ? (
        <div className="success-panel">
          <ShieldCheck size={18} /> Thanks for reaching out! Your message has been recorded.
        </div>
      ) : (
        <form
          className="stack-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
          }}
        >
          <Field label="Your name" placeholder="Abdul Ahad" required />
          <Field label="Email" type="email" placeholder="you@example.com" required />
          <TextAreaField label="Message" rows={4} placeholder="Share feedback or ideas..." required />
          <div className="form-end">
            <button className="primary-button">Send message</button>
          </div>
        </form>
      )}
    </PublicDocPage>
  );
}
