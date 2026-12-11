# Honysta — Firebase Security Architecture

## 1. Defense-in-Depth Principles
- UI button hiding in React is **never** a security boundary. All data access and ownership checks are enforced in `firestore.rules` and `storage.rules`.
- Administrative privileges must use **Firebase Auth Custom Claims** (`request.auth.token.admin == true`), assigned only by trusted Admin SDK / Cloud Functions.
- Passwords are never stored in Firestore; Firebase Authentication handles credentials and session tokens.

## 2. Firestore Access Boundaries (`firestore.rules`)
- **Users (`users/{userId}`):** Signed-in read; owner-only write with self-escalation blocked.
- **Feed & Anti-Addiction Rules (`userPreferences/{userId}`):** Strictly private per user (`request.auth.uid == userId`) so blocked topics, muted authors, rejected posts, and session timers remain private.
- **Posts, Comments, Likes (`posts/{postId}`):** Public or owner-readable; author-validated writes; deterministic `likes/{userId}` document ID prevents duplicate likes.
- **Conversations & Messages (`conversations/{conversationId}`):** Strictly restricted to UIDs listed in `participants`.
- **Reports & Audit Logs (`reports/`, `auditLogs/`):** Signed-in users can submit reports for themselves; only admins can review or resolve reports.

## 3. Storage Access Boundaries (`storage.rules`)
- User profile photos and covers (`users/{userId}/...`) and post attachments (`posts/{userId}/...`) validate ownership (`request.auth.uid == userId`), MIME type (`image/jpeg|png|webp|gif`), and maximum size (`8 MB`).
