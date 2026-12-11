# Honysta — Cloud Firestore Database Design

## Core Collections & Subcollections

1. `users/{userId}` — Public profile fields (`name`, `username`, `role`, `location`, `website`, `bio`, `interests`, `avatar`, `cover`, `followersCount`, `followingCount`, `createdAt`). Never stores passwords or privileged admin roles writable by the user.
2. `users/{userId}/followers/{followerId}` & `users/{userId}/following/{followingId}` — Scalable follow edges avoiding unbounded arrays on user documents.
3. `users/{userId}/notifications/{notificationId}` — Per-user notification inbox (`title`, `detail`, `unread`, `createdAt`).
4. `userPreferences/{userId}` — Private custom feed & anti-addiction document:
   - `mode`, `selectedCategories`, `strictTopicsOnly`
   - `rejectedPostIds`, `blockedCategories`, `blockedTags`, `blockedKeywords`, `mutedUserIds`
   - `categoryWeights`, `sessionLimitMinutes`, `postBatchLimit`, `calmMode`, `hideLikeCounts`, `darkMode`
5. `posts/{postId}` — Feed items (`authorId`, `content`, `category`, `intent`, `tags`, `image`, `visibility`, `communityId`, `likesCount`, `commentsCount`, `createdAt`).
   - `posts/{postId}/comments/{commentId}` — Threaded comments.
   - `posts/{postId}/likes/{userId}` — Document ID equals `userId` to prevent duplicate likes cleanly.
6. `conversations/{conversationId}` & `conversations/{conversationId}/messages/{messageId}` — Participant-restricted real-time chat threads.
7. `communities/{communityId}` & `communities/{communityId}/members/{userId}` — Group metadata and membership roles.
8. `reports/{reportId}` — User-submitted content reports, readable and resolvable only by administrators with custom claims.
9. `auditLogs/{logId}` — Server-written moderation and admin activity trail.
