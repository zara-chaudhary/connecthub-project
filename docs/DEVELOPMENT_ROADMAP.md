# Honysta — Development Roadmap & Milestones

## Completed Refinement Milestone
- **Rebranding:** Renamed project, UI identity, routes, and storage keys from `ConnectHub` to `Honysta`.
- **Profile Picture & Identity Editor:** Added device file upload (with client-side compression and Firebase Storage support), avatar presets, cover presets/upload, quick camera modal on `/profile`, and automatic avatar/name sync across authored posts and comments.
- **Custom Intentional Feed Engine:** Added 5 feed modes (`For You`, `Following Only`, `Deep Learning`, `Calm & Mindful`, `Fresh Vibe`), topic chip toggles, strict topic filter, and instant `Change vibe` rotation.
- **Permanent Rejection Shield:** Added 1-click "Not for me" controls on every post to permanently hide posts, block categories, block hashtags, block keywords, or mute creators, with instant feed adaptation and Undo support.
- **Anti-Addiction Guardrails:** Added session time limit, mindful post batch limit, "You're all caught up" stopping cards, Dark Mode, Calm Low-Stimulation Mode, and Hide Like Counts.
- **Firebase Security Rules:** Added `firestore.rules` and `storage.rules` covering all collections, `userPreferences`, and media upload constraints.

## Next Production Phases
1. **Firebase Project Provisioning:** Add `.env.local` credentials and enable Email/Password Authentication, Firestore, and Storage.
2. **Real-Time Firestore Sync:** Wire `posts`, `comments`, `conversations`, `notifications`, and `userPreferences` listeners to Firestore modular SDK queries.
3. **Cloud Functions:** Deploy scheduled expired-story cleanup, trusted notification triggers, and admin custom-claim management.
4. **Automated Testing & Hosting:** Add Vitest + React Testing Library + Playwright suites and deploy via `firebase deploy --only hosting`.
