import type { PetType } from "../state/AuthContext";

/** Offline / fallback replies — friendly, motivational, cute (matches pet chat tone). */
export function smartPetReply(userMessage: string, petName: string, petType: PetType): string {
  const t = userMessage.toLowerCase();
  const nudge =
    petType === "cat"
      ? "Purr… "
      : petType === "bunny"
        ? "Hop hop! "
        : "";

  if (t.includes("motivat") || t.includes("lazy") || t.includes("stuck")) {
    return `${nudge}You've got this! Pick the tiniest next step — I'll cheer the whole way, I promise. 🐾`;
  }
  if (t.includes("stress") || t.includes("anxious") || t.includes("overwhelm") || t.includes("🥺")) {
    return `${nudge}Deep breath with me, okay? One small win (even water or a 5‑min timer) counts. I'm proud you're here. 💛`;
  }
  if (t.includes("how am i") || t.includes("doing ok") || t.includes("am i")) {
    return `${nudge}You're doing better than you think — showing up is huge. Want to celebrate one thing you did today?`;
  }
  if (t.includes("joke")) {
    return `${nudge}Why did the puppy make a to‑do list? So every treat felt earned! …Okay, I'm cuter than I am funny. Still love you!`;
  }
  if (t.includes("tired") || t.includes("sleep")) {
    return `${nudge}Rest is part of the quest. How about one gentle task, then cozy mode?`;
  }
  if (t.includes("thank")) {
    return `Aww, ${petName} loves you right back! Anytime you need a boost, I'm here. ✨`;
  }

  return `${nudge}Hi hi! Tell me what's on your mind — tasks, mood, or just venting. I'm ${petName}, and I'm on your team! 🐾`;
}
