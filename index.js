require("dotenv").config();
const { runBot } = require("./src/bot");

const required = ["GROQ_API_KEY", "TELEGRAM_BOT_TOKEN", "TELEGRAM_CHANNEL_ID"];
const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error("❌ Quyidagi .env o'zgaruvchilar topilmadi:");
  missing.forEach((key) => console.error(`   - ${key}`));
  process.exit(1);
}

console.log("🚀 Trading News Bot ishga tushdi!");
console.log("📅 Post intervali: har 2.5 soatda ±17 daqiqa");
console.log(`📢 Kanal: ${process.env.TELEGRAM_CHANNEL_ID}`);

// Birinchi post darhol
runBot();

// Har 2.5 soat ±17 daqiqa
function scheduleNext() {
  const base = 150 * 60 * 1000;
  const jitter = (Math.random() * 34 - 17) * 60 * 1000;
  const delay = base + jitter;
  const minutes = Math.round(delay / 60000);
  console.log(`\n⏰ Keyingi post: ${minutes} daqiqadan keyin`);

  setTimeout(() => {
    runBot();
    scheduleNext();
  }, delay);
}

scheduleNext();
