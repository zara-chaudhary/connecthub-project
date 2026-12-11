import { useState } from "react";
import { Compass } from "lucide-react";
import { useApp } from "../context/AppContext";
import { INTENTION_OPTIONS, getIntentionOption } from "../utils/intention";
import { Card } from "./UI";

export function IntentionBanner() {
  const { todaysIntention, clearDailyIntention } = useApp();
  if (!todaysIntention) return null;
  const meta = getIntentionOption(todaysIntention.purpose);
  if (!meta) return null;

  return (
    <Card className="intention-banner">
      <Compass size={18} />
      <div className="grow">
        <b>Today: {meta.label}</b>
        <span>{todaysIntention.note || meta.hint}</span>
      </div>
      <button type="button" className="muted-link" onClick={clearDailyIntention}>
        Change
      </button>
    </Card>
  );
}

export function IntentionGate() {
  const { setDailyIntention, updateWellbeing, wellbeing, showToast } = useApp();
  const [purpose, setPurpose] = useState("checkin");
  const [note, setNote] = useState("");

  const confirm = (e) => {
    e.preventDefault();
    setDailyIntention(purpose, note);
  };

  const skipToday = () => {
    updateWellbeing({
      intention: { ...wellbeing.intention, skipPrompt: true }
    });
    showToast("Intention prompt hidden. Turn it back on in Feed settings.");
  };

  return (
    <Card className="mindful-gate intention-gate">
      <div className="mindful-gate-icon">
        <Compass size={26} />
      </div>
      <h3>Why are you opening Honysta?</h3>
      <p>
        Naming a purpose first makes it easier to leave when you are done — the same idea as the
        session timer, but for the start of a visit.
      </p>

      <form onSubmit={confirm} className="intention-form">
        <div className="intention-options">
          {INTENTION_OPTIONS.map((opt) => (
            <button
              type="button"
              key={opt.id}
              className={`intention-option ${purpose === opt.id ? "active" : ""}`}
              onClick={() => setPurpose(opt.id)}
            >
              <b>{opt.label}</b>
              <span>{opt.detail}</span>
            </button>
          ))}
        </div>

        <label className="field">
          <span>Optional note (only you see this)</span>
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g. reply to Sara, then close the app"
            maxLength={80}
          />
        </label>

        <div className="mindful-gate-actions">
          <button type="submit" className="primary-button">
            Start with this intention
          </button>
          <button type="button" className="secondary-button" onClick={skipToday}>
            Don&apos;t ask again
          </button>
        </div>
      </form>
    </Card>
  );
}
