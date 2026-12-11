export const ALL_CATEGORIES = [
  "Technology",
  "Design",
  "Education",
  "Startups",
  "Mindfulness",
  "Career",
  "Creative",
  "Lifestyle"
];

export const FEED_MODES = [
  { id: "custom", label: "For You (Custom)", detail: "Tuned to your chosen topics & rejections" },
  { id: "following", label: "Following Only", detail: "Chronological posts from people you follow" },
  { id: "learning", label: "Deep Learning", detail: "Tech, design, education & deep dives" },
  { id: "calm", label: "Calm & Mindful", detail: "Low-noise ideas, creativity & balance" },
  { id: "fresh", label: "Fresh Vibe", detail: "Rotates topics & creators you haven't explored" }
];

export function extractHashtags(text = "") {
  const matches = text.match(/#[a-zA-Z0-9_]+/g) || [];
  return [...new Set(matches.map((t) => t.toLowerCase()))];
}

/**
 * Computes the user's personalized, non-addictive feed.
 * Any rejected post, blocked category, blocked hashtag, blocked keyword, or muted author
 * is strictly excluded and never shown again.
 */
export function computePersonalizedFeed({ posts, feedPrefs, followingIds, currentUserId }) {
  const {
    mode = "custom",
    selectedCategories = [],
    strictTopicsOnly = false,
    blockedCategories = [],
    blockedTags = [],
    blockedKeywords = [],
    mutedUserIds = [],
    rejectedPostIds = [],
    categoryWeights = {},
    vibeSeed = 0
  } = feedPrefs || {};

  const rejectedSet = new Set(rejectedPostIds);
  const mutedSet = new Set(mutedUserIds);
  const blockedCatSet = new Set(blockedCategories);
  const blockedTagSet = new Set(blockedTags.map((t) => t.toLowerCase()));
  const selectedCatSet = new Set(selectedCategories);
  const followingSet = new Set(followingIds);
  const keywords = blockedKeywords.map((k) => k.trim().toLowerCase()).filter(Boolean);

  let hiddenCount = 0;

  const visible = [];
  for (let i = 0; i < posts.length; i += 1) {
    const post = posts[i];
    const postTags = (post.tags || extractHashtags(post.content)).map((t) => t.toLowerCase());
    const contentLower = (post.content || "").toLowerCase();

    // 1. Hard exclusion rules — never show rejected or blocked content
    const isRejected = rejectedSet.has(post.id);
    const isMutedAuthor = mutedSet.has(post.userId);
    const isBlockedCategory = post.category && blockedCatSet.has(post.category);
    const isBlockedTag = postTags.some((t) => blockedTagSet.has(t));
    const hasBlockedKeyword = keywords.some(
      (kw) => contentLower.includes(kw) || (post.category || "").toLowerCase().includes(kw)
    );

    if (isRejected || isMutedAuthor || isBlockedCategory || isBlockedTag || hasBlockedKeyword) {
      hiddenCount += 1;
      continue;
    }

    // 2. Mode filtering
    const isOwn = post.userId === currentUserId;
    const isFollowed = followingSet.has(post.userId);

    if (mode === "following" && !isFollowed && !isOwn) {
      continue;
    }

    if (mode === "learning") {
      const learningCats = new Set(["Technology", "Design", "Education", "Career", "Startups"]);
      if (!learningCats.has(post.category) && post.intent !== "Deep Dive" && !isOwn) {
        continue;
      }
    }

    if (mode === "calm") {
      const calmCats = new Set(["Mindfulness", "Creative", "Design", "Lifestyle"]);
      if (!calmCats.has(post.category) && !isOwn) {
        continue;
      }
    }

    if (mode === "custom" && strictTopicsOnly && selectedCatSet.size > 0) {
      if (!selectedCatSet.has(post.category) && !isOwn) {
        continue;
      }
    }

    // 3. Adaptive scoring + "vibeSeed" rotation so users can change the feed whenever they want
    let score = 0;
    let whyShown = "";

    if (isOwn) {
      score += 4;
      whyShown = "Your post";
    } else if (selectedCatSet.has(post.category)) {
      score += 6;
      whyShown = `Chosen topic · ${post.category}`;
    } else if (isFollowed) {
      score += 4;
      whyShown = `Following @${post.username}`;
    } else {
      whyShown = post.category ? `Topic · ${post.category}` : "Community post";
    }

    const learnedWeight = categoryWeights[post.category] || 0;
    score += learnedWeight * 2.5;

    if (mode === "learning" && post.intent === "Deep Dive") {
      score += 4;
      whyShown = "Deep Learning pick";
    } else if (mode === "calm") {
      whyShown = `Calm mode · ${post.category || "Mindful"}`;
    }

    // Deterministic rotation when user clicks "Change Feed Vibe"
    if (vibeSeed > 0) {
      const rotationBoost = ((i + vibeSeed * 3) % posts.length) * 0.7;
      score += mode === "fresh" ? rotationBoost * 2 : rotationBoost;
      if (mode === "fresh" && !isOwn) {
        whyShown = `Fresh vibe · ${post.category || "Explore"}`;
      }
    }

    // Preserve chronological priority in Following mode
    if (mode === "following") {
      score = posts.length - i;
    }

    visible.push({ ...post, _score: score, whyShown });
  }

  visible.sort((a, b) => b._score - a._score);

  return {
    items: visible,
    hiddenCount
  };
}
