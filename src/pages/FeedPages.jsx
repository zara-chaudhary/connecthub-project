import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useMemo, useRef, useState } from "react";
import {
  ArrowRight, Bell, Clock, Flame, Image, MessageCircle, Plus,
  RefreshCw, Search, Send, SlidersHorizontal, Sparkles, Upload, Users, X
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { IntentionBanner, IntentionGate } from "../components/IntentionGate";
import { Avatar, Card, EmptyState, Field, PageTitle, PostCard, TextAreaField, UserRow } from "../components/UI";
import { getIntentionOption } from "../utils/intention";
import { ALL_CATEGORIES, FEED_MODES, computePersonalizedFeed } from "../utils/feedEngine";
import { uploadProfileOrPostImage } from "../utils/media";

export function FeedList({ limit }) {
  const { posts, feedPrefs, followingIds, currentUser } = useApp();
  const { items } = useMemo(
    () =>
      computePersonalizedFeed({
        posts,
        feedPrefs,
        followingIds,
        currentUserId: currentUser.id
      }),
    [posts, feedPrefs, followingIds, currentUser.id]
  );

  const visible = limit ? items.slice(0, limit) : items;
  if (!visible.length) {
    return (
      <EmptyState
        title="No matching posts right now"
        detail="Your custom feed rules filtered everything out. Switch modes or adjust your topics."
      />
    );
  }
  return (
    <div className="feed-list">
      {visible.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}

export function DashboardPage() {
  const { currentUser, posts, notifications, saved, followingIds, wellbeing } = useApp();
  const unreadCount = notifications.filter((n) => n.unread).length;
  const sessionMins = Math.floor(wellbeing.sessionSeconds / 60);

  return (
    <>
      <PageTitle
        title="Your dashboard"
        subtitle={`Welcome back, ${currentUser.name}. Here is your intentional overview.`}
      />
      <div className="welcome-banner">
        <div>
          <span className="eyebrow">INTENTIONAL SPACE</span>
          <h2>Stay connected, never addicted.</h2>
          <p>
            You follow {followingIds.length} creators and saved {saved.length} thoughtful posts.
            Your feed only shows what you approve.
          </p>
          <Link to="/feed" className="primary-button">
            Open custom feed <ArrowRight size={16} />
          </Link>
        </div>
        <div className="welcome-art">✦</div>
      </div>
      <IntentionBanner />

      <div className="stat-grid">
        <Card>
          <span className="stat-icon purple">
            <Users />
          </span>
          <b>{followingIds.length}</b>
          <span>Creators followed</span>
        </Card>
        <Card>
          <span className="stat-icon green">
            <Clock />
          </span>
          <b>{sessionMins}m</b>
          <span>
            Session time {wellbeing.sessionLimitMinutes ? `/ ${wellbeing.sessionLimitMinutes}m cap` : ""}
          </span>
        </Card>
        <Card>
          <span className="stat-icon orange">
            <Bell />
          </span>
          <b>{unreadCount}</b>
          <span>Unread notifications</span>
        </Card>
      </div>

      <div className="section-heading">
        <h2>Curated for your topics ({posts.length} total posts)</h2>
        <Link to="/feed">
          Open full feed <ArrowRight size={15} />
        </Link>
      </div>
      <FeedList limit={2} />
    </>
  );
}

export function FeedPage() {
  const {
    currentUser,
    posts,
    feedPrefs,
    followingIds,
    wellbeing,
    updateFeedPrefs,
    toggleSelectedCategory,
    shiftFeedVibe,
    isTimeLimitReached,
    grantExtraMinutes,
    resetSessionTimer,
    resetAllRejections,
    needsDailyIntention,
    todaysIntention
  } = useApp();
  const intentionMeta = getIntentionOption(todaysIntention?.purpose);

  const [showTopicBar, setShowTopicBar] = useState(false);
  const [expandedBatch, setExpandedBatch] = useState(false);

  const { items, hiddenCount } = useMemo(
    () =>
      computePersonalizedFeed({
        posts,
        feedPrefs,
        followingIds,
        currentUserId: currentUser.id
      }),
    [posts, feedPrefs, followingIds, currentUser.id]
  );

  const batchLimit = wellbeing.postBatchLimit > 0 && !expandedBatch ? wellbeing.postBatchLimit : items.length;
  const visibleItems = items.slice(0, batchLimit);
  const hasMoreInBatch = items.length > visibleItems.length;

  return (
    <>
      <PageTitle
        title="Custom feed"
        subtitle={
          intentionMeta
            ? `Today's intention: ${intentionMeta.label}. You control every topic.`
            : "You control every topic. Click 'Not for me' on any post to adapt your feed forever."
        }
        action={
          <Link className="primary-button small-button" to="/create-post">
            <Plus size={16} /> Create post
          </Link>
        }
      />

      {/* Custom Feed Control Bar */}
      <Card className="feed-control-card">
        <div className="feed-control-top">
          <div className="feed-mode-pills">
            {FEED_MODES.map((m) => (
              <button
                type="button"
                key={m.id}
                className={`mode-pill ${feedPrefs.mode === m.id ? "active" : ""}`}
                onClick={() => updateFeedPrefs({ mode: m.id })}
                title={m.detail}
              >
                {m.label}
              </button>
            ))}
          </div>
          <div className="feed-control-actions">
            <button
              type="button"
              className="secondary-button tiny-button"
              onClick={shiftFeedVibe}
              title="Don't like this feed order? Shift to a fresh mix"
            >
              <RefreshCw size={13} /> Change vibe
            </button>
            <button
              type="button"
              className={`secondary-button tiny-button ${showTopicBar ? "active-filter" : ""}`}
              onClick={() => setShowTopicBar((v) => !v)}
            >
              <SlidersHorizontal size={13} /> Topics ({feedPrefs.selectedCategories.length})
            </button>
          </div>
        </div>

        {showTopicBar && (
          <div className="topic-selector-box">
            <div className="topic-selector-head">
              <span>Pick the topics you want to see in your feed:</span>
              <label className="strict-toggle">
                <input
                  type="checkbox"
                  checked={feedPrefs.strictTopicsOnly}
                  onChange={(e) => updateFeedPrefs({ strictTopicsOnly: e.target.checked })}
                />
                <span>Only show selected topics</span>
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
        )}

        <div className="feed-status-line">
          <span>
            Showing <b>{visibleItems.length}</b> of <b>{items.length}</b> matching posts
            {hiddenCount > 0 && ` · ${hiddenCount} permanently hidden by your rules`}
          </span>
          <Link to="/settings/feed" className="muted-link">
            Manage blocked &amp; timer →
          </Link>
        </div>
      </Card>

      {/* Daily intention comes first: name why you opened the app before the feed starts. */}
      {needsDailyIntention ? (
        <IntentionGate />
      ) : isTimeLimitReached ? (
        <Card className="mindful-gate">
          <div className="mindful-gate-icon">
            <Clock size={26} />
          </div>
          <h3>Mindful session limit reached</h3>
          <p>
            You set a {wellbeing.sessionLimitMinutes}-minute intentional limit to prevent mobile
            addiction. Step away to build, study, or rest — or consciously extend if needed.
            {intentionMeta ? ` You came here to: ${intentionMeta.label.toLowerCase()}.` : ""}
          </p>
          <div className="mindful-gate-actions">
            <Link to="/app" className="primary-button">
              Done for now
            </Link>
            <button
              type="button"
              className="secondary-button"
              onClick={() => grantExtraMinutes(5)}
            >
              Allow 5 more minutes
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={resetSessionTimer}
            >
              Reset timer
            </button>
          </div>
        </Card>
      ) : (
        <>
          <IntentionBanner />
          <Link to="/create-post" className="quick-compose">
            <Avatar src={currentUser.avatar} name={currentUser.name} />
            <span>Share something thoughtful, {currentUser.name.split(" ")[0]}...</span>
            <Image size={19} />
          </Link>

          {visibleItems.length > 0 ? (
            <>
              <div className="feed-list">
                {visibleItems.map((p) => (
                  <PostCard key={p.id} post={p} />
                ))}
              </div>

              {hasMoreInBatch ? (
                <Card className="caught-up-card">
                  <Sparkles size={20} />
                  <div>
                    <b>Mindful batch limit ({visibleItems.length} posts)</b>
                    <p>
                      Honysta pauses infinite scrolling so you stay intentional. Load remaining{" "}
                      {items.length - visibleItems.length} posts only if you want to continue.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="secondary-button small-button"
                    onClick={() => setExpandedBatch(true)}
                  >
                    Show rest ({items.length - visibleItems.length})
                  </button>
                </Card>
              ) : (
                <Card className="caught-up-card">
                  <Sparkles size={20} />
                  <div>
                    <b>You're all caught up!</b>
                    <p>
                      Zero filler, zero infinite rabbit holes. Close the app or switch to a new vibe.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="secondary-button small-button"
                    onClick={shiftFeedVibe}
                  >
                    <RefreshCw size={14} /> Fresh vibe
                  </button>
                </Card>
              )}
            </>
          ) : (
            <EmptyState
              title="No posts match your current filters"
              detail="You've filtered or rejected everything in this view. Switch modes or reset blocked rules."
              action={
                <div className="empty-btn-row">
                  <button
                    type="button"
                    className="secondary-button small-button"
                    onClick={() => updateFeedPrefs({ mode: "custom", strictTopicsOnly: false })}
                  >
                    Show all allowed topics
                  </button>
                  <button
                    type="button"
                    className="primary-button small-button"
                    onClick={resetAllRejections}
                  >
                    Reset rejections
                  </button>
                </div>
              }
            />
          )}
        </>
      )}
    </>
  );
}

export function CreatePostPage() {
  const { currentUser, addPost } = useApp();
  const [content, setContent] = useState("");
  const [image, setImage] = useState("");
  const [category, setCategory] = useState("Technology");
  const [intent, setIntent] = useState("Discussion");
  const [tagsText, setTagsText] = useState("");
  const [visibility, setVisibility] = useState("Public");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef(null);
  const navigate = useNavigate();

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const url = await uploadProfileOrPostImage(
        file,
        `posts/${currentUser.id}/${Date.now()}`,
        { maxWidth: 1200, maxHeight: 1200, quality: 0.82 }
      );
      setImage(url);
    } catch (err) {
      setError(err.message || "Could not process image.");
    } finally {
      setBusy(false);
    }
  };

  const submit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    const extraTags = tagsText
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const created = addPost({
      content,
      image,
      category,
      intent,
      tags: extraTags,
      visibility
    });
    navigate(`/posts/${created.id}`);
  };

  return (
    <>
      <PageTitle
        title="Create a post"
        subtitle="Tag your topic accurately so people who love it find it easily."
      />
      <Card>
        <form className="stack-form" onSubmit={submit}>
          <div className="post-head">
            <Avatar src={currentUser.avatar} name={currentUser.name} />
            <div>
              <b>{currentUser.name}</b>
              <span>@{currentUser.username} · Sharing with Honysta</span>
            </div>
          </div>

          <TextAreaField
            label="Your post"
            placeholder="Share a helpful idea, lesson, or question... Use #hashtags too!"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />

          <div className="form-grid-2">
            <label className="field">
              <span>Topic / Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Post intent</span>
              <select value={intent} onChange={(e) => setIntent(e.target.value)}>
                <option>Discussion</option>
                <option>Deep Dive</option>
                <option>Quick Tip</option>
                <option>Visual</option>
                <option>Question</option>
              </select>
            </label>
          </div>

          <div className="form-grid-2">
            <Field
              label="Hashtags (optional)"
              placeholder="#react #design #focus"
              value={tagsText}
              onChange={(e) => setTagsText(e.target.value)}
            />
            <label className="field">
              <span>Visibility</span>
              <select value={visibility} onChange={(e) => setVisibility(e.target.value)}>
                <option>Public</option>
                <option>Followers Only</option>
              </select>
            </label>
          </div>

          <div className="media-upload-box">
            <div className="media-upload-row">
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImageFile} />
              <button
                type="button"
                className="secondary-button small-button"
                onClick={() => fileRef.current?.click()}
                disabled={busy}
              >
                <Upload size={15} /> {busy ? "Processing image..." : "Upload image from device"}
              </button>
              <span className="or-sep">or</span>
              <input
                className="inline-url-input"
                placeholder="Paste image URL (https://...)"
                value={image.startsWith("data:") ? "" : image}
                onChange={(e) => setImage(e.target.value)}
              />
            </div>

            {error && <p className="error-text">{error}</p>}

            {image && (
              <div className="image-preview-wrap">
                <img src={image} alt="Attachment preview" className="post-image" />
                <button
                  type="button"
                  className="remove-img-btn"
                  onClick={() => setImage("")}
                  aria-label="Remove image"
                >
                  <X size={15} />
                </button>
              </div>
            )}
          </div>

          <div className="form-end">
            <button className="primary-button" disabled={!content.trim() || busy}>
              Publish post <ArrowRight size={16} />
            </button>
          </div>
        </form>
      </Card>
    </>
  );
}

export function EditPostPage() {
  const { postId } = useParams();
  const { posts, editPost } = useApp();
  const navigate = useNavigate();
  const post = posts.find((p) => p.id === postId);

  const [content, setContent] = useState(post?.content || "");
  const [category, setCategory] = useState(post?.category || "Technology");
  const [intent, setIntent] = useState(post?.intent || "Discussion");
  const [image, setImage] = useState(post?.image || "");

  if (!post) {
    return <EmptyState title="Post not found" detail="This post may have been deleted." />;
  }

  const submit = (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    editPost(post.id, { content, category, intent, image });
    navigate(`/posts/${post.id}`);
  };

  return (
    <>
      <PageTitle title="Edit post" subtitle="Refine your thoughts or category." />
      <Card>
        <form className="stack-form" onSubmit={submit}>
          <TextAreaField
            label="Post content"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
          <div className="form-grid-2">
            <label className="field">
              <span>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Intent</span>
              <select value={intent} onChange={(e) => setIntent(e.target.value)}>
                <option>Discussion</option>
                <option>Deep Dive</option>
                <option>Quick Tip</option>
                <option>Visual</option>
                <option>Question</option>
              </select>
            </label>
          </div>
          <Field
            label="Image URL (optional)"
            value={image}
            onChange={(e) => setImage(e.target.value)}
          />
          <div className="form-end">
            <button className="primary-button">Save changes</button>
          </div>
        </form>
      </Card>
    </>
  );
}

export function PostDetailPage() {
  const { postId } = useParams();
  const { posts, currentUser, addComment, deleteComment } = useApp();
  const post = posts.find((p) => p.id === postId);
  const [comment, setComment] = useState("");

  if (!post) {
    return (
      <EmptyState
        title="Post not found"
        detail="This post may have been removed or the link is incorrect."
      />
    );
  }

  const commentsList = post.commentsList || [];

  const submit = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    addComment(post.id, comment.trim());
    setComment("");
  };

  return (
    <>
      <PageTitle title="Post details" subtitle="Join the conversation." />
      <PostCard post={post} />
      <Card>
        <h3>Comments ({commentsList.length})</h3>
        {commentsList.length === 0 && (
          <p className="demo-hint">No comments yet. Be the first to share a thoughtful reply.</p>
        )}
        {commentsList.map((c) => {
          const isMine = c.userId === currentUser.id || c.userId === "me";
          return (
            <div className="comment-row" key={c.id}>
              <Avatar src={c.avatar} name={c.author} />
              <div className="grow">
                <div className="comment-meta">
                  <b>{c.author}</b>
                  <span>@{c.username} · {c.time}</span>
                </div>
                <p>{c.text}</p>
              </div>
              {isMine && (
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => deleteComment(post.id, c.id)}
                  title="Delete comment"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          );
        })}
        <form className="comment-form" onSubmit={submit}>
          <Avatar src={currentUser.avatar} name={currentUser.name} size="sm" />
          <input
            placeholder="Write a thoughtful comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button className="primary-button icon-only" aria-label="Send comment">
            <Send size={17} />
          </button>
        </form>
      </Card>
    </>
  );
}

export function ExplorePage() {
  const { posts, users, communities, followingIds, toggleFollow } = useApp();

  return (
    <>
      <PageTitle title="Explore" subtitle="Discover thoughtful creators, ideas and communities." />
      <div className="explore-hero">
        <span className="eyebrow">A WORLD OF INTENTIONAL IDEAS</span>
        <h2>Curiosity without the noise.</h2>
        <p>Explore topics on your terms — never trapped by clickbait algorithms.</p>
        <Link to="/search" className="secondary-button">
          Search Honysta <Search size={16} />
        </Link>
      </div>

      <div className="section-heading">
        <h2>Featured posts</h2>
        <Link to="/feed">Open custom feed</Link>
      </div>
      <div className="feed-list">
        {posts.slice(0, 3).map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>

      <div className="section-heading">
        <h2>Communities to explore</h2>
        <Link to="/communities">Browse all</Link>
      </div>
      <div className="community-grid">
        {communities.slice(0, 2).map((c) => (
          <Card className="community-card" key={c.id}>
            <img src={c.image} alt={c.name} />
            <div className="community-body">
              <span className="eyebrow">{c.category}</span>
              <h3>{c.name}</h3>
              <p>{c.description}</p>
              <div className="community-foot">
                <span>{c.members.toLocaleString()} members</span>
                <Link to={`/communities/${c.id}`} className="secondary-button tiny-button">
                  View
                </Link>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="section-heading">
        <h2>People on Honysta</h2>
      </div>
      <div className="people-grid">
        {users.map((u) => {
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
    </>
  );
}

export function TrendingPage() {
  const { posts } = useApp();

  const sortedPosts = useMemo(
    () => [...posts].sort((a, b) => b.likes + (b.comments || 0) * 2 - (a.likes + (a.comments || 0) * 2)),
    [posts]
  );

  const tagStats = useMemo(() => {
    const counts = {};
    posts.forEach((p) => {
      (p.tags || []).forEach((t) => {
        counts[t] = (counts[t] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [posts]);

  return (
    <>
      <PageTitle title="Trending" subtitle="Top discussions and active hashtags on Honysta." />
      <Card>
        <div className="section-heading compact-head">
          <h2>
            <Flame size={16} /> Active hashtags
          </h2>
        </div>
        <div className="topic-chips">
          {tagStats.map(([tag, count]) => (
            <Link
              key={tag}
              to={`/hashtag/${encodeURIComponent(tag.replace("#", ""))}`}
              className="topic-chip selected"
            >
              {tag} · {count}
            </Link>
          ))}
        </div>
      </Card>
      <div className="feed-list">
        {sortedPosts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
    </>
  );
}

export function HashtagPage() {
  const { tag } = useParams();
  const { posts, feedPrefs, updateFeedPrefs, showToast } = useApp();
  const normalized = `#${decodeURIComponent(tag || "").toLowerCase()}`;
  const isBlocked = feedPrefs.blockedTags.includes(normalized);

  const matching = posts.filter((p) =>
    (p.tags || []).map((t) => t.toLowerCase()).includes(normalized)
  );

  const toggleBlockTag = () => {
    const next = isBlocked
      ? feedPrefs.blockedTags.filter((t) => t !== normalized)
      : [...feedPrefs.blockedTags, normalized];
    updateFeedPrefs({ blockedTags: next });
    showToast(isBlocked ? `Unblocked ${normalized}` : `Blocked ${normalized} from your feed`);
  };

  return (
    <>
      <PageTitle
        title={normalized}
        subtitle={`${matching.length} posts tagged with ${normalized}`}
        action={
          <button
            type="button"
            className={isBlocked ? "primary-button small-button" : "secondary-button small-button"}
            onClick={toggleBlockTag}
          >
            {isBlocked ? "Unblock tag" : "Never show this tag"}
          </button>
        }
      />
      {matching.length ? (
        <div className="feed-list">
          {matching.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <EmptyState title="No posts with this tag" detail="Try exploring another hashtag or topic." />
      )}
    </>
  );
}

export function SearchPage() {
  const { users, posts, communities } = useApp();
  const [params] = useSearchParams();
  const [query, setQuery] = useState(params.get("q") || "");
  const q = query.trim().toLowerCase();

  const foundUsers = users.filter((u) =>
    `${u.name} ${u.username} ${u.role || ""}`.toLowerCase().includes(q)
  );
  const foundPosts = posts.filter((p) =>
    `${p.content} ${p.category || ""} ${(p.tags || []).join(" ")}`.toLowerCase().includes(q)
  );
  const foundCommunities = communities.filter((c) =>
    `${c.name} ${c.category} ${c.description}`.toLowerCase().includes(q)
  );

  return (
    <>
      <PageTitle title="Search" subtitle="Find people, posts, topics and communities." />
      <div className="search-large">
        <Search />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a name, #hashtag, topic, or community..."
        />
      </div>

      {q ? (
        <>
          <div className="section-heading">
            <h2>People</h2>
            <span>{foundUsers.length} results</span>
          </div>
          <div className="people-grid">
            {foundUsers.map((u) => (
              <Card key={u.id}>
                <UserRow
                  user={u}
                  action={
                    <Link to={`/profile/${u.id}`} className="secondary-button tiny-button">
                      View
                    </Link>
                  }
                />
              </Card>
            ))}
          </div>

          <div className="section-heading">
            <h2>Posts</h2>
            <span>{foundPosts.length} results</span>
          </div>
          <div className="feed-list">
            {foundPosts.map((p) => (
              <PostCard key={p.id} post={p} />
            ))}
          </div>

          <div className="section-heading">
            <h2>Communities</h2>
            <span>{foundCommunities.length} results</span>
          </div>
          <div className="community-grid">
            {foundCommunities.map((c) => (
              <Card className="community-card" key={c.id}>
                <img src={c.image} alt={c.name} />
                <div className="community-body">
                  <span className="eyebrow">{c.category}</span>
                  <h3>{c.name}</h3>
                  <p>{c.description}</p>
                  <div className="community-foot">
                    <span>{c.members.toLocaleString()} members</span>
                    <Link to={`/communities/${c.id}`} className="secondary-button tiny-button">
                      View
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <EmptyState
          title="Start searching"
          detail="Enter a name, #hashtag, topic or community to see matching results."
        />
      )}
    </>
  );
}
