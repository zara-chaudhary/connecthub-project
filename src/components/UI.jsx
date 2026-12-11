import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart, MessageCircle, Bookmark, MoreHorizontal, Image as ImageIcon,
  Search, Bell, Send, Users, Compass, Home, Settings, Plus, LogOut,
  Menu, X, Check, UserPlus, Shield, ChevronRight, EyeOff, Ban,
  SlidersHorizontal, Clock, Sparkles, Camera, Upload, Trash2, Edit3,
  Flag, Link2, RefreshCw, Moon, Sun, VolumeX
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { AVATAR_PRESETS } from "../data/demo";
import { uploadProfileOrPostImage } from "../utils/media";

export function BrandLogo({ to = "/" }) {
  return (
    <Link to={to} className="brand">
      <span className="brand-mark" aria-hidden="true">
        <Sparkles size={19} />
      </span>
      <span>
        Hony<span>sta</span>
      </span>
    </Link>
  );
}

export function Avatar({ src, name, size = "md", className = "" }) {
  return (
    <img
      className={`avatar avatar-${size} ${className}`}
      src={src || "https://i.pravatar.cc/200?img=11"}
      alt={name ? `${name}'s avatar` : "User avatar"}
    />
  );
}

export function PageTitle({ title, subtitle, action }) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Card({ children, className = "" }) {
  return <section className={`card ${className}`}>{children}</section>;
}

export function EmptyState({ title, detail, action }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">✦</div>
      <h3>{title}</h3>
      <p>{detail}</p>
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}

export function UserRow({ user, action }) {
  return (
    <div className="user-row">
      <Link to={`/profile/${user.id}`}>
        <Avatar src={user.avatar} name={user.name} />
      </Link>
      <div className="grow">
        <Link to={`/profile/${user.id}`} className="user-row-link">
          <b>{user.name}</b>
        </Link>
        <span>
          @{user.username} {user.role ? `· ${user.role}` : ""}
        </span>
      </div>
      {action}
    </div>
  );
}

export function Field({ label, hint, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...props} />
      {hint && <small className="field-hint">{hint}</small>}
    </label>
  );
}

export function TextAreaField({ label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <textarea {...props} />
    </label>
  );
}

export function ToastBanner() {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;
  return (
    <div className="toast-banner" role="status" aria-live="polite">
      <span>{toast.message}</span>
      {toast.actionLabel && toast.onAction && (
        <button
          type="button"
          className="toast-action"
          onClick={() => {
            toast.onAction();
            dismissToast();
          }}
        >
          {toast.actionLabel}
        </button>
      )}
      <button type="button" className="toast-close" onClick={dismissToast} aria-label="Close">
        <X size={14} />
      </button>
    </div>
  );
}

/**
 * Reusable Profile Photo Editor Modal (upload from device, presets, or URL).
 */
export function ProfilePhotoModal({ open, onClose }) {
  const { currentUser, updateProfile } = useApp();
  const [preview, setPreview] = useState(currentUser.avatar);
  const [urlInput, setUrlInput] = useState(currentUser.avatar || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);

  if (!open) return null;

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const resultUrl = await uploadProfileOrPostImage(
        file,
        `users/${currentUser.id}/avatar-${Date.now()}`,
        { maxWidth: 420, maxHeight: 420, quality: 0.85 }
      );
      setPreview(resultUrl);
      setUrlInput(resultUrl.startsWith("data:") ? "" : resultUrl);
    } catch (err) {
      setError(err.message || "Failed to process image.");
    } finally {
      setBusy(false);
    }
  };

  const handleSave = () => {
    updateProfile({ avatar: preview });
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>Edit profile photo</h3>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="photo-modal-preview">
          <Avatar src={preview} name={currentUser.name} size="xxl" />
          <div className="photo-modal-actions">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFile}
            />
            <button
              type="button"
              className="primary-button small-button"
              onClick={() => fileRef.current?.click()}
              disabled={busy}
            >
              <Upload size={15} /> {busy ? "Processing..." : "Upload from device"}
            </button>
            <button
              type="button"
              className="secondary-button small-button"
              onClick={() => {
                const fallback = "https://i.pravatar.cc/200?img=11";
                setPreview(fallback);
                setUrlInput(fallback);
              }}
            >
              Reset default
            </button>
          </div>
          {error && <p className="error-text">{error}</p>}
        </div>

        <div className="preset-section">
          <span className="preset-label">Or choose an avatar preset</span>
          <div className="preset-grid">
            {AVATAR_PRESETS.map((preset) => (
              <button
                type="button"
                key={preset}
                className={`preset-avatar-btn ${preview === preset ? "selected" : ""}`}
                onClick={() => {
                  setPreview(preset);
                  setUrlInput(preset);
                }}
              >
                <img src={preset} alt="Avatar preset" />
              </button>
            ))}
          </div>
        </div>

        <Field
          label="Or paste image URL"
          placeholder="https://..."
          value={urlInput}
          onChange={(e) => {
            setUrlInput(e.target.value);
            if (e.target.value.trim()) setPreview(e.target.value.trim());
          }}
        />

        <div className="modal-foot">
          <button type="button" className="secondary-button" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="primary-button" onClick={handleSave} disabled={busy}>
            <Check size={15} /> Save photo
          </button>
        </div>
      </div>
    </div>
  );
}

export function PostCard({ post, showFeedControls = true }) {
  const {
    currentUser,
    toggleLike,
    toggleSave,
    saved,
    rejectPost,
    deletePost,
    reportPost,
    showToast,
    wellbeing
  } = useApp();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [rejectBarOpen, setRejectBarOpen] = useState(false);

  const isSaved = saved.includes(post.id);
  const isOwner = post.userId === currentUser.id || post.userId === "me";

  const copyPostLink = () => {
    const url = `${window.location.origin}/posts/${post.id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    showToast("Post link copied");
    setMenuOpen(false);
  };

  return (
    <Card className="post-card">
      <div className="post-head">
        <Link to={`/profile/${post.userId}`}>
          <Avatar src={post.avatar} name={post.author} />
        </Link>
        <div className="post-author">
          <div className="post-author-top">
            <Link to={`/profile/${post.userId}`}>
              <b>{post.author}</b>
            </Link>
            {post.category && <span className="topic-pill">{post.category}</span>}
          </div>
          <span>
            @{post.username} · {post.time}
            {post.whyShown && <em className="why-shown"> · {post.whyShown}</em>}
          </span>
        </div>

        <div className="post-menu-wrap">
          <button
            type="button"
            className="icon-button"
            aria-label="More options"
            onClick={() => setMenuOpen((o) => !o)}
          >
            <MoreHorizontal size={20} />
          </button>
          {menuOpen && (
            <div className="dropdown-menu" onMouseLeave={() => setMenuOpen(false)}>
              {isOwner && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate(`/posts/${post.id}/edit`);
                    }}
                  >
                    <Edit3 size={14} /> Edit post
                  </button>
                  <button
                    type="button"
                    className="danger-item"
                    onClick={() => {
                      setMenuOpen(false);
                      deletePost(post.id);
                    }}
                  >
                    <Trash2 size={14} /> Delete post
                  </button>
                </>
              )}
              {!isOwner && showFeedControls && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      rejectPost(post, "post");
                    }}
                  >
                    <EyeOff size={14} /> Hide & never show again
                  </button>
                  {post.category && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        rejectPost(post, "category");
                      }}
                    >
                      <Ban size={14} /> Never show {post.category}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      rejectPost(post, "author");
                    }}
                  >
                    <VolumeX size={14} /> Mute @{post.username}
                  </button>
                </>
              )}
              <button type="button" onClick={copyPostLink}>
                <Link2 size={14} /> Copy link
              </button>
              {!isOwner && (
                <button
                  type="button"
                  className="danger-item"
                  onClick={() => {
                    setMenuOpen(false);
                    reportPost(post);
                  }}
                >
                  <Flag size={14} /> Report post
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <p className="post-content">{post.content}</p>

      {post.tags && post.tags.length > 0 && (
        <div className="post-tags">
          {post.tags.map((tag) => (
            <Link key={tag} to={`/hashtag/${encodeURIComponent(tag.replace("#", ""))}`} className="tag-chip">
              {tag}
            </Link>
          ))}
        </div>
      )}

      {post.image && <img className="post-image" src={post.image} alt="Post attachment" />}

      {rejectBarOpen && !isOwner && (
        <div className="reject-bar">
          <span>Tell Honysta what to filter out forever:</span>
          <div className="reject-bar-actions">
            <button
              type="button"
              className="reject-pill"
              onClick={() => {
                setRejectBarOpen(false);
                rejectPost(post, "post");
              }}
            >
              Hide this post
            </button>
            {post.category && (
              <button
                type="button"
                className="reject-pill"
                onClick={() => {
                  setRejectBarOpen(false);
                  rejectPost(post, "category");
                }}
              >
                Never show {post.category}
              </button>
            )}
            {post.tags && post.tags[0] && (
              <button
                type="button"
                className="reject-pill"
                onClick={() => {
                  setRejectBarOpen(false);
                  rejectPost(post, "tag", post.tags[0]);
                }}
              >
                Block {post.tags[0]}
              </button>
            )}
            <button
              type="button"
              className="reject-pill"
              onClick={() => {
                setRejectBarOpen(false);
                rejectPost(post, "author");
              }}
            >
              Mute @{post.username}
            </button>
          </div>
        </div>
      )}

      <div className="post-stats">
        <span>{wellbeing.hideLikeCounts ? "Likes hidden (Calm mode)" : `${post.likes} likes`}</span>
        <span>{post.comments || 0} comments</span>
      </div>

      <div className="post-actions">
        <button
          type="button"
          className={post.liked ? "action active" : "action"}
          onClick={() => toggleLike(post.id)}
        >
          <Heart size={17} fill={post.liked ? "currentColor" : "none"} /> Like
        </button>
        <Link className="action" to={`/posts/${post.id}`}>
          <MessageCircle size={17} /> Comment
        </Link>
        <button
          type="button"
          className={isSaved ? "action active" : "action"}
          onClick={() => toggleSave(post.id)}
        >
          <Bookmark size={17} fill={isSaved ? "currentColor" : "none"} /> Save
        </button>
        {!isOwner && showFeedControls && (
          <button
            type="button"
            className={`action ${rejectBarOpen ? "active" : ""}`}
            onClick={() => setRejectBarOpen((v) => !v)}
            title="Reject & adapt feed"
          >
            <EyeOff size={17} /> Not for me
          </button>
        )}
      </div>

      {post.lastComment && (
        <div className="last-comment">
          <b>Latest:</b> {post.lastComment}
        </div>
      )}
    </Card>
  );
}

export const Icons = {
  Heart, MessageCircle, Bookmark, Search, Bell, Send, Users, Compass, Home,
  Settings, Plus, LogOut, Menu, X, Check, UserPlus, Shield, ChevronRight,
  ImageIcon, EyeOff, Ban, SlidersHorizontal, Clock, Sparkles, Camera,
  RefreshCw, Moon, Sun
};
