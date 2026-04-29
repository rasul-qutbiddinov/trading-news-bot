const axios = require("axios");

const IMAGE_THEMES = [
  "dark financial trading dashboard with glowing charts",
  "cryptocurrency coins bitcoin ethereum gold background",
  "stock market bull bear professional dark theme",
  "forex currency exchange world map financial",
  "digital banking fintech futuristic neon blue",
];

async function generateImage(postText, mode = "single", index = 0) {
  const GROQ_API_KEY = process.env.GROQ_API_KEY;

  const keywordResponse = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: `Bu trading post matnidan faqat inglizcha 4-6 ta kalit so'z ajrat. Faqat so'zlarni vergul bilan yoz, boshqa hech narsa yozma. POST: ${postText.slice(0, 500)}`,
        },
      ],
      max_tokens: 40,
      temperature: 0.4,
    },
    {
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      timeout: 15000,
    },
  );

  const keywords = keywordResponse.data?.choices?.[0]?.message?.content?.trim();
  const theme =
    IMAGE_THEMES[(index + Math.floor(Math.random() * 3)) % IMAGE_THEMES.length];
  const seed = Math.floor(Math.random() * 999999);

  const imagePrompt = `${keywords}, ${theme}, professional, 4k`;
  const encodedPrompt = encodeURIComponent(imagePrompt);
  const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=512&nologo=true&seed=${seed}`;

  console.log(`   🔑 Kalit so'zlar: ${keywords}`);

  const imageResponse = await axios.get(imageUrl, {
    responseType: "arraybuffer",
    timeout: 60000,
  });

  return Buffer.from(imageResponse.data);
}

module.exports = { generateImage };
