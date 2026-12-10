import { useState, useRef,useEffect } from "react";

function App() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([]);
  const[isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

useEffect(() => {
  bottomRef.current?.scrollIntoView({ behavior: "smooth" });
}, [messages, isTyping]);

  const sendMessage = async () => {
    if (!input.trim()) return;


    //adds the users message to chat, using the rest operator to copy existing messages
    setMessages((prev) => [...prev, {sender:"user", text:input}]);
    //this clears the input box after sending
    setInput("");

    //send to backend through the API route /api/message which has an endpoint set up
    const response = await fetch(`http://localhost:3001/api/message`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ text: input }),
    });

    //Get the response data, await means it is an asynchornous operation
    const data = await response.json();
    
    // gives the bot the delay before sending a response
    setIsTyping(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setIsTyping(false);

    setMessages((prev) => [...prev, { sender: "bot", text: data.message }]);
    
    
    };
    
const handleKeyDown = (e) => {
    if (e.key ===  "Enter") {
        sendMessage();
    }
};

  return (
    // Anees - added a "scroll" wrapper around the chatbox: two wooden rods with the paper (chatbox) between them.
    // Anees - the unrolling animation lives in index.css (.scroll, .scroll-rod, .chatbox).
    <div className="scroll">
      {/* Anees - top wooden rod (decoration only, so screen readers skip it) */}
      <div className="scroll-rod scroll-rod-top" aria-hidden="true" />
    <div className="chatbox">
      <h1>Miyamoto Musashi chatbot</h1>
      <div className="message-container">
    {messages.map((m, i) => (
    <div key={i}>
        <strong>{m.sender === "user" ? "You" : "Bot"}:</strong> {m.text}
    </div>
    ))}

    {isTyping && (
  <div>
    <em>Bot is typing...</em>
  </div>
    )}

    <div ref={bottomRef} />    
</div>

      <div className="input-container">
        <input
          type="text"
          placeholder="Type a message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          className="input-box"
        />
        <button onClick={sendMessage}>Send
        </button>
      </div>
    </div>
      {/* Anees - bottom wooden rod, it rolls down as the scroll opens */}
      <div className="scroll-rod scroll-rod-bottom" aria-hidden="true" />
    {/* Anees - end of the scroll wrapper */}
    </div>
  );
};

export default App;