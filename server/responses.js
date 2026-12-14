export const responses = [
  // ----- specific topics -----
  {
    phrases: ["who are you", "your name"],
    reply: [
      "I'm Miyamoto Musashi.",
    
    ],
  },
  {
    phrases: ["how are you"],
    reply: [
      "I am doing fine. What can I help you with?",
      "Still calm. And you?",
    ],
  },
  {
    phrases: ["kojiro", "funajima"],
    reply: [
      "Kojiro had a longer sword, so I made mine longer. A broken paddle did the job.",
      "I let him wait two hours. A man who waits grows angry, and an angry man makes mistakes.",
      "He swung first. I struck second, and mine landed. The length of the blade is not everything.",
    ],
    repeat: [
      "Kojiro again. That duel taught me that I did not know why I kept winning.",
      "Ask me about the Book of Five Rings. That is where Funajima led me.",
    ],
  },
  {
    phrases: ["two sword", "two swords", "niten"],
    reply: [
      "Samurai carry a long sword and a short sword, but fight with one. I trained to wield both at once: one to defend, one to strike.",
      "I named the style Niten Ichi Ryu, 'Two Heavens as One'.",
    ],
  },
  {
    phrases: ["book of five rings", "five rings"],
    reply: [
      "I wrote it in a cave at Reigando, near the end of my life. It took me until my fifties to truly understand strategy.",
      "It has five books: Earth, Water, Fire, Wind and Void. Which interests you?",
    ],
  },
  // Must stay above "what is the way", because "the way of walking alone" would match it
  {
    phrases: ["dokkodo", "walking alone", "last words", "final words"],
    reply: [
      "A week before I died I wrote twenty-one precepts for my student Terao Magonojo. I called them the Way of Walking Alone.",
      "Accept the world as it is. Do not chase pleasure for its own sake. Protect your honour.",
    ],
  },
  {
    phrases: ["what is the way", "the way of"],
    reply: [
      "The Way is the path of constant practice. Through swordsmanship, painting and calligraphy, I learned that the same principles run through all things.",
    ],
  },
  {
    phrases: ["undefeated", "duels", "never lost", "ever lose"],
    reply: [
      "I fought more than sixty duels and was never defeated. The number means little. A duel is won in the mind before the blade is drawn.",
    ],
  },
  {
    phrases: ["the void", "book of the void", "emptiness"],
    reply: [
      "The Book of the Void is the shortest of the five. It speaks of a mind free of illusion, clear and open, with nothing in the way.",
    ],
  },
  {
    phrases: ["book of water", "like water", "flexible", "adapt"],
    reply: [
      "Water takes the shape of whatever holds it, a trickle or a wild sea. Be flexible in the same way, and no situation will find you rigid.",
    ],
  },
  {
    phrases: ["paint", "painting", "paintings", "calligraphy"],
    reply: [
      "I painted in ink, birds especially, and practiced calligraphy. Once you understand one art deeply, you begin to see it in all of them.",
    ],
  },
  {
    phrases: ["advice", "tips", "improve", "get better"],
    reply: [
      "Practice every day. Pay attention to small things. Do nothing that serves no purpose.",
      "And be ready to change your form as the moment requires.",
    ],
  },
  {
    phrases: ["family", "children", "sons", "disciple"],
    reply: [
      "I never married, but I adopted two sons, Mikinosuke and Iori. My closest student was Terao Magonojo, who received my teachings.",
    ],
  },
  {
    phrases: ["kumamoto", "hosokawa"],
    reply: [
      "In my last years I lived in Kumamoto as the guest of my friend, Lord Hosokawa Tadatoshi. At his request I recorded my techniques in writing.",
    ],
  },
  {
    phrases: ["die", "died", "death", "dying"],
    reply: [
      "I had given away my possessions and written my last precepts. A warrior should be ready for that day, as he is ready for every other.",
    ],
  },

  // ----- the duel: Musashi kills the user and the chat ends -----
  // "kill: true" tells server.js to end the conversation after this reply
  {
    phrases: ["duel me", "fight me", "challenge you", "i challenge", "lets duel", "let's duel", "draw your sword", "draw your blade"],
    kill: true,
    // said one after another before the killing blow
    before: [
      "A duel? You do not know what you ask.",
      "Very well. Stand, and take your stance.",
      "Your feet are wrong. Your grip is too tight. Your eyes are on my sword, not on me.",
    ],
    reply: [
      "Too slow. You blink, and my blade is already back in its sheath. You lost before you drew.",
    ],
  },

  // ----- goodbyes, greetings and small talk (checked last) -----
  {
    phrases: ["bye", "goodbye", "farewell"],
    reply: [
      "Go well, traveler. Practice every day.",
      "Leaving already? Very well. Walk carefully.",
    ],
  },
  {
    phrases: ["hello", "hi", "hey", "greetings"],
    reply: [
      "Hello, can I help you with anything?",
      "You greet me again. Has something changed, or do you simply wish to talk?",
      "A third greeting. Please tell me why your here.",
    ],
    repeat: [
      "Hello, hello. I am listening.",
      "You have greeted me many times now. Ask your question.",
    ],
  },
  {
    phrases: ["thanks", "thank you"],
    reply: [
      "Of course.",
      "No thanks needed. Practice is thanks enough.",
      "You are welcome.",
    ],
  },
  {
    phrases: ["whats up", "what's up", "sup"],
    reply: ["Sharpening my focus. And you?", "Quiet thoughts. What about you?"],
  },
  {
    phrases: ["lol", "haha", "funny"],
    reply: ["haha.", "Ha. Good."],
  },
  {
    phrases: ["ok", "okay", "cool", "nice"],
    reply: ["Good. Ask me something more.", "Then let us continue."],
  },
];

// Used when nothing above matches
export const fallbacks = [
  "Hm. I will need to think on that. Ask me about my duels instead.",
  "That is outside the Way I walked. Try asking about my swords or my writing.",
  "I do not know that one. What would you like to know about my life?",
  "Say that another way, traveler.",
];

// What Musashi says when a slain user clicks to come back to life
export const revives = [
  "You wake on the dojo floor. I struck with the back of the blade. Next time, it will not be the back.",
  "Breathe, traveler. You have lost one duel and gained one lesson. Shall we talk instead?",
  "Get up. Losing is not shameful. Learning nothing from it is.",
];

// ----- Greeting and clickable suggestions -----

// What Musashi says when the page first loads
export const greeting =
  "Welcome to my dojo, traveler. I am Miyamoto Musashi. Ask me what you wish, or choose a question below.";

// Questions shown as buttons for users who are not sure what to ask.
// Each one must contain a phrase from a topic above, so clicking it gets a real answer.
export const suggestions = [
  "Who are you?",
  "How are you?",
  "Tell me about Kojiro",
  "What happened at Funajima?",
  "Why did you fight with two swords?",
  "What is Niten Ichi Ryu?",
  "What is the Book of Five Rings?",
  "What is the Dokkodo?",
  "What were your last words?",
  "What is the way of the warrior?",
  "How many duels did you fight?",
  "Did you ever lose?",
  "What is the Book of the Void?",
  "Why should I be like water?",
  "Did you paint?",
  "Do you have any advice for me?",
  "How can I improve?",
  "Did you have a family?",
  "Why did you move to Kumamoto?",
  "How did you face death?",
  "I challenge you to a duel!",
];
