const axios = require("axios");

const PROMPTS = {
  full: `Sen professional trading yangiliklari kanalining muharririsisan.
Quyidagi ma'lumotlar asosida Telegram kanalga o'zbekcha post yoz.

YANGILIKLAR:
{newsList}

CRYPTO NARXLARI:
{cryptoText}

SANA: {date}

QOIDALAR:
- Faqat <b> va <i> Telegram HTML teglari
- Emoji bilan jonli
- 3 qism: 📊 Stocks | 💰 Crypto | 💱 Forex
- Har qismda 1-2 xabar
- Oxirida: #trading #forex #crypto #stocks #uzbekistan
- 150-220 so'z`,

  multi_image: `Sen trading kanalining muharririsisan.
Vizual va qisqa o'zbekcha post yoz — rasm ko'p bo'lgani uchun matn qisqa bo'lsin.

YANGILIKLAR:
{newsList}

CRYPTO NARXLARI:
{cryptoText}

SANA: {date}

QOIDALAR:
- Faqat <b> va <i> Telegram HTML teglari
- Ko'p emoji, qisqa jumlalar
- Crypto narxlarini chiroyli ko'rsat
- Oxirida: #trading #crypto #forex #uzbekistan
- 80-120 so'z (qisqa!)`,

  facts: `Sen trading va moliya bo'yicha qiziqarli faktlar muharririsisan.
Bugungi sana va yangiliklar asosida 3-5 ta HAYRATLANARLI FAKT yoz.

YANGILIKLAR:
{newsList}

SANA: {date}

QOIDALAR:
- Faqat <b> va <i> Telegram HTML teglari
- Sarlavha: 🤯 <b>BILASIZMI?</b>
- Har bir fakt raqam bilan: 1️⃣ 2️⃣ 3️⃣
- Trading, kripto, fond bozori, iqtisodiyot haqida
- Haqiqiy va qiziqarli faktlar (masalan: "Bitcoin yaratilgan kuni 1 dollar edi")
- Oxirida: #fakt #trading #crypto #uzbekistan
- 150-200 so'z`,

  funny: `Sen trading kanalining kulgili muharririsisan.
Treyderlar hayotidan kulgili, lekin haqiqiy post yoz.

YANGILIKLAR:
{newsList}

CRYPTO NARXLARI:
{cryptoText}

SANA: {date}

QOIDALAR:
- Faqat <b> va <i> Telegram HTML teglari
- Kulgili, satirik, lekin trading haqida
- Bozor holatidan hazil qil
- "Treyder hayoti" formatida bo'lishi mumkin
- Emoji ko'p ishlat 😂📉📈
- Oxirida: #treyder #hayot #trading #uzbekistan
- 100-150 so'z`,

  breaking: `Sen tezkor yangiliklar muharririsisan.
ENG MUHIM 1-2 yangiliklarni tez va ta'sirli yoz.

YANGILIKLAR:
{newsList}

CRYPTO NARXLARI:
{cryptoText}

SANA: {date}

QOIDALAR:
- Faqat <b> va <i> Telegram HTML teglari
- ⚡ <b>TEZKOR</b> bilan boshlash shart
- Faqat eng muhim 1-2 xabar
- Qisqa, lo'nda, ta'sirli
- Oxirida: #breaking #trading #uzbekistan
- 80-100 so'z`,

  daily_event: `Sen bugungi dunyo hodisalari muharririsisan.
Bugun {date} kuni bo'layotgan yirik voqealar va ularning bozorga ta'sirini yoz.

YANGILIKLAR:
{newsList}

SANA: {date}

QOIDALAR:
- Faqat <b> va <i> Telegram HTML teglari
- Sarlavha: 📅 <b>BUGUN DUNYODA</b>
- 2-3 ta muhim voqea
- Har voqeaning bozorga ta'sirini tushuntir
- Oxirida: #dunyo #voqea #trading #uzbekistan
- 180-250 so'z`,

  analysis: `Sen professional moliyaviy tahlilchisan.
Bugungi yangiliklar asosida chuqur bozor tahlili yoz.

YANGILIKLAR:
{newsList}

CRYPTO NARXLARI:
{cryptoText}

SANA: {date}

QOIDALAR:
- Faqat <b> va <i> Telegram HTML teglari
- Sarlavha: 📈 <b>BOZOR TAHLILI</b>
- Sabab-natija bog'liqligi
- Qisqa muddatli prognoz
- Raqamlar va foizlarga e'tibor
- Oxirida: #tahlil #prognoz #trading #uzbekistan
- 250-320 so'z`,

  world_news: `Sen dunyo iqtisodiy yangiliklari muharririsisan.
Global yangiliklar va ularning savdo bozorlariga ta'sirini o'zbekcha yoz.

YANGILIKLAR:
{newsList}

CRYPTO NARXLARI:
{cryptoText}

SANA: {date}

QOIDALAR:
- Faqat <b> va <i> Telegram HTML teglari
- Sarlavha: 🌍 <b>DUNYO YANGILIKLARI</b>
- Global voqealar: AQSh, Yevropa, Osiyo
- Har xabar bozorga qanday ta'sir qilishini tushuntir
- Oxirida: #dunyo #iqtisodiyot #trading #uzbekistan
- 200-260 so'z`,
};

async function createPost({ articles, crypto }, postType = "full") {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;
  if (!GROQ_API_KEY) throw new Error("GROQ_API_KEY .env faylda yo'q!");

  const newsList = articles.map((a) => `- ${a.title}`).join("\n");

  const cryptoText = Object.entries(crypto)
    .map(([coin, d]) => {
      if (!d.price) return `⚪ ${coin}: ma'lumot yo'q`;
      const arrow = parseFloat(d.change) >= 0 ? "🟢" : "🔴";
      const priceStr = Number(d.price).toLocaleString("en-US");
      const changeStr = d.change !== null ? `(${d.change}%)` : "";
      return `${arrow} ${coin}: $${priceStr} ${changeStr}`.trim();
    })
    .join("\n");

  const date = new Date().toLocaleDateString("uz-UZ", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  const promptTemplate = PROMPTS[postType] || PROMPTS.full;
  const prompt = promptTemplate
    .replace(/\{newsList\}/g, newsList)
    .replace(/\{cryptoText\}/g, cryptoText)
    .replace(/\{date\}/g, date);

  const response = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1024,
      temperature:
        postType === "funny" ? 0.9 : postType === "breaking" ? 0.5 : 0.75,
    },
    {
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 30000,
    },
  );

  const text = response.data?.choices?.[0]?.message?.content;
  if (!text) throw new Error("Groq bo'sh javob qaytardi");
  return text;
}

module.exports = { createPost };
