import express from "express";
import cors from "cors";
import fs from "fs";

const app = express();
app.use(cors());
app.use(express.json());
app.post("/api/message", (req, res) => {
const { text } = req.body;
console.log(text);
})
