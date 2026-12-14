import { useState, useRef,useEffect } from "react";
import musashiPortrait from "./assets/musashi-cutout.webp";
import BloodSplatter from "./BloodSplatter.jsx";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const[isTyping, setIsTyping] = useState(false);
  const sessionId = useRef(crypto.randomUUID());
  const bottomRef = useRef(null);
  // clickable questions for users who are not sure what to ask
  const [suggestions, setSuggestions] = useState([]);
  const hasGreeted = useRef(false);
  // becomes true when Musashi kills the user in a duel, which locks the input box
  const [isDead, setIsDead] = useState(false);
  // true while Musashi is talking before the kill, so the user cannot type
  const [isDueling, setIsDueling] = useState(false);

useEffect(() => {
  bottomRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages, isTyping, suggestions]);

// On first load, get Musashi's greeting and the first suggestions from the server
useEffect(() => {
  if (hasGreeted.current) return; // stops it running twice in development mode
  hasGreeted.current = true;

  fetch(`http://localhost:3001/api/start?sessionId=${sessionId.current}`)
    .then((response) => response.json())
    .then((data) => {
      setMessages([{ sender: "bot", text: data.message }]);
      setSuggestions(data.suggestions || []);
    })
    .catch(() => {
      // server not running: leave the chat empty so the user can still type
    });
}, []);

  // text is passed in when a suggestion is clicked, otherwise use what was typed
  const sendMessage = async (clickedText) => {
    const text = typeof clickedText === "string" ? clickedText : input;
    if (!text.trim() || isDead || isDueling) return;


    //adds the users message to chat, using the rest operator to copy existing messages
    setMessages((prev) => [...prev, {sender:"user", text}]);
    //this clears the input box after sending
    setInput("");
    // hide the old suggestions while waiting for the reply
    setSuggestions([]);

    //send to backend through the API route /api/message which has an endpoint set up
    const response = await fetch(`http://localhost:3001/api/message`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ text, sessionId: sessionId.current }),
    });

    //Get the response data, await means it is an asynchornous operation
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

    // gives the bot the delay before sending a response
    setIsTyping(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsTyping(false);

    setMessages((prev) => [...prev, { sender: "bot", text: data.message }]);
    setSuggestions(data.suggestions || []);

    // the server says the user lost the duel: lock the chat
    if (data.dead) setIsDead(true);
    setIsDueling(false);
    };

  // clicking the death screen brings the user back to life
  const revive = async () => {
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
  };
    
const handleKeyDown = (e) => {
    if (e.key ===  "Enter") {
        sendMessage();
    }
};

  return (
    <>
    <div className="scroll">
      <div className="scroll-rod scroll-rod-top" aria-hidden="true" />
    <div className="chatbox">
      <h1>Miyamoto Musashi's Dojo </h1>
      <div className="message-container">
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
          placeholder={isDead ? "The dead do not speak..." : "Type a message..."}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="input-box"
          disabled={isDead || isDueling}
        />
        <button onClick={sendMessage} disabled={isDead || isDueling}>Send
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
};

export default App;