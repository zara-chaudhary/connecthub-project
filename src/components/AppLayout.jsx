import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import {
  Bell, Bookmark, Compass, Home, LogOut, Mail, Menu, Search, Settings,
  Users, Plus, SlidersHorizontal, Clock, Moon, Sun, Flame, Shield,
  LayoutDashboard, RefreshCw, UserCheck, UserPlus
} from "lucide-react";
import { useMemo, useState } from "react";
import { useApp } from "../context/AppContext";
import { Avatar, BrandLogo, ToastBanner } from "./UI";

const nav = [
  { to: "/feed", label: "Home feed", icon: Home },
  { to: "/app", label: "Dashboard", icon: LayoutDashboard },
  { to: "/explore", label: "Explore", icon: Compass },
  { to: "/trending", label: "Trending", icon: Flame },
  { to: "/messages", label: "Messages", icon: Mail },
  { to: "/notifications", label: "Notifications", icon: Bell },
  { to: "/communities", label: "Communities", icon: Users },
  { to: "/saved", label: "Saved posts", icon: Bookmark }
];

function formatSession(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function AppLayout() {
  const {
    currentUser,
    users,
    posts,
    followingIds,
    toggleFollow,
    notifications,
    messages,
    feedPrefs,
    wellbeing,
    updateWellbeing,
    shiftFeedVibe,
    remainingSeconds,
    firebaseConfigured,
    logout
  } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const unreadNotifs = notifications.filter((n) => n.unread).length;
  const unreadMsgs = messages.reduce((acc, m) => acc + (m.unread || 0), 0);

  const trendingTags = useMemo(() => {
    const counts = {};
    posts.forEach((p) => {
      (p.tags || []).forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [posts]);

  const activeRulesCount =
    feedPrefs.blockedCategories.length +
    feedPrefs.blockedTags.length +
    feedPrefs.blockedKeywords.length +
    feedPrefs.mutedUserIds.length +
    feedPrefs.rejectedPostIds.length;

  const doLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <BrandLogo to="/feed" />
        <form
          className="top-search"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/search?q=${encodeURIComponent(e.currentTarget.q.value)}`);
          }}
        >
          <Search size={17} />
          <input name="q" placeholder="Search people, posts, #tags, communities..." />
        </form>

        <div className="top-actions">
          <Link
            to="/settings/feed"
            className="mindful-pill"
            title="Mindful session timer & anti-addiction settings"
          >
            <Clock size={14} />
            <span>
              {Number.isFinite(remainingSeconds)
                ? `${formatSession(remainingSeconds)} left`
                : `${formatSession(wellbeing.sessionSeconds)}`}
            </span>
          </Link>

          <button
            type="button"
            className="icon-button"
            onClick={() => updateWellbeing({ darkMode: !wellbeing.darkMode })}
            aria-label="Toggle dark mode"
            title={wellbeing.darkMode ? "Switch to light mode" : "Switch to dark mode"}
          >
            {wellbeing.darkMode ? <Sun size={19} /> : <Moon size={19} />}
          </button>

          <Link className="icon-button badge-wrap" to="/notifications" aria-label="Notifications">
            <Bell size={20} />
            {unreadNotifs > 0 && !wellbeing.calmMode && (
              <span className="nav-badge">{unreadNotifs}</span>
            )}
          </Link>

          <Link className="top-profile" to="/profile">
            <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
            <span>{currentUser.name}</span>
          </Link>

          <button
            type="button"
            className="mobile-menu icon-button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <Menu />
          </button>
        </div>
      </header>

      <div className="app-body">
        <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
          <Link to="/profile" className="sidebar-profile" onClick={() => setMobileOpen(false)}>
            <Avatar src={currentUser.avatar} name={currentUser.name} size="lg" />
            <div>
              <b>{currentUser.name}</b>
              <span>@{currentUser.username}</span>
            </div>
          </Link>

          <Link
            className="primary-button create-link"
            to="/create-post"
            onClick={() => setMobileOpen(false)}
          >
            <Plus size={18} /> Create post
          </Link>

          <div className="nav-label">MENU</div>
          {nav.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `side-link ${isActive ? "selected" : ""}`}
            >
              <Icon size={18} />
              <span className="grow">{label}</span>
              {to === "/messages" && unreadMsgs > 0 && !wellbeing.calmMode && (
                <span className="side-count">{unreadMsgs}</span>
              )}
              {to === "/notifications" && unreadNotifs > 0 && !wellbeing.calmMode && (
                <span className="side-count">{unreadNotifs}</span>
              )}
            </NavLink>
          ))}

          <div className="nav-label">PERSONAL</div>
          <NavLink
            to="/profile"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `side-link ${isActive ? "selected" : ""}`}
          >
            <Avatar src={currentUser.avatar} name={currentUser.name} size="xs" /> My profile
          </NavLink>
          <NavLink
            to="/settings/feed"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `side-link ${isActive ? "selected" : ""}`}
          >
            <SlidersHorizontal size={18} /> Feed &amp; Wellbeing
          </NavLink>
          <NavLink
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `side-link ${isActive ? "selected" : ""}`}
          >
            <Settings size={18} /> Settings
          </NavLink>
          <NavLink
            to="/admin"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `side-link ${isActive ? "selected" : ""}`}
          >
            <Shield size={18} /> Admin
          </NavLink>

          <button type="button" className="side-link side-logout" onClick={doLogout}>
            <LogOut size={18} /> Log out
          </button>

          <div className="sidebar-bottom">
            <span className="status-dot" />
            {firebaseConfigured ? "Firebase connected" : "Demo mode active"}
            <small>Honysta · Intentional Social</small>
          </div>
        </aside>

        <main className="main-content">
          <Outlet />
        </main>

        <aside className="rightbar">
          <div className="right-card">
            <div className="right-card-head">
              <h3>Your Feed Shield</h3>
              <Link to="/settings/feed" className="muted-link">Tune</Link>
            </div>
            <p className="right-card-note">
              Mode: <b>{feedPrefs.mode}</b> · <b>{activeRulesCount}</b> rejection rules active.
            </p>
            <button
              type="button"
              className="secondary-button small-button full-width"
              onClick={shiftFeedVibe}
            >
              <RefreshCw size={14} /> Shift feed vibe
            </button>
          </div>

          <div className="right-card">
            <div className="right-card-head">
              <h3>Trending topics</h3>
              <Link to="/trending" className="muted-link">All</Link>
            </div>
            {trendingTags.map(([tag, count]) => (
              <Link key={tag} to={`/hashtag/${encodeURIComponent(tag.replace("#", ""))}`}>
                <span>{tag}</span>
                <span>{count} posts</span>
              </Link>
            ))}
          </div>

          <div className="right-card">
            <div className="right-card-head">
              <h3>People to follow</h3>
              <Link to="/search" className="muted-link">Discover</Link>
            </div>
            <div className="right-people">
              {users.slice(0, 3).map((u) => {
                const isFollowing = followingIds.includes(u.id);
                return (
                  <div key={u.id} className="right-person-row">
                    <Link to={`/profile/${u.id}`} className="right-person-info">
                      <Avatar src={u.avatar} name={u.name} size="sm" />
                      <div>
                        <b>{u.name}</b>
                        <span>@{u.username}</span>
                      </div>
                    </Link>
                    <button
                      type="button"
                      className={`tiny-pill-btn ${isFollowing ? "following" : ""}`}
                      onClick={() => toggleFollow(u.id)}
                    >
                      {isFollowing ? <UserCheck size={12} /> : <UserPlus size={12} />}
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="right-footer">
            <Link to="/about">About</Link> · <Link to="/features">Features</Link> ·{" "}
            <Link to="/privacy">Privacy</Link> · <Link to="/guidelines">Guidelines</Link>
            <br />© 2026 Honysta
          </div>
        </aside>
      </div>

      {/* Mobile bottom navigation */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <NavLink to="/feed" className={({ isActive }) => (isActive ? "active" : "")}>
          <Home size={20} />
          <span>Feed</span>
        </NavLink>
        <NavLink to="/explore" className={({ isActive }) => (isActive ? "active" : "")}>
          <Compass size={20} />
          <span>Explore</span>
        </NavLink>
        <NavLink to="/create-post" className="mobile-create-btn">
          <Plus size={22} />
        </NavLink>
        <NavLink to="/messages" className={({ isActive }) => (isActive ? "active" : "")}>
          <Mail size={20} />
          <span>Chat</span>
        </NavLink>
        <NavLink to="/profile" className={({ isActive }) => (isActive ? "active" : "")}>
          <Avatar src={currentUser.avatar} name={currentUser.name} size="xs" />
          <span>Profile</span>
        </NavLink>
      </nav>

      <ToastBanner />
    </div>
  );
}
