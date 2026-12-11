# Honysta — UI/UX Design & Reverse-Engineering Reference

## 1. Design Direction
- **Identity:** Honysta — clean SaaS-inspired intentional social platform.
- **Color System:** Indigo/Violet (`#635bdb`) primary actions, soft surfaces (`#f6f7fb` / `#ffffff`), full Dark Mode (`#10121e` / `#171a2b`), and Low-Stimulation Calm Mode (`data-calm="true"`).
- **Responsive Breakpoints:**
  - **Desktop (`> 1180px`):** Topbar + Left Navigation Sidebar + Central Feed + Right Feed Shield / Trends / People Panel.
  - **Tablet (`761px–1180px`):** Topbar + Left Sidebar + Central Feed.
  - **Mobile (`<= 760px`):** Compact Topbar + Slide-out Drawer + Single-column Feed + Bottom Navigation Bar (`Feed`, `Explore`, `Create`, `Chat`, `Profile`).

## 2. Core Screen Inventory & Component Hierarchy

### Feed Screen (`/feed` — `FeedPage`)
- `AppLayout` (`Topbar`, `Sidebar`, `Rightbar`, `MobileBottomNav`, `ToastBanner`)
- `PageTitle`
- `FeedControlCard`: Mode pills (`For You`, `Following Only`, `Deep Learning`, `Calm & Mindful`, `Fresh Vibe`), `Change vibe` button, expandable `Topics` selector with strict-mode toggle, and hidden-rules counter.
- `MindfulGate` (renders when session time limit is reached)
- `QuickCompose`
- `PostCard` list: Author link, topic pill, transparent `whyShown` indicator, `...` dropdown menu (Edit, Delete, Hide forever, Block category, Mute author, Copy link, Report), inline **Not for me** rejection bar, Like / Comment / Save actions.
- `CaughtUpCard` / Batch-pause card (anti-doomscroll stopping cue).

### Profile & Photo Studio (`/profile` & `/settings/profile`)
- `ProfilePage`: Cover banner, avatar with camera edit FAB (`ProfilePhotoModal`), bio/role/location/website/interests, Follow/Unfollow & Message buttons, Posts/Liked/Saved tabs.
- `EditProfilePage`: Cover upload + presets, Profile photo upload + presets + URL, username, bio, interests editor.

## 3. Demonstration Journeys
1. **Register / Login:** `/register` or `/login` -> redirects to `/feed`.
2. **Edit Profile Photo:** `/profile` -> click camera icon -> upload image or pick preset -> Save -> verify avatar updates across topbar, sidebar, and authored posts.
3. **Publish Categorized Post with Image:** `/create-post` -> select Topic & Intent -> upload image -> Publish.
4. **Custom Feed & Rejection Shield:** On `/feed`, switch modes, pick topics, click **Not for me** -> **Never show [Category]** -> post disappears and category is excluded permanently (manageable in `/settings/feed`).
5. **Anti-Addiction Session Limit:** Set 5 min / 5 posts in `/settings/feed` -> verify mindful pause gate and batch stopping card on `/feed`.
6. **Engage, Follow, Message, Community, Admin:** Like/comment on `/posts/:id`, follow users, start a chat on `/messages/new`, join/post in `/communities/:id`, and review reports on `/admin`.
