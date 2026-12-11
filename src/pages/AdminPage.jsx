import { Bell, Check, MessageCircle, Shield, Trash2, Users } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Card, PageTitle } from "../components/UI";

export function AdminPage() {
  const { users, posts, notifications, reports, resolveReport, deletePost } = useApp();

  return (
    <>
      <PageTitle title="Admin overview" subtitle="Platform health, content moderation, and user reports." />

      <div className="stat-grid">
        <Card>
          <span className="stat-icon purple">
            <Users />
          </span>
          <b>{users.length + 1}</b>
          <span>Registered users</span>
        </Card>
        <Card>
          <span className="stat-icon green">
            <MessageCircle />
          </span>
          <b>{posts.length}</b>
          <span>Published posts</span>
        </Card>
        <Card>
          <span className="stat-icon orange">
            <Bell />
          </span>
          <b>{reports.filter((r) => r.status === "Pending").length}</b>
          <span>Pending reports</span>
        </Card>
      </div>

      <Card>
        <div className="admin-warning">
          <Shield />
          <div>
            <b>Security architecture note</b>
            <p>
              In production, administrative actions must be gated by Firebase Auth Custom Claims
              (`request.auth.token.admin == true`) and verified by Cloud Functions.
            </p>
          </div>
        </div>

        <h3>Submitted reports ({reports.length})</h3>
        {reports.length === 0 ? (
          <p className="demo-hint">
            No reports yet. Use "Report post" inside any post's `...` menu to test moderation.
          </p>
        ) : (
          reports.map((r) => (
            <div className="admin-post" key={r.id}>
              <div className="grow">
                <b>
                  {r.postAuthor} · <span className="status-pill">{r.status}</span>
                </b>
                <p>{r.postContent}</p>
                <small>Reason: {r.reason}</small>
              </div>
              {r.status === "Pending" && (
                <div className="profile-btn-group">
                  <button
                    type="button"
                    className="secondary-button tiny-button"
                    onClick={() => resolveReport(r.id, "dismiss")}
                  >
                    <Check size={13} /> Dismiss
                  </button>
                  <button
                    type="button"
                    className="primary-button tiny-button"
                    onClick={() => resolveReport(r.id, "remove")}
                  >
                    <Trash2 size={13} /> Remove post
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </Card>

      <Card>
        <h3>Recent platform content</h3>
        {posts.slice(0, 6).map((p) => (
          <div className="admin-post" key={p.id}>
            <div className="grow">
              <b>
                {p.author} · <span className="topic-pill">{p.category}</span>
              </b>
              <p>{p.content}</p>
            </div>
            <button
              type="button"
              className="secondary-button tiny-button"
              onClick={() => deletePost(p.id)}
              title="Remove post"
            >
              <Trash2 size={13} /> Remove
            </button>
          </div>
        ))}
      </Card>
    </>
  );
}
