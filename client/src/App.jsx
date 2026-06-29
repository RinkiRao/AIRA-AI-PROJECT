import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenerativeAI } from "@google/generative-ai";

// ✅ Aapki di hui Nayi API Key
const API_KEY = "AIzaSyDBpp1xVaayavH0AGNazAx42k74e77Wd4o";
const genAI = new GoogleGenerativeAI(API_KEY);

function App() {
  const [isListening, setIsListening] = useState(false);
  const [aiResponse, setAiResponse] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  // --- Voice Engine ---
  const speak = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const hindiVoice = voices.find(v => v.lang === 'hi-IN' || v.name.includes('Hindi'));
    if (hindiVoice) utterance.voice = hindiVoice;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  // Test Function: Bina AI ke awaaz check karne ke liye
  const testVoice = () => {
    const msg = "Ram Ram bhai! Agar aapko ye awaaz sunai de rahi hai, toh speaker sahi hai.";
    setAiResponse(msg);
    speak(msg);
  };

  const handleChat = async (input) => {
    if (!input.trim()) return;
    setIsProcessing(true);
    setAiResponse("Aira soch raha hai...");
    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(input);
      const reply = result.response.text();
      setAiResponse(reply);
      speak(reply);
    } catch (e) {
      console.error(e);
      setAiResponse("Error: Key check karein ya internet!");
    } finally {
      setIsProcessing(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Browser support nahi karta!");
    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN';
    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (e) => handleChat(e.results[0][0].transcript);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  return (
    <div style={styles.container}>
      <div style={styles.visualizer}>
        <motion.div 
          animate={{ 
            scale: (isProcessing || isListening) ? [1, 1.4, 1] : 1,
            boxShadow: isProcessing ? "0 0 60px #ff00ff" : "0 0 40px #00d2ff"
          }}
          transition={{ repeat: Infinity, duration: 1 }}
          style={styles.ring} 
        />
        <div style={styles.core}>{isProcessing ? "💭" : "✨"}</div>
      </div>

      <div style={styles.responseArea}>
        <p style={{color: '#00d2ff', fontSize: '1.2rem', fontWeight: '500'}}>
          {aiResponse || "Niche wala button dabayein!"}
        </p>
      </div>

      <div style={{display: 'flex', gap: '15px'}}>
        <button onClick={startListening} style={isListening ? styles.btnActive : styles.btn}>
          {isListening ? "Sun raha hoon..." : "Aira se baat karein"}
        </button>
        
        {/* Test Button: System check karne ke liye */}
        <button onClick={testVoice} style={styles.testBtn}>📢 Check Voice</button>
      </div>
    </div>
  );
}

const styles = {
  container: { height: '100vh', backgroundColor: '#000', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#fff', padding: '20px' },
  visualizer: { position: 'relative', marginBottom: '40px' },
  ring: { width: '160px', height: '160px', borderRadius: '50%', border: '5px solid #00d2ff' },
  core: { position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '40px' },
  responseArea: { minHeight: '100px', textAlign: 'center', maxWidth: '85%', marginBottom: '20px' },
  btn: { padding: '15px 30px', borderRadius: '30px', border: 'none', background: '#00d2ff', fontWeight: 'bold', cursor: 'pointer', fontSize: '16px' },
  btnActive: { padding: '15px 30px', borderRadius: '30px', border: 'none', background: '#ff4444', color: 'white' },
  testBtn: { padding: '15px 20px', borderRadius: '30px', border: '1px solid #333', background: 'transparent', color: '#666', cursor: 'pointer' }
};

export default App;