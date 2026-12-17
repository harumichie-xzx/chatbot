require('dotenv').config();
const { GoogleGenAI } = require('@google/genai');

// Masukkan API key kamu di sini
const ai = new GoogleGenAI({});

async function generateReply(message) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: message,
    });
    
    return response.text;
  } catch (error) {
    console.error('Error dari Gemini API:', error);
    return 'Maaf, terjadi kesalahan saat memproses pesan.';
  }
}

module.exports = { generateReply };
