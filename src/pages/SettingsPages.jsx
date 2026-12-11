import { Link } from "react-router-dom";
import { useState } from "react";
import {
  Bell, Clock, Compass, EyeOff, Moon, Plus, RefreshCw, Settings,
  Shield, SlidersHorizontal, Sparkles, X
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { Card, PageTitle } from "../components/UI";
import { ALL_CATEGORIES, FEED_MODES } from "../utils/feedEngine";
import { getIntentionOption } from "../utils/intention";

export function SettingsPage() {
  return (
    <>
      <PageTitle title="Settings" subtitle="Manage your Honysta profile, custom feed, and wellbeing." />
      <Card>
        {[
          {
            icon: Settings,
            title: "Profile & Photo",
            detail: "Update your profile picture, cover image, name, and bio",
            to: "/settings/profile"
          },
          {
            icon: SlidersHorizontal,
            title: "Custom Feed & Anti-Addiction",
            detail: "Choose topics, manage rejected content, and set session limits",
            to: "/settings/feed"
          },
          {
            icon: Moon,
            title: "Appearance & Calm Mode",
            detail: "Toggle dark mode, low-stimulation mode, and hide like counts",
            to: "/settings/appearance"
          },
          {
            icon: Bell,
            title: "Notifications",
            detail: "Review your activity updates and mark alerts read",
            to: "/notifications"
          },
          {
            icon: Shield,
            title: "Admin & Moderation Preview",
            detail: "Inspect reported posts and platform overview",
            to: "/admin"
          }
        ].map((x) => (
          <Link className="settings-row" to={x.to} key={x.title}>
            <x.icon />
            <div className="grow">
              <b>{x.title}</b>
              <span>{x.detail}</span>
            </div>
            <span>›</span>
          </Link>
        ))}
      </Card>
      <div className="settings-note">
        Demo mode saves all profile photos, feed rejections, and wellbeing caps in browser
        localStorage. Connect Firebase in `.env.local` for cloud sync and Security Rules enforcement.
      </div>
    </>
  );
}

export function FeedPreferencesPage() {
  const {
    feedPrefs,
    wellbeing,
    users,
    updateFeedPrefs,
    toggleSelectedCategory,
    restoreFeedRule,
    resetAllRejections,
    updateWellbeing,
    resetSessionTimer,
    showToast,
    todaysIntention,
    clearDailyIntention
  } = useApp();
  const intentionMeta = getIntentionOption(todaysIntention?.purpose);

  const [keywordInput, setKeywordInput] = useState("");

  const addBlockedKeyword = (e) => {
    e.preventDefault();
    const kw = keywordInput.trim().toLowerCase();
    if (!kw) return;
    if (!feedPrefs.blockedKeywords.includes(kw)) {
      updateFeedPrefs({ blockedKeywords: [...feedPrefs.blockedKeywords, kw] });
      showToast(`Blocked keyword "${kw}" from your feed`);
    }
    setKeywordInput("");
  };

  return (
    <>
      <PageTitle
        title="Feed & Anti-Addiction"
        subtitle="Beat social media addiction: decide what Honysta shows, never shows, and when to stop."
        action={
          <Link to="/feed" className="primary-button small-button">
            View feed
          </Link>
        }
      />

      {/* Section 1: Feed Mode & Topics */}
      <Card>
        <h3>
          <SlidersHorizontal size={16} /> 1. Choose your default feed style
        </h3>
        <div className="feed-mode-pills">
          {FEED_MODES.map((m) => (
            <button
              type="button"
              key={m.id}
              className={`mode-pill ${feedPrefs.mode === m.id ? "active" : ""}`}
              onClick={() => updateFeedPrefs({ mode: m.id })}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="topic-selector-box">
          <div className="topic-selector-head">
            <span>Topics you want to see:</span>
            <label className="strict-toggle">
              <input
                type="checkbox"
                checked={feedPrefs.strictTopicsOnly}
                onChange={(e) => updateFeedPrefs({ strictTopicsOnly: e.target.checked })}
              />
              <span>Strict mode (hide unselected topics)</span>
            </label>
          </div>
          <div className="topic-chips">
            {ALL_CATEGORIES.map((cat) => {
              const isSelected = feedPrefs.selectedCategories.includes(cat);
              const isBlocked = feedPrefs.blockedCategories.includes(cat);
              return (
                <button
                  type="button"
                  key={cat}
                  className={`topic-chip ${isSelected ? "selected" : ""} ${isBlocked ? "blocked" : ""}`}
                  onClick={() => toggleSelectedCategory(cat)}
                >
                  {isBlocked ? `Blocked: ${cat}` : cat}
                </button>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Section 2: Anti-Addiction Guardrails */}
      <Card>
        <h3>
          <Clock size={16} /> 2. Anti-addiction session limits
        </h3>
        <p className="demo-hint">
          Unlike apps that maximize screen time, Honysta enforces your personal boundary and pauses
          the feed when your limit is reached.
        </p>

        <div className="form-grid-2">
          <label className="field">
            <span>Session time limit</span>
            <select
              value={wellbeing.sessionLimitMinutes}
              onChange={(e) => updateWellbeing({ sessionLimitMinutes: Number(e.target.value) })}
            >
              <option value={5}>5 minutes (Ultra-focused)</option>
              <option value={10}>10 minutes (Quick check-in)</option>
              <option value={15}>15 minutes (Recommended)</option>
              <option value={30}>30 minutes</option>
              <option value={0}>Unlimited</option>
            </select>
          </label>

          <label className="field">
            <span>Posts per mindful batch</span>
            <select
              value={wellbeing.postBatchLimit}
              onChange={(e) => updateWellbeing({ postBatchLimit: Number(e.target.value) })}
            >
              <option value={5}>5 posts per batch</option>
              <option value={8}>8 posts per batch (Recommended)</option>
              <option value={12}>12 posts per batch</option>
              <option value={0}>Show all matching posts</option>
            </select>
          </label>
        </div>

        <div className="wellbeing-actions-row">
          <button type="button" className="secondary-button small-button" onClick={resetSessionTimer}>
            <RefreshCw size={14} /> Reset active timer ({Math.floor(wellbeing.sessionSeconds / 60)}m elapsed)
          </button>
          <Link to="/settings/appearance" className="secondary-button small-button">
            <Sparkles size={14} /> Calm mode settings
          </Link>
        </div>
      </Card>

      <Card>
        <h3>
          <Compass size={16} /> Daily intention prompt
        </h3>
        <p className="demo-hint">
          Once per day, Honysta asks why you opened the app before showing the feed. That is a
          useful React pattern: derived state from a saved date, plus a gate that blocks the UI.
        </p>
        {intentionMeta ? (
          <p className="intention-settings-status">
            Today you chose <b>{intentionMeta.label}</b>
            {todaysIntention.note ? ` — “${todaysIntention.note}”` : "."}
          </p>
        ) : (
          <p className="intention-settings-status">No intention saved for today yet.</p>
        )}
        <label className="strict-toggle">
          <input
            type="checkbox"
            checked={!!wellbeing.intention?.skipPrompt}
            onChange={(e) =>
              updateWellbeing({
                intention: { ...wellbeing.intention, skipPrompt: e.target.checked }
              })
            }
          />
          <span>Skip the daily intention prompt</span>
        </label>
        {todaysIntention && (
          <div className="wellbeing-actions-row">
            <button type="button" className="secondary-button small-button" onClick={clearDailyIntention}>
              Reset today&apos;s intention
            </button>
          </div>
        )}
      </Card>

      {/* Section 3: Permanent Rejection Shield */}
      <Card>
        <div className="right-card-head">
          <h3>
            <EyeOff size={16} /> 3. Never show me again (Rejection Shield)
          </h3>
          <button type="button" className="secondary-button tiny-button" onClick={resetAllRejections}>
            Reset all rules
          </button>
        </div>

        <form className="comment-form" onSubmit={addBlockedKeyword}>
          <input
            placeholder="Block a keyword forever (e.g. politics, crypto, gossip)..."
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
          />
          <button className="primary-button small-button">
            <Plus size={15} /> Block word
          </button>
        </form>

        <div className="rules-section">
          <b>Blocked keywords ({feedPrefs.blockedKeywords.length})</b>
          <div className="topic-chips">
            {feedPrefs.blockedKeywords.length === 0 && (
              <span className="demo-hint">No blocked keywords yet.</span>
            )}
            {feedPrefs.blockedKeywords.map((kw) => (
              <button
                type="button"
                key={kw}
                className="topic-chip blocked"
                onClick={() => restoreFeedRule("keyword", kw)}
                title="Click to unblock"
              >
                {kw} <X size={12} />
              </button>
            ))}
          </div>
        </div>

        <div className="rules-section">
          <b>Blocked categories ({feedPrefs.blockedCategories.length})</b>
          <div className="topic-chips">
            {feedPrefs.blockedCategories.length === 0 && (
              <span className="demo-hint">No blocked categories yet.</span>
            )}
            {feedPrefs.blockedCategories.map((cat) => (
              <button
                type="button"
                key={cat}
                className="topic-chip blocked"
                onClick={() => restoreFeedRule("category", cat)}
                title="Click to restore"
              >
                {cat} <X size={12} />
              </button>
            ))}
          </div>
        </div>

        <div className="rules-section">
          <b>Blocked hashtags ({feedPrefs.blockedTags.length})</b>
          <div className="topic-chips">
            {feedPrefs.blockedTags.length === 0 && (
              <span className="demo-hint">No blocked hashtags yet.</span>
            )}
            {feedPrefs.blockedTags.map((tag) => (
              <button
                type="button"
                key={tag}
                className="topic-chip blocked"
                onClick={() => restoreFeedRule("tag", tag)}
                title="Click to restore"
              >
                {tag} <X size={12} />
              </button>
            ))}
          </div>
        </div>

        <div className="rules-section">
          <b>Muted creators ({feedPrefs.mutedUserIds.length})</b>
          <div className="topic-chips">
            {feedPrefs.mutedUserIds.length === 0 && (
              <span className="demo-hint">No muted creators.</span>
            )}
            {feedPrefs.mutedUserIds.map((uid) => {
              const found = users.find((u) => u.id === uid);
              return (
                <button
                  type="button"
                  key={uid}
                  className="topic-chip blocked"
                  onClick={() => restoreFeedRule("author", uid)}
                  title="Click to unmute"
                >
                  @{found ? found.username : uid} <X size={12} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="rules-section">
          <b>Individually rejected posts: {feedPrefs.rejectedPostIds.length}</b>
          {feedPrefs.rejectedPostIds.length > 0 && (
            <button
              type="button"
              className="secondary-button tiny-button"
              onClick={() => restoreFeedRule("rejected")}
            >
              Restore rejected posts
            </button>
          )}
        </div>
      </Card>
    </>
  );
}

export function AppearancePage() {
  const { wellbeing, updateWellbeing } = useApp();

  return (
    <>
      <PageTitle
        title="Appearance & Calm Mode"
        subtitle="Reduce visual overstimulation and customize how Honysta looks."
      />
      <Card>
        <div className="toggle-setting-row">
          <div>
            <b>Dark mode</b>
            <span>Comfortable low-light palette for evening reading.</span>
          </div>
          <input
            type="checkbox"
            checked={wellbeing.darkMode}
            onChange={(e) => updateWellbeing({ darkMode: e.target.checked })}
          />
        </div>

        <div className="toggle-setting-row">
          <div>
            <b>Calm low-stimulation mode</b>
            <span>Hides red notification badges and tones down visual urgency triggers.</span>
          </div>
          <input
            type="checkbox"
            checked={wellbeing.calmMode}
            onChange={(e) => updateWellbeing({ calmMode: e.target.checked })}
          />
        </div>

        <div className="toggle-setting-row">
          <div>
            <b>Hide like counts</b>
            <span>Remove popularity scorecards so you engage with ideas, not numbers.</span>
          </div>
          <input
            type="checkbox"
            checked={wellbeing.hideLikeCounts}
            onChange={(e) => updateWellbeing({ hideLikeCounts: e.target.checked })}
          />
        </div>
      </Card>
    </>
  );
}
