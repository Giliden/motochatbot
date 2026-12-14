import express from "express";
import cors from "cors";
import { responses, fallbacks } from "./responses.js";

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
      "We have been over this, traveler. Ask me something new.",
      "Again? Perhaps the lesson has not settled yet.",
    ]
  );
};

const getReply = (text, session) => {
  const lower = text.toLowerCase();

  for (let i = 0; i < responses.length; i++) {
    for (const phrase of responses[i].phrases) {
      // \b makes it match whole words, so "hi" doesn't match "this"
      if (new RegExp(`\\b${phrase}\\b`).test(lower)) {
        const count = session.counts[i] || 0;
        session.counts[i] = count + 1;
        return chooseReply(responses[i], count);
      }
    }
  }

  return pick(fallbacks);
};

// ---------- Route ----------
app.post("/api/message", (req, res) => {
  const { text, sessionId } = req.body;
  console.log(text);

  const session = getSession(sessionId || "default");
  res.json({ message: getReply(text, session) });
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
