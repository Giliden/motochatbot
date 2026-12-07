const sendMessage = async () => {
    if (!input.trim()) return;

    //send to backend through the API route /api/message which has an endpoint set up
    const response = await fetch ("http://localhost:5174/api/message", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body:JSON.stringify({text: input}),    
    });


    //clears input box
    setInput("");
};