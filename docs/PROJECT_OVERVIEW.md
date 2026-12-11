# Honysta — Project Overview & Mind Map

## 1. Problem Statement
Legacy social media platforms optimize for maximum watch time using opaque recommendation algorithms, infinite scrolling, and outrage-driven engagement loops. Users often struggle to stop scrolling (mobile addiction) and repeatedly see topics or creators they have tried to skip.

## 2. The Honysta Solution
**Honysta** (*rebranded from ConnectHub*) solves both **feed fatigue** and **mobile addiction** through three core principles:

1. **User-Owned Custom Feeds:** Choose exact feed modes (*For You*, *Following Only*, *Deep Learning*, *Calm & Mindful*, *Fresh Vibe*) and toggle preferred topics.
2. **Permanent Rejection Shield:** Rejecting a post, category, hashtag, keyword, or creator stores a hard exclusion rule so it **never** reappears, while immediately shifting feed weights away from unwanted topics.
3. **Anti-Addiction Boundaries:** Built-in session timers, finite post batches, "You're all caught up" stopping cues, Dark Mode, and Low-Stimulation Calm Mode.

## 3. System Mind Map

```text
Honysta Platform
├── Public & Auth
│   ├── Landing / About / Features / Legal / Contact
│   └── Firebase Auth (Login, Register, Reset, Verify)
├── Intentional Custom Feed Engine (src/utils/feedEngine.js)
│   ├── Feed Modes (Custom, Following, Learning, Calm, Fresh Vibe)
│   ├── Rejection Shield (Posts, Categories, Tags, Keywords, Authors)
│   └── Adaptive Weights & Transparency ("Why am I seeing this?")
├── Anti-Addiction & Wellbeing (src/pages/SettingsPages.jsx)
│   ├── Session Timer + Conscious Break Gate
│   ├── Mindful Post Batch Limit
│   └── Calm Mode + Hide Like Counts + Dark Mode
├── Profiles & Media (src/pages/ProfilePages.jsx & src/utils/media.js)
│   ├── Profile Photo Upload / Presets / URL Modal
│   ├── Cover Banner Upload / Presets
│   └── Followers / Following / Saved / Liked
├── Social & Communities
│   ├── Create / Edit / Comment / Like / Save / Report Posts
│   ├── Real-time Messaging & Notifications
│   └── Communities (Join, Leave, Post, Manage)
└── Security & Administration
    ├── firestore.rules & storage.rules
    └── Admin Moderation & Report Queue (/admin)
```
