# Honysta

**Honysta** (*formerly ConnectHub*) is an intentional, anti-addiction social networking platform built with **React, Vite, React Router, and Firebase**.

Unlike traditional social platforms that trap users with manipulative infinite feeds, Honysta gives every user direct control over **what type of feed they want**, **permanent rejection of unwanted posts/topics/authors**, and **mindful time & batch limits** to solve mobile addiction.

---

## Key Features

1. **Custom Intentional Feed & Rejection Shield**
   - Switch instantly between **For You (Custom)**, **Following Only**, **Deep Learning**, **Calm & Mindful**, and **Fresh Vibe**.
   - Click **Not for me** on any post to permanently hide that post, block its category, block a `#hashtag`, or mute the creator — and Honysta immediately adapts your feed.
   - Block custom keywords forever and manage/restore all rules from `/settings/feed`.
2. **Anti-Mobile-Addiction Guardrails**
   - Configurable **Session Time Limit** (5, 10, 15, 30 min, or Unlimited) with live mindful timer and conscious break gate.
   - Configurable **Mindful Post Batch Limit** + *"You're all caught up"* stopping cues (no endless rabbit holes).
   - **Dark Mode**, **Calm Low-Stimulation Mode**, and **Hide Like Counts** under `/settings/appearance`.
   - **Daily intention prompt** on `/feed`: once per day, name why you opened Honysta (check-in, learn, connect, create, or calm browse) before the posts appear. Manage or skip it under `/settings/feed`.
3. **Profile Picture & Identity Studio**
   - Edit your profile photo directly from your Profile page camera button or `/settings/profile`.
   - Upload photos from your device (with automatic client-side resizing + Firebase Storage readiness), pick presets, or paste an image URL, plus edit your cover banner, bio, location, website, and interests.
4. **Full Social Experience**
   - Posts with topics, hashtags, intent labels, and image upload (`CreatePostPage` & `EditPostPage`).
   - Persisted comments, likes, bookmarks, follow/unfollow, notifications, direct messaging, communities (join/leave/manage/post), hashtag pages, search, and admin report moderation.

---

## Running Locally

```bash
cd honysta
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

---

## Demo Mode vs Firebase Mode

- **Demo Mode (default):** Runs immediately without Firebase credentials. Profile photos, custom feed rules, rejected posts, comments, and chats persist in browser `localStorage`.
- **Firebase Mode:** Copy `.env.example` to `.env.local` and fill in your `VITE_FIREBASE_*` keys. See `firestore.rules`, `storage.rules`, and `docs/FIREBASE_DATABASE_DESIGN.md` for backend setup.

---

## Main Routes

| Area | Route |
|---|---|
| Landing & Public | `/`, `/about`, `/features`, `/privacy`, `/terms`, `/guidelines`, `/contact` |
| Auth | `/login`, `/register`, `/forgot-password`, `/verify-email` |
| Feed & Discovery | `/feed`, `/app`, `/explore`, `/trending`, `/hashtag/:tag`, `/search` |
| Posts | `/create-post`, `/posts/:postId`, `/posts/:postId/edit` |
| Profile | `/profile`, `/profile/:userId`, `/settings/profile`, `/followers`, `/following`, `/saved`, `/liked` |
| Messages & Alerts | `/messages`, `/messages/new`, `/messages/:conversationId`, `/notifications` |
| Communities | `/communities`, `/communities/create`, `/communities/:communityId`, `/communities/:communityId/manage` |
| Settings & Wellbeing | `/settings`, `/settings/feed`, `/settings/appearance` |
| Admin | `/admin` |
