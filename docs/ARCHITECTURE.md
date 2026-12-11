# Honysta — Frontend & Firebase Architecture

## 1. Frontend Architecture (`src/`)

- `src/main.jsx` — React root, `<BrowserRouter>`, and `<AppProvider>`.
- `src/App.jsx` — Route definitions separating Public/Auth routes from the `<AppLayout />` shell.
- `src/context/AppContext.jsx` — Central application state (user profile, posts, comments, follows, communities, messages, notifications, `feedPrefs`, `wellbeing`, and `toast` feedback) persisted to `localStorage` in Demo Mode and integrated with Firebase Auth.
- `src/utils/feedEngine.js` — Pure feed filtering, hard rejection exclusion, adaptive category scoring, and vibe rotation logic.
- `src/utils/media.js` — Client-side `<canvas>` image validation/compression and Firebase Storage upload helper (`uploadProfileOrPostImage`).
- `src/components/AppLayout.jsx` — Responsive 3-column desktop shell, tablet collapsible sidebar, mobile bottom navigation, topbar mindful timer, and dark mode toggle.
- `src/components/UI.jsx` — Reusable UI primitives (`BrandLogo`, `Avatar`, `PostCard` with inline rejection bar, `ProfilePhotoModal`, `ToastBanner`, form fields).
- `src/pages/` — Feature-grouped pages: `PublicPages.jsx`, `AuthPages.jsx`, `FeedPages.jsx`, `ProfilePages.jsx`, `MessagingPages.jsx`, `CommunityPages.jsx`, `SettingsPages.jsx`, `AdminPage.jsx`.

## 2. Firebase Modular SDK (v9+) Integration

- `src/firebase.js` initializes `app`, `auth`, `db` (Firestore), and `storage` conditionally when `VITE_FIREBASE_*` environment variables are present.
- Authentication (`AuthPages.jsx` + `AppContext.jsx`) uses `onAuthStateChanged`, `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `sendPasswordResetEmail`, and `signOut`.
- Media (`src/utils/media.js`) uses `ref`, `uploadBytes`, and `getDownloadURL` for avatar, cover, and post uploads.
- Production security is enforced via `firestore.rules` and `storage.rules`, never client-side UI hiding alone.
