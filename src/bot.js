const { fetchAllNews } = require("./news");
const { createPost } = require("./ai");
const { generateImage } = require("./image");
const { sendToTelegram } = require("./telegram");

// Post turlari va har birida nechta rasm
const POST_SCHEDULE = [
  { type: "full", images: 1 },
  { type: "multi_image", images: 3 },
  { type: "facts", images: 1 },
  { type: "breaking", images: 1 },
  { type: "world_news", images: 2 },
  { type: "funny", images: 1 },
  { type: "daily_event", images: 2 },
  { type: "analysis", images: 0 },
];

// Kuniga 1 marta "daily_event" — bugun yuborilganmi?
let lastDailyEventDate = null;
let postIndex = 0;

async function runBot() {
  const timestamp = new Date().toISOString();
  const today = new Date().toDateString();

  // Joriy post turini aniqlash
  let schedule = POST_SCHEDULE[postIndex % POST_SCHEDULE.length];

  // daily_event kuniga faqat 1 marta
  if (schedule.type === "daily_event" && lastDailyEventDate === today) {
    postIndex++;
    schedule = POST_SCHEDULE[postIndex % POST_SCHEDULE.length];
  }

  if (schedule.type === "daily_event") {
    lastDailyEventDate = today;
  }

  postIndex++;

  console.log(`\n${"=".repeat(50)}`);
  console.log(
    `[${timestamp}] 🤖 Bot ishga tushdi... (tur: ${schedule.type}, rasm: ${schedule.images})`,
  );
  console.log("=".repeat(50));

  try {
    // 1. Yangiliklar
    console.log("\n📰 Yangiliklar yuklanmoqda...");
    const news = await fetchAllNews();
    console.log(`   ✅ ${news.articles.length} ta yangilik olindi`);

    // 2. Post yaratish
    console.log(`\n🤖 AI post yaratmoqda (${schedule.type})...`);
    const post = await createPost(news, schedule.type);
    console.log(`   ✅ Post yaratildi (${post.length} belgi)`);

    console.log("\n--- POST PREVIEW ---");
    console.log(post);
    console.log("--- END PREVIEW ---\n");

    // 3. Rasmlar
    const images = [];
    if (schedule.images > 0) {
      console.log(`\n🎨 ${schedule.images} ta rasm yaratilmoqda...`);
      for (let i = 0; i < schedule.images; i++) {
        try {
          const img = await generateImage(
            post,
            schedule.images > 1 ? "multi" : "single",
            i,
          );
          images.push(img);
          console.log(`   ✅ Rasm ${i + 1} tayyor!`);
          if (i < schedule.images - 1) {
            await new Promise((r) => setTimeout(r, 4000));
          }
        } catch (e) {
          console.warn(`   ⚠️ Rasm ${i + 1} yaratilmadi: ${e.message}`);
        }
      }
    } else {
      console.log("   📝 Bu post uchun rasm yo'q (analysis turi)");
    }

    // 4. Telegramga yuborish
    console.log("📤 Telegramga yuborilmoqda...");
    await sendToTelegram(post, images);
    console.log(
      `   ✅ Post muvaffaqiyatli yuborildi! (${images.length} rasm bilan)`,
    );
  } catch (err) {
    console.error(`\n❌ Xatolik yuz berdi: ${err.message}`);
    if (process.env.NODE_ENV === "development") {
      console.error(err.stack);
    }
  }
}

module.exports = { runBot };
