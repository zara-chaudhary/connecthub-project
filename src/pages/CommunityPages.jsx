import { Link, useNavigate, useParams } from "react-router-dom";
import { useState } from "react";
import { Check, Plus, Settings, Shield, Users, ArrowRight } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Card, EmptyState, Field, PageTitle, PostCard, TextAreaField, UserRow } from "../components/UI";
import { ALL_CATEGORIES } from "../utils/feedEngine";

function CommunityGrid({ items, joinedIds }) {
  return (
    <div className="community-grid">
      {items.map((c) => {
        const isJoined = joinedIds.includes(c.id);
        return (
          <Card className="community-card" key={c.id}>
            <img src={c.image} alt={c.name} />
            <div className="community-body">
              <div className="community-eyebrow-row">
                <span className="eyebrow">{c.category}</span>
                {isJoined && <span className="joined-badge">Joined</span>}
              </div>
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
        );
      })}
    </div>
  );
}

export function CommunitiesPage() {
  const { communities, joinedCommunityIds } = useApp();
  return (
    <>
      <PageTitle
        title="Communities"
        subtitle="Join purposeful spaces around learning, craft, and wellbeing."
        action={
          <Link to="/communities/create" className="primary-button small-button">
            <Plus size={16} /> Create
          </Link>
        }
      />
      <CommunityGrid items={communities} joinedIds={joinedCommunityIds} />
    </>
  );
}

export function CommunityDetailPage() {
  const { communityId } = useParams();
  const {
    communities,
    joinedCommunityIds,
    toggleJoinCommunity,
    posts,
    addPost
  } = useApp();
  const [note, setNote] = useState("");

  const c = communities.find((x) => x.id === communityId) || communities[0];
  if (!c) {
    return <EmptyState title="Community not found" detail="Check the community link and try again." />;
  }

  const isJoined = joinedCommunityIds.includes(c.id);
  const communityPosts = posts.filter(
    (p) => p.communityId === c.id || p.category === c.category
  );

  const handleQuickPost = (e) => {
    e.preventDefault();
    if (!note.trim()) return;
    addPost({
      content: note.trim(),
      category: ALL_CATEGORIES.includes(c.category) ? c.category : "Technology",
      intent: "Discussion",
      communityId: c.id
    });
    setNote("");
  };

  return (
    <>
      <div className="community-cover">
        <img src={c.image} alt={c.name} />
      </div>
      <PageTitle
        title={c.name}
        subtitle={`${c.category} · ${c.members.toLocaleString()} members`}
        action={
          <div className="profile-btn-group">
            <Link to={`/communities/${c.id}/manage`} className="secondary-button small-button">
              <Settings size={15} /> Manage
            </Link>
            <button
              type="button"
              className={isJoined ? "secondary-button small-button" : "primary-button small-button"}
              onClick={() => toggleJoinCommunity(c.id)}
            >
              {isJoined ? <Check size={15} /> : <Plus size={15} />}
              {isJoined ? "Joined" : "Join community"}
            </button>
          </div>
        }
      />

      <Card>
        <h3>About this community</h3>
        <p>{c.description}</p>
      </Card>

      {isJoined && (
        <Card>
          <form className="stack-form" onSubmit={handleQuickPost}>
            <TextAreaField
              label={`Post in ${c.name}`}
              placeholder="Share a question, resource, or insight with this community..."
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="form-end">
              <button className="primary-button small-button" disabled={!note.trim()}>
                Share to community <ArrowRight size={14} />
              </button>
            </div>
          </form>
        </Card>
      )}

      <div className="section-heading">
        <h2>Community discussions ({communityPosts.length})</h2>
      </div>
      {communityPosts.length ? (
        <div className="feed-list">
          {communityPosts.map((p) => (
            <PostCard key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="Community is getting started"
          detail="Join this group and publish the first discussion above."
        />
      )}
    </>
  );
}

export function CreateCommunityPage() {
  const { addCommunity } = useApp();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Technology");
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    const created = addCommunity(name.trim(), description.trim(), category);
    navigate(`/communities/${created.id}`);
  };

  return (
    <>
      <PageTitle
        title="Create a community"
        subtitle="Bring people together around a shared interest or goal."
      />
      <Card>
        <form className="stack-form" onSubmit={submit}>
          <Field
            label="Community name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
          <TextAreaField
            label="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={4}
            required
          />
          <div className="form-end">
            <button className="primary-button">Create community</button>
          </div>
        </form>
      </Card>
    </>
  );
}

export function ManageCommunityPage() {
  const { communityId } = useParams();
  const { communities, users, updateCommunity } = useApp();
  const c = communities.find((x) => x.id === communityId) || communities[0];
  const [name, setName] = useState(c?.name || "");
  const [description, setDescription] = useState(c?.description || "");
  const [category, setCategory] = useState(c?.category || "Technology");

  if (!c) {
    return <EmptyState title="Community not found" detail="Unable to load community settings." />;
  }

  const saveSettings = (e) => {
    e.preventDefault();
    updateCommunity(c.id, { name, description, category });
  };

  return (
    <>
      <PageTitle
        title={`Manage ${c.name}`}
        subtitle="Update community info and review active members."
        action={
          <Link to={`/communities/${c.id}`} className="secondary-button small-button">
            Back to community
          </Link>
        }
      />

      <Card>
        <h3>Community settings</h3>
        <form className="stack-form" onSubmit={saveSettings}>
          <Field label="Community name" value={name} onChange={(e) => setName(e.target.value)} required />
          <label className="field">
            <span>Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {ALL_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </label>
          <TextAreaField
            label="Description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          />
          <div className="form-end">
            <button className="primary-button small-button">Save settings</button>
          </div>
        </form>
      </Card>

      <Card>
        <h3>
          <Users size={16} /> Sample active members
        </h3>
        <div className="people-grid">
          {users.slice(0, 4).map((u) => (
            <UserRow
              key={u.id}
              user={u}
              action={<span className="status-pill">Member</span>}
            />
          ))}
        </div>
      </Card>

      <Card>
        <div className="admin-warning">
          <Shield />
          <div>
            <b>Moderator enforcement</b>
            <p>
              In production, community moderator permissions are enforced via Firestore Security
              Rules (`communities/{communityId}/members`) and Firebase Cloud Functions.
            </p>
          </div>
        </div>
      </Card>
    </>
  );
}
