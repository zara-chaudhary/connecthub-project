import { Link, useNavigate, useParams } from "react-router-dom";
import { useRef, useState } from "react";
import {
  Camera, Check, Globe, MapPin, Mail, Upload, UserCheck, UserPlus, Sparkles
} from "lucide-react";
import { useApp } from "../context/AppContext";
import {
  Avatar, Card, EmptyState, Field, PageTitle, PostCard,
  ProfilePhotoModal, TextAreaField, UserRow
} from "../components/UI";
import { AVATAR_PRESETS, COVER_PRESETS } from "../data/demo";
import { ALL_CATEGORIES } from "../utils/feedEngine";
import { uploadProfileOrPostImage } from "../utils/media";

export function ProfilePage() {
  const { userId } = useParams();
  const {
    currentUser,
    users,
    posts,
    saved,
    followingIds,
    toggleFollow,
    startOrOpenConversation
  } = useApp();
  const navigate = useNavigate();
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [tab, setTab] = useState("posts");

  const isMe = !userId || userId === currentUser.id || userId === "me";
  const user = isMe ? currentUser : users.find((u) => u.id === userId) || users[0];
  const isFollowing = followingIds.includes(user.id);

  const ownPosts = posts.filter((p) =>
    isMe ? p.userId === currentUser.id || p.userId === "me" : p.userId === user.id
  );
  const likedPosts = posts.filter((p) => p.liked);
  const savedPosts = posts.filter((p) => saved.includes(p.id));

  const activeList = tab === "liked" && isMe ? likedPosts : tab === "saved" && isMe ? savedPosts : ownPosts;

  const handleMessage = () => {
    const convoId = startOrOpenConversation(user);
    navigate(`/messages/${convoId}`);
  };

  return (
    <>
      <div
        className="profile-cover"
        style={{
          backgroundImage: `url(${
            user.cover || "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200"
          })`
        }}
      />

      <Card className="profile-card">
        <div className="profile-main">
          <div className="profile-avatar-wrap">
            <Avatar src={user.avatar} name={user.name} size="xxl" />
            {isMe && (
              <button
                type="button"
                className="avatar-edit-fab"
                onClick={() => setPhotoModalOpen(true)}
                title="Change profile photo"
                aria-label="Change profile photo"
              >
                <Camera size={16} />
              </button>
            )}
          </div>

          <div className="profile-info">
            <h1>{user.name}</h1>
            <span>@{user.username}</span>
            <p>{user.bio}</p>
            <div className="profile-meta-line">
              {user.role && <span>{user.role}</span>}
              {user.location && (
                <span>
                  <MapPin size={12} /> {user.location}
                </span>
              )}
              {user.website && (
                <a href={user.website} target="_blank" rel="noreferrer" className="muted-link">
                  <Globe size={12} /> Website
                </a>
              )}
            </div>
            {user.interests && user.interests.length > 0 && (
              <div className="profile-interests">
                {user.interests.map((item) => (
                  <span key={item} className="topic-pill">
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="profile-buttons">
            {isMe ? (
              <div className="profile-btn-group">
                <button
                  type="button"
                  className="secondary-button small-button"
                  onClick={() => setPhotoModalOpen(true)}
                >
                  <Camera size={15} /> Change photo
                </button>
                <Link to="/settings/profile" className="primary-button small-button">
                  Edit profile
                </Link>
              </div>
            ) : (
              <div className="profile-btn-group">
                <button
                  type="button"
                  className={isFollowing ? "secondary-button small-button" : "primary-button small-button"}
                  onClick={() => toggleFollow(user.id)}
                >
                  {isFollowing ? <UserCheck size={15} /> : <UserPlus size={15} />}
                  {isFollowing ? "Following" : "Follow"}
                </button>
                <button
                  type="button"
                  className="secondary-button small-button"
                  onClick={handleMessage}
                >
                  <Mail size={15} /> Message
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="profile-stats">
          <div>
            <b>{ownPosts.length}</b>
            <span>Posts</span>
          </div>
          <Link to={`/profile/${user.id}/connections`}>
            <b>{user.followers || 0}</b>
            <span>Followers</span>
          </Link>
          <Link to={`/profile/${user.id}/connections`}>
            <b>{isMe ? followingIds.length : user.following || 0}</b>
            <span>Following</span>
          </Link>
        </div>
      </Card>

      {isMe && (
        <div className="profile-tabs">
          <button
            type="button"
            className={`mode-pill ${tab === "posts" ? "active" : ""}`}
            onClick={() => setTab("posts")}
          >
            Posts ({ownPosts.length})
          </button>
          <button
            type="button"
            className={`mode-pill ${tab === "liked" ? "active" : ""}`}
            onClick={() => setTab("liked")}
          >
            Liked ({likedPosts.length})
          </button>
          <button
            type="button"
            className={`mode-pill ${tab === "saved" ? "active" : ""}`}
            onClick={() => setTab("saved")}
          >
            Saved ({savedPosts.length})
          </button>
        </div>
      )}

      <div className="section-heading">
        <h2>{tab === "liked" ? "Liked posts" : tab === "saved" ? "Saved posts" : "Posts"}</h2>
      </div>

      {activeList.length ? (
        <div className="feed-list">
          {activeList.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nothing here yet"
          detail={
            isMe
              ? "Share a post or explore Honysta to populate your profile."
              : "When this member shares something, it will appear here."
          }
        />
      )}

      {isMe && <ProfilePhotoModal open={photoModalOpen} onClose={() => setPhotoModalOpen(false)} />}
    </>
  );
}

export function EditProfilePage() {
  const { currentUser, updateProfile } = useApp();
  const [name, setName] = useState(currentUser.name || "");
  const [username, setUsername] = useState(currentUser.username || "");
  const [role, setRole] = useState(currentUser.role || "");
  const [location, setLocation] = useState(currentUser.location || "");
  const [website, setWebsite] = useState(currentUser.website || "");
  const [bio, setBio] = useState(currentUser.bio || "");
  const [avatar, setAvatar] = useState(currentUser.avatar || "");
  const [cover, setCover] = useState(currentUser.cover || COVER_PRESETS[0]);
  const [interests, setInterests] = useState(currentUser.interests || []);
  const [busyAvatar, setBusyAvatar] = useState(false);
  const [busyCover, setBusyCover] = useState(false);
  const [error, setError] = useState("");

  const avatarFileRef = useRef(null);
  const coverFileRef = useRef(null);
  const navigate = useNavigate();

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setBusyAvatar(true);
    try {
      const url = await uploadProfileOrPostImage(
        file,
        `users/${currentUser.id}/avatar-${Date.now()}`,
        { maxWidth: 420, maxHeight: 420, quality: 0.85 }
      );
      setAvatar(url);
    } catch (err) {
      setError(err.message || "Failed to upload avatar.");
    } finally {
      setBusyAvatar(false);
    }
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setBusyCover(true);
    try {
      const url = await uploadProfileOrPostImage(
        file,
        `users/${currentUser.id}/cover-${Date.now()}`,
        { maxWidth: 1400, maxHeight: 500, quality: 0.82 }
      );
      setCover(url);
    } catch (err) {
      setError(err.message || "Failed to upload cover photo.");
    } finally {
      setBusyCover(false);
    }
  };

  const toggleInterest = (cat) => {
    setInterests((prev) =>
      prev.includes(cat) ? prev.filter((item) => item !== cat) : [...prev, cat]
    );
  };

  const submit = (e) => {
    e.preventDefault();
    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9._]/g, "") || "member";
    updateProfile({
      name: name.trim(),
      username: cleanUsername,
      role: role.trim(),
      location: location.trim(),
      website: website.trim(),
      bio: bio.trim(),
      avatar,
      cover,
      interests
    });
    navigate("/profile");
  };

  return (
    <>
      <PageTitle
        title="Edit profile"
        subtitle="Customize your profile picture, cover banner, and Honysta identity."
      />

      <Card>
        <form className="stack-form" onSubmit={submit}>
          {/* Cover Photo Section */}
          <div className="edit-cover-box">
            <div
              className="profile-cover edit-cover-preview"
              style={{ backgroundImage: `url(${cover || COVER_PRESETS[0]})` }}
            >
              <input ref={coverFileRef} type="file" accept="image/*" hidden onChange={handleCoverUpload} />
              <button
                type="button"
                className="secondary-button small-button cover-upload-btn"
                onClick={() => coverFileRef.current?.click()}
                disabled={busyCover}
              >
                <Camera size={14} /> {busyCover ? "Uploading..." : "Change cover"}
              </button>
            </div>
            <div className="preset-cover-strip">
              {COVER_PRESETS.map((preset) => (
                <button
                  type="button"
                  key={preset}
                  className={`preset-cover-btn ${cover === preset ? "selected" : ""}`}
                  style={{ backgroundImage: `url(${preset})` }}
                  onClick={() => setCover(preset)}
                  aria-label="Select cover preset"
                />
              ))}
            </div>
          </div>

          {/* Profile Picture Editor Section */}
          <div className="edit-avatar-panel">
            <div className="edit-avatar-top">
              <Avatar src={avatar} name={name} size="xxl" />
              <div className="edit-avatar-controls">
                <b>Profile photo</b>
                <p>Upload a photo from your device, pick an avatar preset, or paste an image URL.</p>
                <div className="edit-avatar-btns">
                  <input
                    ref={avatarFileRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handleAvatarUpload}
                  />
                  <button
                    type="button"
                    className="primary-button small-button"
                    onClick={() => avatarFileRef.current?.click()}
                    disabled={busyAvatar}
                  >
                    <Upload size={14} /> {busyAvatar ? "Processing..." : "Upload photo"}
                  </button>
                  <button
                    type="button"
                    className="secondary-button small-button"
                    onClick={() => setAvatar("https://i.pravatar.cc/200?img=11")}
                  >
                    Reset default
                  </button>
                </div>
              </div>
            </div>

            <div className="preset-grid compact-presets">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  type="button"
                  key={preset}
                  className={`preset-avatar-btn ${avatar === preset ? "selected" : ""}`}
                  onClick={() => setAvatar(preset)}
                >
                  <img src={preset} alt="Avatar preset" />
                </button>
              ))}
            </div>

            <Field
              label="Profile photo URL (optional)"
              placeholder="https://..."
              value={avatar.startsWith("data:") ? "" : avatar}
              onChange={(e) => setAvatar(e.target.value)}
              hint={avatar.startsWith("data:") ? "Using uploaded image from your device." : ""}
            />
          </div>

          {error && <p className="error-text">{error}</p>}

          <div className="form-grid-2">
            <Field label="Full name" value={name} onChange={(e) => setName(e.target.value)} required />
            <Field
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="form-grid-2">
            <Field
              label="Professional headline"
              placeholder="e.g. Computer Science Student"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
            <Field
              label="Location"
              placeholder="e.g. Lahore, Pakistan"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <Field
            label="Website (optional)"
            placeholder="https://..."
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />

          <TextAreaField
            label="Bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />

          <div className="field">
            <span>
              <Sparkles size={13} /> Interests (shown on your profile)
            </span>
            <div className="topic-chips">
              {ALL_CATEGORIES.map((cat) => (
                <button
                  type="button"
                  key={cat}
                  className={`topic-chip ${interests.includes(cat) ? "selected" : ""}`}
                  onClick={() => toggleInterest(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="form-end">
            <Link to="/profile" className="secondary-button">
              Cancel
            </Link>
            <button className="primary-button" disabled={busyAvatar || busyCover}>
              <Check size={16} /> Save changes
            </button>
          </div>
        </form>
      </Card>
    </>
  );
}

export function ConnectionsPage({ filter = "all" }) {
  const { users, followingIds, toggleFollow } = useApp();
  const list = filter === "following" ? users.filter((u) => followingIds.includes(u.id)) : users;

  return (
    <>
      <PageTitle
        title={filter === "following" ? "Following" : filter === "followers" ? "Followers" : "Connections"}
        subtitle="People in your Honysta network."
      />
      {list.length ? (
        <div className="people-grid">
          {list.map((u) => {
            const isFollowing = followingIds.includes(u.id);
            return (
              <Card key={u.id}>
                <UserRow
                  user={u}
                  action={
                    <button
                      type="button"
                      className={isFollowing ? "secondary-button tiny-button" : "primary-button tiny-button"}
                      onClick={() => toggleFollow(u.id)}
                    >
                      {isFollowing ? "Following" : "Follow"}
                    </button>
                  }
                />
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState title="No connections yet" detail="Follow creators from Explore to build your circle." />
      )}
    </>
  );
}

export function SavedPage() {
  const { saved, posts } = useApp();
  const items = posts.filter((p) => saved.includes(p.id));
  return (
    <>
      <PageTitle title="Saved posts" subtitle="Thoughtful posts you bookmarked for later." />
      {items.length ? (
        <div className="feed-list">
          {items.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Nothing saved yet"
          detail="Use the Save action on any post and it will appear here."
        />
      )}
    </>
  );
}

export function LikedPage() {
  const { posts } = useApp();
  const items = posts.filter((p) => p.liked);
  return (
    <>
      <PageTitle title="Liked posts" subtitle="Posts you appreciated." />
      {items.length ? (
        <div className="feed-list">
          {items.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <EmptyState title="No liked posts yet" detail="Posts you like will show up here." />
      )}
    </>
  );
}
