import { useState, useRef, useEffect } from "react";
import musashiPortrait from "./assets/musashi-cutout.webp";
import BloodSplatter from "./BloodSplatter.jsx";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [scrollPhase, setScrollPhase] = useState("unrolling"); // "unrolling" | "rolling-up"
  const [scrollKey, setScrollKey] = useState(0); // forces CSS animation to replay cleanly
  const [isResetting, setIsResetting] = useState(false);

  const sessionId = useRef(crypto.randomUUID());
  const bottomRef = useRef(null);
  const [suggestions, setSuggestions] = useState([]);
  const hasGreeted = useRef(false);
  // becomes true when Musashi kills the user in a duel, which locks the input box
  const [isDead, setIsDead] = useState(false);
  // true while Musashi is talking before the kill, so the user cannot type
  const [isDueling, setIsDueling] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping, suggestions]);

  // Helper to fetch initial greeting and suggestions
  const fetchInitialGreeting = async (id) => {
    try {
      const response = await fetch(`http://localhost:3001/api/start?sessionId=${id}`);
      const data = await response.json();
      setMessages([{ sender: "bot", text: data.message }]);
      setSuggestions(data.suggestions || []);
    } catch {
      // server not running: leave chat empty so user can still type
      setMessages([]);
      setSuggestions([]);
    }
  };

  // On first load, get Musashi's greeting and the first suggestions from the server
  useEffect(() => {
    if (hasGreeted.current) return;
    hasGreeted.current = true;
    fetchInitialGreeting(sessionId.current);
  }, []);

  // Rolls the scroll up, clears all messages/state, and unrolls a fresh scroll
  const handleRestartChat = async () => {
    if (isResetting) return;
    setIsResetting(true);

    // 1. Roll the scroll up (takes 1.1s in CSS)
    setScrollPhase("rolling-up");

    // Tell backend to wipe old session memory
    const oldSessionId = sessionId.current;
    fetch("http://localhost:3001/api/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: oldSessionId }),
    }).catch(() => {});

    await new Promise((resolve) => setTimeout(resolve, 1150));

    // 2. Clear messages, input, typing state, and generate a brand new sessionId
    setMessages([]);
    setSuggestions([]);
    setInput("");
    setIsTyping(false);
    setIsDead(false);
    setIsDueling(false);
    sessionId.current = crypto.randomUUID();

    // 3. Unroll the fresh scroll back down
    setScrollPhase("unrolling");
    setScrollKey((prev) => prev + 1);

    // Fetch fresh greeting as the scroll opens
    await fetchInitialGreeting(sessionId.current);
    setIsResetting(false);
  };

  const sendMessage = async (clickedText) => {
    const text = typeof clickedText === "string" ? clickedText : input;
    if (!text.trim() || isResetting || isDead || isDueling) return;

    setMessages((prev) => [...prev, { sender: "user", text }]);
    setInput("");
    setSuggestions([]);

    const response = await fetch(`http://localhost:3001/api/message`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, sessionId: sessionId.current }),
    });

    const data = await response.json();

    // a duel: Musashi says his lines one by one before the killing blow
    if (data.dead && data.before) {
      setIsDueling(true);
      for (const line of data.before) {
        setIsTyping(true);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setIsTyping(false);
        setMessages((prev) => [...prev, { sender: "bot", text: line }]);
        await new Promise((resolve) => setTimeout(resolve, 600)); // a short pause to read it
      }
    }

    setIsTyping(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsTyping(false);

    setMessages((prev) => [...prev, { sender: "bot", text: data.message }]);
    setSuggestions(data.suggestions || []);

    // the server says the user lost the duel: lock the chat and show the death screen
    if (data.dead) setIsDead(true);
    setIsDueling(false);
  };

  // clicking the death screen brings the user back to life
  const revive = async () => {
    try {
      const response = await fetch(`http://localhost:3001/api/revive`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sessionId.current }),
      });
      const data = await response.json();

      setIsDead(false);
      // the chat starts over: old messages are cleared, Musashi's revive line is the first message
      setMessages([{ sender: "bot", text: data.message }]);
      setSuggestions(data.suggestions || []);
    } catch {
      // server could not be reached: start a fresh scroll instead so the user is never stuck
      setIsDead(false);
      handleRestartChat();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  return (
    <>
      <div
        key={scrollKey}
        className={`scroll ${scrollPhase === "rolling-up" ? "scroll-closing" : "scroll-opening"}`}
      >
        <div className="scroll-rod scroll-rod-top" aria-hidden="true" />

        <div className="chatbox">
          {/* Top-right Edo-period calligraphy paintbrush (fude) restart button */}
          <button
            type="button"
            className="edo-brush-button"
            onClick={handleRestartChat}
            disabled={isResetting}
            aria-label="Restart conversation and roll scroll"
            title="Clear scroll & start anew"
          >
            <svg
              className="edo-brush-icon"
              viewBox="0 0 64 64"
              width="34"
              height="34"
              aria-hidden="true"
            >
              {/* Hanging cord loop at top of bamboo handle */}
              <path
                d="M49 7 C53 3, 59 7, 56 12"
                fill="none"
                stroke="#3b210c"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Aged bamboo shaft (chiku) */}
              <polygon
                points="46,11 52,17 27,42 21,36"
                fill="#b88a44"
                stroke="#3b210c"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              {/* Bamboo node rings */}
              <line x1="39" y1="18" x2="45" y2="24" stroke="#5a3415" strokeWidth="2" />
              <line x1="31" y1="26" x2="37" y2="32" stroke="#5a3415" strokeWidth="2" />
              {/* Dark horn/bone ferrule (kuchigane) */}
              <polygon
                points="21,36 27,42 23,46 17,40"
                fill="#2b180a"
                stroke="#1a0d04"
                strokeWidth="1.5"
              />
              {/* Tapered horsehair bristles (hosaki) */}
              <path
                d="M17 40 L23 46 C19 52, 12 56, 7 58 C9 52, 12 45, 17 40 Z"
                fill="#f2ead7"
                stroke="#3b210c"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {/* Sumi black ink dipped on the tip of the bristles */}
              <path
                d="M12 48 C14 50, 15 51, 16 52 C13 55, 9 57, 7 58 C8 55, 10 51, 12 48 Z"
                fill="#181615"
              />
            </svg>
            <span className="edo-brush-label">New Scroll</span>
          </button>

          <h1>Ronin's Path</h1>

          <div className="message-container" aria-live="polite">
            {messages.map((m, i) => (
              <div
                key={i}
                className={m.sender === "user" ? "message message-user" : "message message-musashi"}
              >
                <strong>{m.sender === "user" ? "You" : "Musashi"}:</strong> {m.text}
              </div>
            ))}

            {isTyping && (
              <div className="message message-musashi">
                <em>Musashi is typing...</em>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {suggestions.length > 0 && !isTyping && (
            <div className="suggestions">
              {suggestions.map((s) => (
                <button key={s} className="suggestion-button" onClick={() => sendMessage(s)}>
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="input-container">
            <input
              type="text"
              aria-label="Type a message to Miyamoto Musashi"
              placeholder={isDead ? "The dead do not speak..." : "Type a message..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isResetting || isDead || isDueling}
              className="input-box"
            />
            <button onClick={() => sendMessage()} disabled={isResetting || isDead || isDueling}>
              Send
            </button>
          </div>
        </div>

        <div className="scroll-rod scroll-rod-bottom" aria-hidden="true" />
      </div>

      {/* Musashi's self-portrait (background removed), standing beside the chat */}
      <img
        src={musashiPortrait}
        alt="Self-portrait of Miyamoto Musashi holding two swords, painted around 1640"
        className="musashi-portrait"
      />

      {/* blood across the screen when Musashi wins the duel */}
      {isDead && <BloodSplatter onRevive={revive} />}
    </>
  );
}

export default App;