import { GoogleGenAI } from "@google/genai";

const GOOGLE_API_KEY = "YOUR_API_KEY_HERE";
const ai = new GoogleGenAI({ apiKey: GOOGLE_API_KEY });

const welcomeMessages = {
  en: name => `👋 Hi ${name}! I’m your educational assistant. Ask me anything.`,
  hi: name => `👋 नमस्ते ${name}! मैं आपका शैक्षणिक सहायक हूँ।`,
  bn: name => `👋 নমস্কার ${name}! আমি আপনার শিক্ষামূলক সহায়ক।`
};

document.addEventListener("DOMContentLoaded", () => {
  const chatBox = document.querySelector(".chat");
  const chatInput = document.getElementById("chatInput");
  const sendBtn = document.querySelector(".send-btn");
  const langSelect = document.getElementById("langSelect");

  let userName = localStorage.getItem("edu_user");

  if (!userName) {
    userName = prompt("👋 Welcome! Please enter your name:");
    if (!userName) userName = "Student";
    localStorage.setItem("edu_user", userName);
  }

  let lang = "en";

  function addBot(text) {
    chatBox.innerHTML += `
      <div class="model">
        <div class="name">EduChat</div>
        <p>${text}</p>
      </div>`;
  }

  function addUser(text) {
    chatBox.innerHTML += `
      <div class="user">
        <div class="name">${userName}</div>
        <p>${text}</p>
      </div>`;
  }

  function addThinking() {
    chatBox.innerHTML += `
      <div class="model thinking">
        🤖 EduChat is thinking...
      </div>`;
  }

  function removeThinking() {
    const t = document.querySelector(".thinking");
    if (t) t.remove();
  }

  function showWelcome() {
    chatBox.innerHTML = "";
    addBot(welcomeMessages[lang](userName));
  }

  showWelcome();

  langSelect.addEventListener("change", e => {
    lang = e.target.value;
    showWelcome();
  });

  sendBtn.addEventListener("click", async () => {
    const msg = chatInput.value.trim();
    if (!msg) return;

    chatInput.value = "";
    addUser(msg);
    addThinking();

    const chat = ai.chats.create({
      model: "gemini-2.5-flash"
    });

    const res = await chat.sendMessage({ message: msg });
    removeThinking();
    addBot(res.text);
  });

  chatInput.addEventListener("keydown", e => {
    if (e.key === "Enter") sendBtn.click();
  });
});
