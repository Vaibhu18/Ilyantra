
const EXAMPLES = [
  "A habit tracker with streaks",
  "A landing page for a coffee shop",
  "A budget dashboard with charts",
];
const examples = EXAMPLES.map((e) => `- ${e}`).join("\n");

const GREETING = /^(?:hi+|hello+|hey+|heya|hiya|yo+|sup|hola|howdy|namaste|namaskar|gm|good\s*(?:morning|afternoon|evening|night)|greetings)(?:[\s,!.-]+(?:there|team|everyone|all|bro|buddy|friend|ilyantra))?[\s!.?]*$/i;
const THANKS = /^(?:thanks?(?:\s*(?:a\s*lot|so\s*much))?|thank\s*you(?:\s*(?:so\s*much|very\s*much))?|thx|ty|cheers|ok(?:ay)?|k|cool|nice|great|awesome|good|yes|yep|yeah|no|nope|bye|goodbye|see\s*you)[\s!.?]*$/i;
const ABOUT = /^(?:who\s+are\s+you|what\s+are\s+you|what\s+(?:can|do)\s+you\s+do|what\s+is\s+(?:this|ilyantra)|how\s+(?:are|r)\s+(?:you|u)|are\s+you\s+there|help(?:\s+me)?|test(?:ing)?|\?+)[\s!.?]*$/i;

const REPLIES = {
  greeting: `Hi! 👋 I'm **Ilyantra**. Tell me what you'd like to build and I'll write it live. For example:\n\n${examples}`,
  thanks: "You're welcome! 😊 Describe the next app or change you'd like and I'll get to work.",
  about: `I'm **Ilyantra**, an AI app builder. Describe an app in plain English and I'll write it, run it in your browser, and let you export or share it. Try:\n\n${examples}`,
  unclear: `I didn't catch that. Describe the app you want to build, for example:\n\n${examples}`,
};

export function smallTalkReply(prompt) {
  const text = String(prompt ?? "").normalize("NFKC").replace(/\s+/g, " ").trim();
  if (text.length > 60) return null;
  if (!/\p{L}/u.test(text)) return REPLIES.unclear;
  if (GREETING.test(text)) return REPLIES.greeting;
  if (THANKS.test(text)) return REPLIES.thanks;
  if (ABOUT.test(text)) return REPLIES.about;
  return null;
}
