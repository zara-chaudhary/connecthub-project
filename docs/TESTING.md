# Honysta — Verification & Testing Guide

## 1. Automated Verification Run
- `npm run build` (`vite build`): verifies JSX compilation, module imports, CSS bundling, and production asset generation.
- `feedEngine.js` unit verification: verifies hard exclusion of `rejectedPostIds`, `blockedCategories`, `blockedTags`, `blockedKeywords`, and `mutedUserIds`.

## 2. Manual User Journey Checklist
1. **Profile Photo Edit:** Go to `/profile`, click the camera icon on your avatar (or **Change photo**), upload an image from your device or choose a preset, save, and verify the updated avatar appears in the topbar, sidebar, `/feed` quick-compose, and your posts.
2. **Custom Feed & Topic Control:** On `/feed`, click **Topics**, toggle categories, enable **Only show selected topics**, and switch modes (`For You`, `Following Only`, `Deep Learning`, `Calm & Mindful`, `Fresh Vibe`).
3. **Permanent Rejection ("Never show again"):** Click **Not for me** on a post and pick **Never show [Category]** or **Hide this post**. Refresh the browser and verify it never reappears. Restore it anytime under `/settings/feed`.
4. **Anti-Addiction Session Limit:** Set a 5-minute limit and 5-post batch in `/settings/feed`, return to `/feed`, and verify the mindful batch pause card and session timer behavior.
5. **Dark & Calm Mode:** Toggle Dark Mode from the topbar moon/sun icon or `/settings/appearance`.
