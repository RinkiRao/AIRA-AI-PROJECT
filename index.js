const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Aapki Gemini API Key yahan config hogi
const genAI = new GoogleGenerativeAI("AIzaSyDBpp1xVaayavH0AGNazAx42k74e77Wd4o");

app.post('/chat', async (req, res) => {
    const { prompt } = req.body;
    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        const result = await model.generateContent(`Tumhara naam Aira hai. Tum ek caring aur smart AI assistant ho. Iska short aur natural jawab do: ${prompt}`);
        const response = await result.response;
        res.json({ text: response.text() });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Aira is busy right now." });
    }
});

app.listen(5000, () => console.log("Backend server running on port 5000"));