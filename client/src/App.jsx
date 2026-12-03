import ButtonExample from "./ButtonExample.jsx";
export default function App() {
const [input, setInput] = useState("");
<div className="chatbox">
<h1>Basic Chatbot</h1>
<div className="input-container">
<input
type="text"
placeholder="Type a message..."
value={input}
onChange={(e) => setInput(e.target.value)}
className="input-box"
/>
<button onClick={sendMessage}>Send</button>
</div>
</div>

}