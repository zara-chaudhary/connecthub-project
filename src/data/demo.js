export const AVATAR_PRESETS = [
  "https://i.pravatar.cc/200?img=11",
  "https://i.pravatar.cc/200?img=47",
  "https://i.pravatar.cc/200?img=12",
  "https://i.pravatar.cc/200?img=44",
  "https://i.pravatar.cc/200?img=13",
  "https://i.pravatar.cc/200?img=32",
  "https://i.pravatar.cc/200?img=56",
  "https://i.pravatar.cc/200?img=68"
];

export const COVER_PRESETS = [
  "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
  "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200",
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200",
  "https://images.unsplash.com/photo-1557683316-973673baf926?w=1200"
];

export const initialUsers = [
  {
    id: "u1",
    name: "Ayesha Khan",
    username: "ayesha.designs",
    role: "Product Designer",
    location: "Lahore, Pakistan",
    website: "https://ayesha.design",
    interests: ["Design", "Mindfulness", "UX Research"],
    bio: "Designing calm, humane experiences for complex problems. Coffee, creativity and intentional software.",
    avatar: "https://i.pravatar.cc/200?img=47",
    cover: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200",
    followers: 1280,
    following: 340
  },
  {
    id: "u2",
    name: "Hamza Ali",
    username: "hamza.codes",
    role: "Frontend Architect",
    location: "Islamabad, Pakistan",
    website: "https://hamza.dev",
    interests: ["Technology", "React", "Open Source"],
    bio: "React & Firebase builder | Writing clean code without the hype.",
    avatar: "https://i.pravatar.cc/200?img=12",
    cover: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200",
    followers: 860,
    following: 410
  },
  {
    id: "u3",
    name: "Sara Ahmed",
    username: "sara.reads",
    role: "Writer & Researcher",
    location: "Karachi, Pakistan",
    website: "https://sarareads.substack.com",
    interests: ["Education", "Mindfulness", "Writing"],
    bio: "Ideas, books, digital wellbeing and thoughtful conversations.",
    avatar: "https://i.pravatar.cc/200?img=44",
    cover: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200",
    followers: 2100,
    following: 520
  },
  {
    id: "u4",
    name: "Usman Raza",
    username: "usman.builds",
    role: "Software Engineer",
    location: "Sahiwal, Pakistan",
    website: "https://usmanbuilds.io",
    interests: ["Technology", "Startups", "Career"],
    bio: "Learning in public. Sharing debugging lessons and real engineering stories.",
    avatar: "https://i.pravatar.cc/200?img=13",
    cover: "",
    followers: 540,
    following: 290
  },
  {
    id: "u5",
    name: "Zoya Tariq",
    username: "zoya.mindful",
    role: "Digital Wellbeing Coach",
    location: "Rawalpindi, Pakistan",
    website: "",
    interests: ["Mindfulness", "Lifestyle", "Education"],
    bio: "Helping students beat phone addiction and reclaim deep focus.",
    avatar: "https://i.pravatar.cc/200?img=32",
    cover: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200",
    followers: 930,
    following: 180
  },
  {
    id: "u6",
    name: "Bilal Siddiqui",
    username: "bilal.ventures",
    role: "Indie Founder",
    location: "Karachi, Pakistan",
    website: "",
    interests: ["Startups", "Career", "Technology"],
    bio: "Bootstrapping student tools & micro-SaaS products.",
    avatar: "https://i.pravatar.cc/200?img=56",
    cover: "",
    followers: 670,
    following: 215
  }
];

export const initialPosts = [
  {
    id: "p1",
    userId: "u1",
    author: "Ayesha Khan",
    username: "ayesha.designs",
    avatar: "https://i.pravatar.cc/200?img=47",
    time: "18 min ago",
    category: "Design",
    intent: "Deep Dive",
    tags: ["#design", "#ux", "#calmtech"],
    visibility: "Public",
    content: "A small reminder for anyone working on a creative project: start with the problem, not the pixels. The best interfaces respect your attention instead of hijacking it. #design #ux #calmtech",
    image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1000",
    likes: 42,
    comments: 2,
    liked: false,
    commentsList: [
      { id: "cm1", userId: "u2", author: "Hamza Ali", username: "hamza.codes", avatar: "https://i.pravatar.cc/200?img=12", text: "100% agree — attention-respecting UI is the future.", time: "10 min ago" },
      { id: "cm2", userId: "u5", author: "Zoya Tariq", username: "zoya.mindful", avatar: "https://i.pravatar.cc/200?img=32", text: "So refreshing compared to noisy feeds.", time: "4 min ago" }
    ]
  },
  {
    id: "p2",
    userId: "u2",
    author: "Hamza Ali",
    username: "hamza.codes",
    avatar: "https://i.pravatar.cc/200?img=12",
    time: "1 hour ago",
    category: "Technology",
    intent: "Quick Tip",
    tags: ["#react", "#firebase", "#webdev"],
    visibility: "Public",
    content: "Just finished refactoring our React + Firebase state layer. Keeping pure feed-filtering logic in a separate utility makes testing and debugging 10x easier. What coding habit saved you the most hours? #react #firebase #webdev",
    image: "",
    likes: 27,
    comments: 1,
    liked: true,
    commentsList: [
      { id: "cm3", userId: "u4", author: "Usman Raza", username: "usman.builds", avatar: "https://i.pravatar.cc/200?img=13", text: "Separating pure logic from UI components is a game changer.", time: "40 min ago" }
    ]
  },
  {
    id: "p3",
    userId: "u5",
    author: "Zoya Tariq",
    username: "zoya.mindful",
    avatar: "https://i.pravatar.cc/200?img=32",
    time: "2 hours ago",
    category: "Mindfulness",
    intent: "Deep Dive",
    tags: ["#digitalwellbeing", "#focus", "#mindfulness"],
    visibility: "Public",
    content: "Why do most social apps keep you scrolling at 2 AM? Variable reward loops and zero stopping cues. When a platform lets you reject topics permanently and gives you a clear 'You are caught up' finish line, phone addiction drops fast. #digitalwellbeing #focus #mindfulness",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1000",
    likes: 118,
    comments: 1,
    liked: false,
    commentsList: [
      { id: "cm4", userId: "u3", author: "Sara Ahmed", username: "sara.reads", avatar: "https://i.pravatar.cc/200?img=44", text: "That's why Honysta's session timer + permanent topic mute feels so peaceful.", time: "1 hour ago" }
    ]
  },
  {
    id: "p4",
    userId: "u3",
    author: "Sara Ahmed",
    username: "sara.reads",
    avatar: "https://i.pravatar.cc/200?img=44",
    time: "3 hours ago",
    category: "Education",
    intent: "Discussion",
    tags: ["#learning", "#communities", "#students"],
    visibility: "Public",
    content: "Good communities don't just dump information. They make students feel safe asking real questions and learning step by step without feeling rushed. #learning #communities #students",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=1000",
    likes: 93,
    comments: 0,
    liked: false,
    commentsList: []
  },
  {
    id: "p5",
    userId: "u4",
    author: "Usman Raza",
    username: "usman.builds",
    avatar: "https://i.pravatar.cc/200?img=13",
    time: "5 hours ago",
    category: "Career",
    intent: "Quick Tip",
    tags: ["#debugging", "#computerscience", "#career"],
    visibility: "Public",
    content: "Today I learned that debugging is not about guessing. Collect evidence, isolate one assumption at a time, and read the data flow carefully. #debugging #computerscience #career",
    image: "",
    likes: 34,
    comments: 0,
    liked: false,
    commentsList: []
  },
  {
    id: "p6",
    userId: "u6",
    author: "Bilal Siddiqui",
    username: "bilal.ventures",
    avatar: "https://i.pravatar.cc/200?img=56",
    time: "Yesterday",
    category: "Startups",
    intent: "Discussion",
    tags: ["#startups", "#indiehacker", "#product"],
    visibility: "Public",
    content: "If you want to beat giant social platforms, don't copy their dopamine traps. Give users real control over their feed, zero rage-bait, and respect for their time. #startups #indiehacker #product",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1000",
    likes: 64,
    comments: 0,
    liked: false,
    commentsList: []
  },
  {
    id: "p7",
    userId: "u1",
    author: "Ayesha Khan",
    username: "ayesha.designs",
    avatar: "https://i.pravatar.cc/200?img=47",
    time: "Yesterday",
    category: "Creative",
    intent: "Visual",
    tags: ["#photography", "#creative", "#minimal"],
    visibility: "Public",
    content: "Weekend sketch & workspace reset. Keeping my desk clean always translates into cleaner architecture diagrams on Monday. #photography #creative #minimal",
    image: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=1000",
    likes: 51,
    comments: 0,
    liked: false,
    commentsList: []
  },
  {
    id: "p8",
    userId: "u5",
    author: "Zoya Tariq",
    username: "zoya.mindful",
    avatar: "https://i.pravatar.cc/200?img=32",
    time: "2 days ago",
    category: "Lifestyle",
    intent: "Quick Tip",
    tags: ["#habits", "#lifestyle", "#sleep"],
    visibility: "Public",
    content: "Try a 15-minute social budget after evening tea, then put the phone in another room before 10 PM. Your morning focus will feel superhuman. #habits #lifestyle #sleep",
    image: "",
    likes: 76,
    comments: 0,
    liked: false,
    commentsList: []
  }
];

export const initialCommunities = [
  {
    id: "c1",
    name: "Developers Hub",
    category: "Technology",
    members: 12400,
    description: "A place for developers to learn, share projects and help each other without noise.",
    image: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=800"
  },
  {
    id: "c2",
    name: "Design Circle",
    category: "Design",
    members: 8300,
    description: "Discuss calm UX, product design, accessibility and creative workflows.",
    image: "https://images.unsplash.com/photo-1558655146-d09347e92766?w=800"
  },
  {
    id: "c3",
    name: "Student Network",
    category: "Education",
    members: 5900,
    description: "Study groups, semester project help, opportunities and student life.",
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800"
  },
  {
    id: "c4",
    name: "Intentional Living",
    category: "Mindfulness",
    members: 4120,
    description: "Beat phone addiction, share deep-work routines, and build healthier digital habits.",
    image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800"
  }
];

export const initialNotifications = [
  { id: "n1", title: "Ayesha Khan liked your post", detail: "Your recent update received a new like.", time: "5 min ago", unread: true, avatar: "https://i.pravatar.cc/200?img=47" },
  { id: "n2", title: "Hamza Ali started following you", detail: "You have a new connection on Honysta.", time: "1 hour ago", unread: true, avatar: "https://i.pravatar.cc/200?img=12" },
  { id: "n3", title: "Sara Ahmed commented on a post", detail: "“This is a really useful perspective!”", time: "Yesterday", unread: false, avatar: "https://i.pravatar.cc/200?img=44" }
];

export const initialMessages = [
  {
    id: "m1",
    userId: "u1",
    name: "Ayesha Khan",
    avatar: "https://i.pravatar.cc/200?img=47",
    preview: "I have shared the updated Honysta UI kit.",
    time: "10:42 AM",
    unread: 2,
    messages: [
      { from: "them", text: "Hey! How is the Honysta project going?", time: "10:30 AM" },
      { from: "me", text: "Going great! Just added custom feed controls and profile photo upload.", time: "10:35 AM" },
      { from: "them", text: "I have shared the updated Honysta UI kit.", time: "10:42 AM" }
    ]
  },
  {
    id: "m2",
    userId: "u2",
    name: "Hamza Ali",
    avatar: "https://i.pravatar.cc/200?img=12",
    preview: "Let's review the feed engine tomorrow.",
    time: "Yesterday",
    unread: 0,
    messages: [{ from: "them", text: "Let's review the feed engine tomorrow.", time: "Yesterday" }]
  },
  {
    id: "m3",
    userId: "u3",
    name: "Sara Ahmed",
    avatar: "https://i.pravatar.cc/200?img=44",
    preview: "Thanks for the mindful reading tips!",
    time: "Mon",
    unread: 0,
    messages: [{ from: "them", text: "Thanks for the mindful reading tips!", time: "Mon" }]
  }
];
