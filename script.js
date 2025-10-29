const sendBtn = document.getElementById("send-btn");
const userInput = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");

sendBtn.addEventListener("click", sendMessage);
userInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") sendMessage();
});

// voice input (speech to text)
document.getElementById("voice-btn").addEventListener("click", () => {
  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.lang = "en-IN";
  recognition.start();
  recognition.onresult = (event) => {
    userInput.value = event.results[0][0].transcript;
    sendMessage();
  };
});

// particle effect
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
canvas.width = canvas.offsetWidth;
canvas.height = canvas.offsetHeight;
const particles = Array.from({ length: 60 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  r: Math.random() * 2,
  dx: (Math.random() - 0.5) * 0.8,
  dy: (Math.random() - 0.5) * 0.8
}));
function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#fff";
  particles.forEach(p => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    p.x += p.dx;
    p.y += p.dy;
    if (p.x < 0 || p.x > canvas.width) p.dx *= -1;
    if (p.y < 0 || p.y > canvas.height) p.dy *= -1;
  });
  requestAnimationFrame(animateParticles);
}
animateParticles();

// chat message handling
async function sendMessage() {
  const msg = userInput.value.trim();
  if (!msg) return;
  appendMessage("user", msg);
  userInput.value = "";

  try {
    const res = await fetch("http://localhost:5000/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: msg })
    });
    const data = await res.json();
    appendMessage("ai", data.reply);
    speak(data.reply);
  } catch (err) {
    appendMessage("ai", "⚠️ Server not responding...");
  }
}

// append message (keeps history)
function appendMessage(sender, text) {
  const bubble = document.createElement("div");
  bubble.className = `message ${sender}`;
  bubble.textContent = text;
  chatBox.appendChild(bubble);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// text-to-speech for Aariz
function speak(text) {
  const utterance = new SpeechSynthesisUtterance(text);
  const voices = speechSynthesis.getVoices();
  utterance.voice =
    voices.find(v => v.lang === "en-IN" && v.name.includes("Male")) ||
    voices.find(v => v.lang.includes("en")) ||
    voices[0];
  utterance.pitch = 1.05;
  utterance.rate = 1;
  speechSynthesis.speak(utterance);
}

document.getElementById("upload-btn").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const formData = new FormData();
  formData.append("image", file);

  const res = await fetch("http://localhost:5000/api/upload-image", {
    method: "POST",
    body: formData
  });
  const data = await res.json();
  if (data.success) appendMessage("ai", "📸 Image uploaded successfully!");
});
// store chat history
function appendMessage(sender, text) {
  const bubble = document.createElement("div");
  bubble.className = `message ${sender}`;
  bubble.textContent = text;
  chatBox.appendChild(bubble);
  chatBox.scrollTop = chatBox.scrollHeight;

  saveChatHistory(sender, text);
}

function saveChatHistory(sender, text) {
  const history = JSON.parse(localStorage.getItem("chatHistory") || "[]");
  history.push({ sender, text });
  localStorage.setItem("chatHistory", JSON.stringify(history));
}

// review button
document.getElementById("review-btn").addEventListener("click", () => {
  const history = JSON.parse(localStorage.getItem("chatHistory") || "[]");
  let formatted = history.map(h => `${h.sender === "user" ? "👤 You" : "🤖 Aariz"}: ${h.text}`).join("\n");
  alert("📜 Chat Review:\n\n" + (formatted || "No messages yet."));
});
