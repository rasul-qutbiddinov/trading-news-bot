const axios = require("axios");
const FormData = require("form-data");

async function sendToTelegram(text, images = []) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHANNEL_ID;

  if (!token || !chatId) {
    throw new Error("TELEGRAM_BOT_TOKEN yoki TELEGRAM_CHANNEL_ID yo'q!");
  }

  // Rasmsiz
  if (!images || images.length === 0) {
    const response = await axios.post(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        chat_id: chatId,
        text,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      },
      { timeout: 15000 },
    );
    if (!response.data.ok)
      throw new Error(`Telegram xatosi: ${JSON.stringify(response.data)}`);
    return response.data;
  }

  // 1 ta rasm
  if (images.length === 1) {
    const form = new FormData();
    form.append("chat_id", chatId);
    form.append("caption", text.slice(0, 1024));
    form.append("parse_mode", "HTML");
    form.append("photo", images[0], {
      filename: "trading.jpg",
      contentType: "image/jpeg",
    });

    const response = await axios.post(
      `https://api.telegram.org/bot${token}/sendPhoto`,
      form,
      { headers: form.getHeaders(), timeout: 30000 },
    );
    if (!response.data.ok)
      throw new Error(`Telegram xatosi: ${JSON.stringify(response.data)}`);
    return response.data;
  }

  // 2-3 ta rasm — media group
  const form = new FormData();
  form.append("chat_id", chatId);

  const media = images.map((_, i) => ({
    type: "photo",
    media: `attach://photo${i}`,
    ...(i === 0 ? { caption: text.slice(0, 1024), parse_mode: "HTML" } : {}),
  }));

  form.append("media", JSON.stringify(media));
  images.forEach((img, i) => {
    form.append(`photo${i}`, img, {
      filename: `trading${i}.jpg`,
      contentType: "image/jpeg",
    });
  });

  const response = await axios.post(
    `https://api.telegram.org/bot${token}/sendMediaGroup`,
    form,
    { headers: form.getHeaders(), timeout: 60000 },
  );
  if (!response.data.ok)
    throw new Error(`Telegram xatosi: ${JSON.stringify(response.data)}`);
  return response.data;
}

module.exports = { sendToTelegram };
