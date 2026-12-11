import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { initialCommunities, initialMessages, initialNotifications, initialPosts, initialUsers } from "../data/demo";
import { firebaseConfigured, auth } from "../firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { extractHashtags } from "../utils/feedEngine";
import { defaultIntention, localDateKey } from "../utils/intention";

const AppContext = createContext(null);

const read = (key, fallback, legacyKey = null) => {
  try {
    const value = localStorage.getItem(key);
    if (value) return JSON.parse(value);
    if (legacyKey) {
      const legacy = localStorage.getItem(legacyKey);
      if (legacy) return JSON.parse(legacy);
    }
    return fallback;
  } catch {
    return fallback;
  }
};

const defaultFeedPrefs = {
  mode: "custom",
  selectedCategories: ["Technology", "Design", "Education", "Mindfulness"],
  strictTopicsOnly: false,
  blockedCategories: [],
  blockedTags: [],
  blockedKeywords: [],
  mutedUserIds: [],
  rejectedPostIds: [],
  categoryWeights: {},
  vibeSeed: 0
};

const defaultWellbeing = {
  sessionLimitMinutes: 15,
  postBatchLimit: 8,
  sessionSeconds: 0,
  extraMinutesGranted: 0,
  calmMode: false,
  hideLikeCounts: false,
  darkMode: false,
  intention: { ...defaultIntention }
};

const defaultCurrentUser = {
  id: "me",
  name: "Abdul Ahad",
  username: "abdulahad",
  email: "",
  role: "Computer Science Student",
  location: "Pakistan",
  website: "",
  interests: ["Technology", "Design", "Mindfulness"],
  bio: "Building, learning and connecting intentionally on Honysta.",
  avatar: "https://i.pravatar.cc/200?img=11",
  cover: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
  followers: 125,
  following: 2
};

export function AppProvider({ children }) {
  const [posts, setPosts] = useState(() => read("honysta_posts", initialPosts, "ch_posts"));
  const [users, setUsers] = useState(() => read("honysta_users", initialUsers, "ch_users"));
  const [saved, setSaved] = useState(() => read("honysta_saved", [], "ch_saved"));
  const [followingIds, setFollowingIds] = useState(() => read("honysta_following", ["u1", "u2"]));
  const [joinedCommunityIds, setJoinedCommunityIds] = useState(() => read("honysta_communities_joined", ["c1"]));
  const [notifications, setNotifications] = useState(() => read("honysta_notifications", initialNotifications, "ch_notifications"));
  const [messages, setMessages] = useState(() => read("honysta_messages", initialMessages, "ch_messages"));
  const [communities, setCommunities] = useState(() => read("honysta_communities", initialCommunities, "ch_communities"));
  const [reports, setReports] = useState(() => read("honysta_reports", []));
  const [currentUser, setCurrentUser] = useState(() => read("honysta_current_user", defaultCurrentUser, "ch_current_user"));
  const [feedPrefs, setFeedPrefs] = useState(() => ({ ...defaultFeedPrefs, ...read("honysta_feed_prefs", defaultFeedPrefs) }));
  const [wellbeing, setWellbeing] = useState(() => {
    const stored = read("honysta_wellbeing", defaultWellbeing);
    return {
      ...defaultWellbeing,
      ...stored,
      intention: { ...defaultIntention, ...(stored.intention || {}) }
    };
  });
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [toast, setToast] = useState(null);
  const lastRejectionRef = useRef(null);
  const toastTimerRef = useRef(null);

  useEffect(() => { localStorage.setItem("honysta_posts", JSON.stringify(posts)); }, [posts]);
  useEffect(() => { localStorage.setItem("honysta_users", JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem("honysta_saved", JSON.stringify(saved)); }, [saved]);
  useEffect(() => { localStorage.setItem("honysta_following", JSON.stringify(followingIds)); }, [followingIds]);
  useEffect(() => { localStorage.setItem("honysta_communities_joined", JSON.stringify(joinedCommunityIds)); }, [joinedCommunityIds]);
  useEffect(() => { localStorage.setItem("honysta_notifications", JSON.stringify(notifications)); }, [notifications]);
  useEffect(() => { localStorage.setItem("honysta_messages", JSON.stringify(messages)); }, [messages]);
  useEffect(() => { localStorage.setItem("honysta_communities", JSON.stringify(communities)); }, [communities]);
  useEffect(() => { localStorage.setItem("honysta_reports", JSON.stringify(reports)); }, [reports]);
  useEffect(() => { localStorage.setItem("honysta_current_user", JSON.stringify(currentUser)); }, [currentUser]);
  useEffect(() => { localStorage.setItem("honysta_feed_prefs", JSON.stringify(feedPrefs)); }, [feedPrefs]);
  useEffect(() => { localStorage.setItem("honysta_wellbeing", JSON.stringify(wellbeing)); }, [wellbeing]);

  // Apply Dark Mode and Calm Mode attributes globally
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", wellbeing.darkMode ? "dark" : "light");
    document.documentElement.setAttribute("data-calm", wellbeing.calmMode ? "true" : "false");
  }, [wellbeing.darkMode, wellbeing.calmMode]);

  // Mindful session timer ticks while tab is active
  useEffect(() => {
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        setWellbeing((prev) => ({ ...prev, sessionSeconds: prev.sessionSeconds + 5 }));
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!firebaseConfigured || !auth) return;
    return onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      if (user) {
        setCurrentUser((old) => ({
          ...old,
          id: user.uid,
          name: user.displayName || old.name,
          email: user.email || old.email
        }));
      }
    });
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const showToast = useCallback((message, actionLabel = null, onAction = null) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), message, actionLabel, onAction });
    toastTimerRef.current = setTimeout(() => setToast(null), 5000);
  }, []);

  const updateProfile = useCallback((patch) => {
    setCurrentUser((old) => {
      const next = { ...old, ...patch };
      // Propagate updated name, username, and avatar to all posts & comments authored by currentUser
      setPosts((prevPosts) =>
        prevPosts.map((p) => {
          const isMine = p.userId === old.id || p.userId === next.id;
          const updatedComments = Array.isArray(p.commentsList)
            ? p.commentsList.map((c) =>
                c.userId === old.id || c.userId === next.id
                  ? { ...c, author: next.name, username: next.username, avatar: next.avatar }
                  : c
              )
            : p.commentsList;
          return isMine
            ? { ...p, author: next.name, username: next.username, avatar: next.avatar, commentsList: updatedComments }
            : { ...p, commentsList: updatedComments };
        })
      );
      return next;
    });
    showToast("Profile updated");
  }, [showToast]);

  const addPost = useCallback((payload, legacyImage = "") => {
    const data = typeof payload === "string"
      ? { content: payload, image: legacyImage, category: "Technology", intent: "Discussion", visibility: "Public" }
      : payload;

    const extractedTags = extractHashtags(data.content);
    const customTags = (data.tags || [])
      .map((t) => (t.startsWith("#") ? t.toLowerCase() : `#${t.toLowerCase()}`))
      .filter((t) => t.length > 1);
    const allTags = [...new Set([...extractedTags, ...customTags])];

    const post = {
      id: `p${Date.now()}`,
      userId: currentUser.id,
      author: currentUser.name,
      username: currentUser.username,
      avatar: currentUser.avatar,
      time: "Just now",
      category: data.category || "Technology",
      intent: data.intent || "Discussion",
      tags: allTags,
      visibility: data.visibility || "Public",
      communityId: data.communityId || null,
      content: data.content,
      image: data.image || "",
      likes: 0,
      comments: 0,
      liked: false,
      commentsList: []
    };
    setPosts((old) => [post, ...old]);
    showToast("Post published");
    return post;
  }, [currentUser, showToast]);

  const editPost = useCallback((postId, patch) => {
    setPosts((old) =>
      old.map((p) => {
        if (p.id !== postId) return p;
        const nextContent = patch.content !== undefined ? patch.content : p.content;
        const nextTags = patch.tags || extractHashtags(nextContent);
        return { ...p, ...patch, tags: nextTags };
      })
    );
    showToast("Post updated");
  }, [showToast]);

  const deletePost = useCallback((postId) => {
    setPosts((old) => old.filter((p) => p.id !== postId));
    setSaved((old) => old.filter((id) => id !== postId));
    showToast("Post deleted");
  }, [showToast]);

  const toggleLike = useCallback((id) => {
    setPosts((old) =>
      old.map((p) => {
        if (p.id !== id) return p;
        const nextLiked = !p.liked;
        // Positive feed signal when liking
        if (p.category) {
          setFeedPrefs((fp) => ({
            ...fp,
            categoryWeights: {
              ...fp.categoryWeights,
              [p.category]: (fp.categoryWeights[p.category] || 0) + (nextLiked ? 1 : -1)
            }
          }));
        }
        return { ...p, liked: nextLiked, likes: Math.max(0, p.likes + (nextLiked ? 1 : -1)) };
      })
    );
  }, []);

  const addComment = useCallback((postId, text) => {
    const newComment = {
      id: `cm${Date.now()}`,
      userId: currentUser.id,
      author: currentUser.name,
      username: currentUser.username,
      avatar: currentUser.avatar,
      text,
      time: "Just now"
    };
    setPosts((old) =>
      old.map((p) =>
        p.id === postId
          ? {
              ...p,
              comments: (p.comments || 0) + 1,
              lastComment: `${currentUser.name}: ${text}`,
              commentsList: [...(p.commentsList || []), newComment]
            }
          : p
      )
    );
  }, [currentUser]);

  const deleteComment = useCallback((postId, commentId) => {
    setPosts((old) =>
      old.map((p) => {
        if (p.id !== postId) return p;
        const nextList = (p.commentsList || []).filter((c) => c.id !== commentId);
        return {
          ...p,
          comments: Math.max(0, nextList.length),
          commentsList: nextList,
          lastComment: nextList.length ? `${nextList[nextList.length - 1].author}: ${nextList[nextList.length - 1].text}` : ""
        };
      })
    );
    showToast("Comment removed");
  }, [showToast]);

  const toggleSave = useCallback((id) => {
    setSaved((old) => {
      const exists = old.includes(id);
      showToast(exists ? "Removed from saved" : "Saved to bookmarks");
      return exists ? old.filter((x) => x !== id) : [...old, id];
    });
  }, [showToast]);

  const undoLastRejection = useCallback(() => {
    const snapshot = lastRejectionRef.current;
    if (!snapshot) return;
    setFeedPrefs(snapshot);
    lastRejectionRef.current = null;
    showToast("Feed preference restored");
  }, [showToast]);

  /**
   * Core anti-addiction / custom-feed rejection action:
   * - reason: "post" (never show this post) | "category" (never show this category) | "author" (mute creator) | "tag" (block primary tag)
   */
  const rejectPost = useCallback((post, reason = "post", specificTag = null) => {
    if (!post) return;
    setFeedPrefs((prev) => {
      lastRejectionRef.current = prev;
      const nextRejected = prev.rejectedPostIds.includes(post.id)
        ? prev.rejectedPostIds
        : [...prev.rejectedPostIds, post.id];
      const nextWeights = { ...prev.categoryWeights };
      if (post.category) {
        nextWeights[post.category] = (nextWeights[post.category] || 0) - 3;
      }

      let nextBlockedCats = prev.blockedCategories;
      let nextSelectedCats = prev.selectedCategories;
      let nextMuted = prev.mutedUserIds;
      let nextBlockedTags = prev.blockedTags;
      let nextVibeSeed = prev.vibeSeed;

      if (reason === "category" && post.category) {
        nextBlockedCats = prev.blockedCategories.includes(post.category)
          ? prev.blockedCategories
          : [...prev.blockedCategories, post.category];
        nextSelectedCats = prev.selectedCategories.filter((c) => c !== post.category);
        nextVibeSeed += 1;
      } else if (reason === "author" && post.userId) {
        nextMuted = prev.mutedUserIds.includes(post.userId)
          ? prev.mutedUserIds
          : [...prev.mutedUserIds, post.userId];
      } else if (reason === "tag") {
        const tag = (specificTag || (post.tags && post.tags[0]) || "").toLowerCase();
        if (tag && !prev.blockedTags.includes(tag)) {
          nextBlockedTags = [...prev.blockedTags, tag];
        }
      } else {
        // Rejecting individual posts also shifts vibe slightly so feed refreshes away from unwanted patterns
        nextVibeSeed += 1;
      }

      return {
        ...prev,
        rejectedPostIds: nextRejected,
        blockedCategories: nextBlockedCats,
        selectedCategories: nextSelectedCats,
        mutedUserIds: nextMuted,
        blockedTags: nextBlockedTags,
        categoryWeights: nextWeights,
        vibeSeed: nextVibeSeed
      };
    });

    const msgMap = {
      post: "Post hidden · Never shown again",
      category: `Blocked "${post.category}" · Feed adapted`,
      author: `Muted @${post.username} · Never shown again`,
      tag: `Blocked ${specificTag || (post.tags && post.tags[0]) || "topic"} · Feed adapted`
    };
    showToast(msgMap[reason] || msgMap.post, "Undo", undoLastRejection);
  }, [showToast, undoLastRejection]);

  const shiftFeedVibe = useCallback(() => {
    setFeedPrefs((prev) => ({
      ...prev,
      mode: prev.mode === "following" ? "fresh" : prev.mode,
      vibeSeed: prev.vibeSeed + 1
    }));
    showToast("Feed refreshed with a new mix");
  }, [showToast]);

  const updateFeedPrefs = useCallback((patch) => {
    setFeedPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  const toggleSelectedCategory = useCallback((category) => {
    setFeedPrefs((prev) => {
      const exists = prev.selectedCategories.includes(category);
      const nextSelected = exists
        ? prev.selectedCategories.filter((c) => c !== category)
        : [...prev.selectedCategories, category];
      const nextBlocked = prev.blockedCategories.filter((c) => c !== category);
      return { ...prev, selectedCategories: nextSelected, blockedCategories: nextBlocked };
    });
  }, []);

  const restoreFeedRule = useCallback((type, value) => {
    setFeedPrefs((prev) => {
      if (type === "category") return { ...prev, blockedCategories: prev.blockedCategories.filter((x) => x !== value) };
      if (type === "tag") return { ...prev, blockedTags: prev.blockedTags.filter((x) => x !== value) };
      if (type === "keyword") return { ...prev, blockedKeywords: prev.blockedKeywords.filter((x) => x !== value) };
      if (type === "author") return { ...prev, mutedUserIds: prev.mutedUserIds.filter((x) => x !== value) };
      if (type === "rejected") return { ...prev, rejectedPostIds: [] };
      return prev;
    });
    showToast("Feed preference updated");
  }, [showToast]);

  const resetAllRejections = useCallback(() => {
    setFeedPrefs(defaultFeedPrefs);
    showToast("All feed filters & rejections reset");
  }, [showToast]);

  const updateWellbeing = useCallback((patch) => {
    setWellbeing((prev) => ({ ...prev, ...patch }));
  }, []);

  const grantExtraMinutes = useCallback((mins = 5) => {
    setWellbeing((prev) => ({ ...prev, extraMinutesGranted: prev.extraMinutesGranted + mins }));
    showToast(`Extended mindful session by ${mins} min`);
  }, [showToast]);

  const resetSessionTimer = useCallback(() => {
    setWellbeing((prev) => ({ ...prev, sessionSeconds: 0, extraMinutesGranted: 0 }));
    showToast("Session timer reset");
  }, [showToast]);

  const setDailyIntention = useCallback((purpose, note = "") => {
    setWellbeing((prev) => ({
      ...prev,
      intention: {
        ...defaultIntention,
        ...prev.intention,
        date: localDateKey(),
        purpose,
        note: String(note || "").trim()
      }
    }));
    showToast("Today's intention saved");
  }, [showToast]);

  const clearDailyIntention = useCallback(() => {
    setWellbeing((prev) => ({
      ...prev,
      intention: { ...defaultIntention, skipPrompt: prev.intention?.skipPrompt || false }
    }));
    showToast("Today's intention cleared — set it again on the feed");
  }, [showToast]);

  const todayKey = localDateKey();
  const todaysIntention =
    wellbeing.intention?.date === todayKey && wellbeing.intention?.purpose
      ? wellbeing.intention
      : null;
  const needsDailyIntention = !wellbeing.intention?.skipPrompt && !todaysIntention;

  const toggleFollow = useCallback((targetUserId) => {
    if (!targetUserId || targetUserId === currentUser.id) return;
    setFollowingIds((prev) => {
      const isFollowing = prev.includes(targetUserId);
      const next = isFollowing ? prev.filter((id) => id !== targetUserId) : [...prev, targetUserId];
      setUsers((uList) =>
        uList.map((u) =>
          u.id === targetUserId
            ? { ...u, followers: Math.max(0, (u.followers || 0) + (isFollowing ? -1 : 1)) }
            : u
        )
      );
      setCurrentUser((me) => ({
        ...me,
        following: Math.max(0, (me.following || 0) + (isFollowing ? -1 : 1))
      }));
      showToast(isFollowing ? "Unfollowed user" : "Following user");
      return next;
    });
  }, [currentUser.id, showToast]);

  const toggleJoinCommunity = useCallback((communityId) => {
    setJoinedCommunityIds((prev) => {
      const joined = prev.includes(communityId);
      setCommunities((list) =>
        list.map((c) =>
          c.id === communityId ? { ...c, members: Math.max(0, c.members + (joined ? -1 : 1)) } : c
        )
      );
      showToast(joined ? "Left community" : "Joined community");
      return joined ? prev.filter((id) => id !== communityId) : [...prev, communityId];
    });
  }, [showToast]);

  const addCommunity = useCallback((name, description, category) => {
    const item = {
      id: `c${Date.now()}`,
      name,
      description,
      category,
      members: 1,
      image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800"
    };
    setCommunities((old) => [item, ...old]);
    setJoinedCommunityIds((old) => [...old, item.id]);
    showToast("Community created");
    return item;
  }, [showToast]);

  const updateCommunity = useCallback((communityId, patch) => {
    setCommunities((old) => old.map((c) => (c.id === communityId ? { ...c, ...patch } : c)));
    showToast("Community settings saved");
  }, [showToast]);

  const addMessage = useCallback((conversationId, text) => {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setMessages((old) =>
      old.map((m) =>
        m.id === conversationId
          ? {
              ...m,
              preview: text,
              time: "Now",
              unread: 0,
              messages: [...m.messages, { from: "me", text, time }]
            }
          : m
      )
    );
  }, []);

  const markConversationRead = useCallback((conversationId) => {
    setMessages((old) =>
      old.map((m) => (m.id === conversationId && m.unread > 0 ? { ...m, unread: 0 } : m))
    );
  }, []);

  const startOrOpenConversation = useCallback((user) => {
    const existing = messages.find((m) => m.userId === user.id || m.name === user.name);
    if (existing) return existing.id;
    const newId = `m${Date.now()}`;
    const newConvo = {
      id: newId,
      userId: user.id,
      name: user.name,
      avatar: user.avatar,
      preview: "Start the conversation...",
      time: "Now",
      unread: 0,
      messages: []
    };
    setMessages((old) => [newConvo, ...old]);
    return newId;
  }, [messages]);

  const reportPost = useCallback((post, reason = "Inappropriate or unwanted content") => {
    const report = {
      id: `r${Date.now()}`,
      postId: post.id,
      postAuthor: post.author,
      postContent: post.content,
      reason,
      status: "Pending",
      createdAt: "Just now"
    };
    setReports((old) => [report, ...old]);
    rejectPost(post, "post");
    showToast("Post reported & hidden from your feed");
  }, [rejectPost, showToast]);

  const resolveReport = useCallback((reportId, action) => {
    setReports((old) =>
      old.map((r) => {
        if (r.id !== reportId) return r;
        if (action === "remove") {
          setPosts((pOld) => pOld.filter((p) => p.id !== r.postId));
        }
        return { ...r, status: action === "remove" ? "Removed" : "Dismissed" };
      })
    );
    showToast(action === "remove" ? "Post removed from platform" : "Report dismissed");
  }, [showToast]);

  const logout = useCallback(async () => {
    if (firebaseConfigured && auth && firebaseUser) await signOut(auth);
    setFirebaseUser(null);
  }, [firebaseUser]);

  const totalAllowedSeconds = wellbeing.sessionLimitMinutes > 0
    ? (wellbeing.sessionLimitMinutes + wellbeing.extraMinutesGranted) * 60
    : Infinity;
  const remainingSeconds = Number.isFinite(totalAllowedSeconds)
    ? Math.max(0, totalAllowedSeconds - wellbeing.sessionSeconds)
    : Infinity;
  const isTimeLimitReached = Number.isFinite(totalAllowedSeconds) && wellbeing.sessionSeconds >= totalAllowedSeconds;

  const value = useMemo(() => ({
    posts, users, saved, followingIds, joinedCommunityIds, notifications, setNotifications,
    messages, communities, reports, currentUser, setCurrentUser, feedPrefs, wellbeing,
    toast, showToast, dismissToast,
    addPost, editPost, deletePost, toggleLike, addComment, deleteComment, toggleSave,
    rejectPost, undoLastRejection, shiftFeedVibe, updateFeedPrefs, toggleSelectedCategory,
    restoreFeedRule, resetAllRejections, updateWellbeing, grantExtraMinutes, resetSessionTimer,
    remainingSeconds, isTimeLimitReached,
    todaysIntention, needsDailyIntention, setDailyIntention, clearDailyIntention,
    toggleFollow, toggleJoinCommunity, addCommunity, updateCommunity,
    addMessage, markConversationRead, startOrOpenConversation,
    updateProfile, reportPost, resolveReport, logout,
    firebaseConfigured, firebaseUser
  }), [
    posts, users, saved, followingIds, joinedCommunityIds, notifications, messages,
    communities, reports, currentUser, feedPrefs, wellbeing, toast, showToast, dismissToast,
    addPost, editPost, deletePost, toggleLike, addComment, deleteComment, toggleSave,
    rejectPost, undoLastRejection, shiftFeedVibe, updateFeedPrefs, toggleSelectedCategory,
    restoreFeedRule, resetAllRejections, updateWellbeing, grantExtraMinutes, resetSessionTimer,
    remainingSeconds, isTimeLimitReached,
    todaysIntention, needsDailyIntention, setDailyIntention, clearDailyIntention,
    toggleFollow, toggleJoinCommunity, addCommunity, updateCommunity,
    addMessage, markConversationRead, startOrOpenConversation,
    updateProfile, reportPost, resolveReport, logout, firebaseUser
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
