import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();
app.use(cors());

app.use(express.json());

//this allows the bot to give a response to the users message

app.post("/api/message", (req, res) => {
    const { text } = req.body;
    return res.json({
        message: `Client types "${text}". This is the server's default response.`
    });
});

const PORT = 3001

//This line just shows the server on the browser for now, keep track of the number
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
