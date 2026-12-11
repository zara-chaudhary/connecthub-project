/** Calendar date in the user's timezone, e.g. "2026-11-25". */
export function localDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export const INTENTION_OPTIONS = [
  {
    id: "checkin",
    label: "Quick check-in",
    detail: "See a few people, then leave.",
    hint: "Keep this visit short."
  },
  {
    id: "learn",
    label: "Learn something",
    detail: "Read posts that teach, not just entertain.",
    hint: "Stay with Deep Learning topics."
  },
  {
    id: "connect",
    label: "Connect with people",
    detail: "Message, follow, or reply with care.",
    hint: "One real conversation beats a long scroll."
  },
  {
    id: "create",
    label: "Share something",
    detail: "Write a post, then step away.",
    hint: "Create first, then you are done."
  },
  {
    id: "calm",
    label: "Calm browse",
    detail: "Low-stimulation reading only.",
    hint: "Calm Mode is a good match."
  }
];

export function getIntentionOption(id) {
  return INTENTION_OPTIONS.find((item) => item.id === id) || null;
}

export const defaultIntention = {
  date: "",
  purpose: "",
  note: "",
  skipPrompt: false
};
