const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const apiKey = process.env.GEMINI_API_KEY?.trim();
if (!apiKey) {
    console.error('Missing GEMINI_API_KEY in backend/.env');
    process.exit(1);
}

new GoogleGenerativeAI(apiKey);

async function checkModels() {
    try {
        console.log('Checking API key with length:', apiKey.length);
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
        const data = await res.json();

        if (data.models) {
            console.log('Available models:');
            data.models.forEach((m) =>
                console.log(m.name, ' - supportedMethods:', (m.supportedGenerationMethods || []).join(', '))
            );
        } else {
            console.log('Failed to load models:', data);
        }
    } catch (e) {
        console.error(e);
    }
}
checkModels();
