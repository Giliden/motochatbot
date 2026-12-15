import express from "express";
import cors from "cors";
import { responses, fallbacks, greeting, suggestions, revives } from "./responses.js";

const app = express();
app.use(cors());
app.use(express.json());

// Picks a random item from a list
const pick = (options) => options[Math.floor(Math.random() * options.length)];

// ---------- Memory ----------
// Stores each conversation's history, keyed by the id the client sends
const sessions = {};

const getSession = (id) => {
  if (!sessions[id]) sessions[id] = { counts: {} };
  return sessions[id];
};

// Picks the reply based on how many times this topic has come up
const chooseReply = (item, count) => {
  const replies = Array.isArray(item.reply) ? item.reply : [item.reply];

  // First time uses reply[0], second time reply[1], and so on
  if (count < replies.length) return replies[count];

  // Used them all up: use the entry's own "repeat" lines, or a generic one
  return pick(
    item.repeat || [
      "You ask me this again. My answer has not changed.",
      "We have been over this. Please Ask me something new.",
      "Again? Perhaps the lesson has not settled yet.",
    ]
  );
};

// Finds which topic a message matches, or -1 if none do
const findTopic = (text) => {
  const lower = text.toLowerCase();

  for (let i = 0; i < responses.length; i++) {
    for (const phrase of responses[i].phrases) {
      // \b makes it match whole words, so "hi" doesn't match "this"
      if (new RegExp(`\\b${phrase}\\b`).test(lower)) return i;
    }
  }
  return -1;
};

const getReply = (text, session) => {
  const i = findTopic(text);
  if (i === -1) return pick(fallbacks);

  session.lastTopic = i;
  // Topics marked "kill" (the duel) end the conversation for good
  if (responses[i].kill) session.dead = true;
  const count = session.counts[i] || 0;
  session.counts[i] = count + 1;
  return chooseReply(responses[i], count);
};

// ---------- Suggestions ----------
// Work out once which topic each suggestion leads to
const suggestionTopics = suggestions.map((text) => ({ text, topic: findTopic(text) }));

// Warn the team if a suggestion would not match any topic
suggestionTopics
  .filter((s) => s.topic === -1)
  .forEach((s) => console.warn(`Suggestion "${s.text}" does not match any topic in responses.js`));

const shuffle = (list) => [...list].sort(() => Math.random() - 0.5);

// Picks up to 3 suggestions, preferring topics this user has not asked about yet
const chooseSuggestions = (session, howMany = 3) => {
  const usable = suggestionTopics.filter(
    (s) => s.topic !== -1 && s.topic !== session.lastTopic
  );
  const unasked = usable.filter((s) => !session.counts[s.topic]);
  const pool = unasked.length >= 2 ? unasked : usable;

  // one suggestion per topic, so the buttons never ask the same thing twice
  const chosen = [];
  const usedTopics = new Set();
  for (const s of shuffle(pool)) {
    if (usedTopics.has(s.topic)) continue;
    usedTopics.add(s.topic);
    chosen.push(s.text);
    if (chosen.length === howMany) break;
  }
  return chosen;
};

// ---------- Routes ----------
// Greeting and first suggestions, requested when the page loads
app.get("/api/start", (req, res) => {
  const session = getSession(req.query.sessionId || "default");
  res.json({ message: greeting, suggestions: chooseSuggestions(session) });
});

app.post("/api/message", (req, res) => {
  const { text, sessionId } = req.body;
  console.log(text);

  const session = getSession(sessionId || "default");

  // Already killed in a duel: the dead cannot talk
  if (session.dead) return res.json({ message: "...", suggestions: [], dead: true });

  const message = getReply(text, session);

  // This message started the duel: send the lines before the kill, the killing blow, and no suggestions
  if (session.dead) {
    const before = responses[session.lastTopic].before || [];
    return res.json({ before, message, suggestions: [], dead: true });
  }

  res.json({ message, suggestions: chooseSuggestions(session) });
});
// Brings a slain user back to life when they click the death screen.
// Their conversation starts over, so Musashi forgets what they already asked.
app.post("/api/revive", (req, res) => {
  const id = req.body.sessionId || "default";
  sessions[id] = { counts: {} };
  const session = getSession(id);
  res.json({ message: pick(revives), suggestions: chooseSuggestions(session) });
});

app.post("/api/reset", (req, res) => {
  const { sessionId } = req.body;
  if (sessionId && sessions[sessionId]) {
    delete sessions[sessionId];
  }
  res.json({ status: "reset" });
});
const PORT = 3001;
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

/* TO START SERVER:
    1. open cmd
    2. open the motochatbot folder then go to server
    3. copy the folder location then type cd (directory)
    4. type npm start in cmd
    5. open another cmd tab and go to the client folder (same step as 3)
    6. type npm run dev

All of these steps should open up the server on your browser, if you get
any errors make sure you have everything installed properly first, then
try running it again. If you keep running into any issues just message me

note: github doesen't seem to move over directories either, make sure you have npm 
installed in your cmd
*/
