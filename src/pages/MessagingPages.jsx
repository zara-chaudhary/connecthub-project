import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { Check, Plus, Search, Send } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Avatar, Card, EmptyState, PageTitle, UserRow } from "../components/UI";

export function NotificationsPage() {
  const { notifications, setNotifications, showToast } = useApp();

  const markAllRead = () => {
    setNotifications((old) => old.map((n) => ({ ...n, unread: false })));
    showToast("All notifications marked as read");
  };

  const markOneRead = (id) => {
    setNotifications((old) => old.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  return (
    <>
      <PageTitle
        title="Notifications"
        subtitle="Stay up to date without noisy spam."
        action={
          <button type="button" className="secondary-button" onClick={markAllRead}>
            <Check size={16} /> Mark all read
          </button>
        }
      />
      <Card className="notification-list">
        {notifications.length ? (
          notifications.map((n) => (
            <div
              className={`notification-row ${n.unread ? "unread" : ""}`}
              key={n.id}
              onClick={() => markOneRead(n.id)}
            >
              <Avatar src={n.avatar} />
              <div className="grow">
                <b>{n.title}</b>
                <p>{n.detail}</p>
                <small>{n.time}</small>
              </div>
              {n.unread && <span className="unread-dot" />}
            </div>
          ))
        ) : (
          <EmptyState title="No notifications" detail="You're all caught up." />
        )}
      </Card>
    </>
  );
}

export function MessagesPage() {
  const { messages } = useApp();
  const [filter, setFilter] = useState("");
  const filtered = messages.filter((m) =>
    `${m.name} ${m.preview}`.toLowerCase().includes(filter.trim().toLowerCase())
  );

  return (
    <>
      <PageTitle
        title="Messages"
        subtitle="Direct conversations with people you care about."
        action={
          <Link to="/messages/new" className="primary-button small-button">
            <Plus size={16} /> New message
          </Link>
        }
      />
      <Card className="inbox-card">
        <div className="inbox-head">
          <h3>All conversations</h3>
          <span>{messages.length} threads</span>
        </div>
        <div className="inbox-search">
          <Search size={15} />
          <input
            placeholder="Filter conversations..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          />
        </div>
        {filtered.map((m) => (
          <Link to={`/messages/${m.id}`} className="conversation-row" key={m.id}>
            <Avatar src={m.avatar} name={m.name} size="lg" />
            <div className="grow">
              <b>{m.name}</b>
              <p>{m.preview}</p>
            </div>
            <div className="conversation-meta">
              <small>{m.time}</small>
              {m.unread > 0 && <span className="unread-count">{m.unread}</span>}
            </div>
          </Link>
        ))}
      </Card>
    </>
  );
}

export function ChatPage() {
  const { conversationId } = useParams();
  const { messages, addMessage, markConversationRead } = useApp();
  const chat = messages.find((m) => m.id === conversationId) || messages[0];
  const [text, setText] = useState("");

  useEffect(() => {
    if (chat && chat.unread > 0) {
      markConversationRead(chat.id);
    }
  }, [chat, markConversationRead]);

  if (!chat) {
    return <EmptyState title="Conversation not found" detail="Start a new conversation from Messages." />;
  }

  const submit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    addMessage(chat.id, text.trim());
    setText("");
  };

  return (
    <>
      <PageTitle
        title="Conversation"
        subtitle={`Chatting with ${chat.name}`}
        action={
          <Link to="/messages" className="secondary-button small-button">
            All chats
          </Link>
        }
      />
      <Card className="chat-card">
        <div className="chat-person">
          <Avatar src={chat.avatar} name={chat.name} />
          <div>
            <b>{chat.name}</b>
            <span className="online-label">● Active recently</span>
          </div>
        </div>
        <div className="chat-messages">
          {chat.messages.length === 0 && (
            <p className="demo-hint">Say hello to start your conversation with {chat.name}.</p>
          )}
          {chat.messages.map((m, i) => (
            <div key={i} className={`chat-bubble ${m.from === "me" ? "mine" : ""}`}>
              {m.text}
              <small>{m.time}</small>
            </div>
          ))}
        </div>
        <form className="chat-compose" onSubmit={submit}>
          <input
            placeholder="Write a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <button className="primary-button icon-only" aria-label="Send message">
            <Send size={17} />
          </button>
        </form>
      </Card>
    </>
  );
}

export function NewMessagePage() {
  const { users, startOrOpenConversation } = useApp();
  const navigate = useNavigate();

  const openChat = (user) => {
    const id = startOrOpenConversation(user);
    navigate(`/messages/${id}`);
  };

  return (
    <>
      <PageTitle title="New conversation" subtitle="Choose someone to start chatting with." />
      <div className="people-grid">
        {users.map((u) => (
          <Card key={u.id}>
            <UserRow
              user={u}
              action={
                <button
                  type="button"
                  onClick={() => openChat(u)}
                  className="primary-button tiny-button"
                >
                  Message
                </button>
              }
            />
          </Card>
        ))}
      </div>
    </>
  );
}
