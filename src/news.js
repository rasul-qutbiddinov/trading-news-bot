const axios = require("axios");
const Parser = require("rss-parser");

const parser = new Parser({ timeout: 10000 });

// --- RSS orqali Stock/Forex yangiliklari (to'liq bepul) ---
async function fetchStockNews() {
  const feeds = [
    {
      url: "https://feeds.reuters.com/reuters/businessNews",
      source: "Reuters",
    },
    {
      url: "https://feeds.bbci.co.uk/news/business/rss.xml",
      source: "BBC Business",
    },
    {
      url: "https://www.investing.com/rss/news_301.rss",
      source: "Investing.com",
    },
  ];

  for (const feed of feeds) {
    try {
      const result = await parser.parseURL(feed.url);
      const items = (result.items || []).slice(0, 3).map((a) => ({
        category: "Stocks/Forex",
        title: a.title?.trim(),
        source: feed.source,
      }));
      if (items.length > 0) {
        console.log(`✅ Yangiliklar olindi: ${feed.source}`);
        return items;
      }
    } catch (err) {
      console.warn(`⚠️ ${feed.source} ishlamadi: ${err.message}`);
    }
  }

  // Fallback: barcha manbalar ishlamasa
  console.warn("⚠️ Barcha RSS manbalar ishlamadi, fallback ishlatilmoqda");
  return [
    {
      category: "Stocks/Forex",
      title: "Global bozorlar yangilanishda — Reuters",
      source: "Fallback",
    },
  ];
}

// --- CoinGecko orqali Crypto narxlari (retry bilan) ---
async function fetchCryptoPrices(retries = 3) {
  const url =
    "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,bnb&vs_currencies=usd&include_24hr_change=true";

  for (let i = 0; i < retries; i++) {
    try {
      const { data } = await axios.get(url, { timeout: 10000 });
      console.log("✅ Crypto narxlari olindi: CoinGecko");
      return {
        BTC: {
          price: data.bitcoin?.usd,
          change: data.bitcoin?.usd_24h_change?.toFixed(2),
        },
        ETH: {
          price: data.ethereum?.usd,
          change: data.ethereum?.usd_24h_change?.toFixed(2),
        },
        SOL: {
          price: data.solana?.usd,
          change: data.solana?.usd_24h_change?.toFixed(2),
        },
        BNB: {
          price: data.bnb?.usd,
          change: data.bnb?.usd_24h_change?.toFixed(2),
        },
      };
    } catch (err) {
      console.warn(`⚠️ CoinGecko urinish ${i + 1}/${retries}: ${err.message}`);
      if (i < retries - 1) {
        const delay = 2000 * (i + 1);
        console.log(`⏳ ${delay / 1000}s kutilmoqda...`);
        await new Promise((r) => setTimeout(r, delay));
      }
    }
  }

  // Fallback narxlar
  console.warn("⚠️ CoinGecko ishlamadi, fallback narxlar ishlatilmoqda");
  return {
    BTC: { price: null, change: null },
    ETH: { price: null, change: null },
    SOL: { price: null, change: null },
    BNB: { price: null, change: null },
  };
}

// --- Hammasi birgalikda ---
async function fetchAllNews() {
  const [articles, crypto] = await Promise.all([
    fetchStockNews(),
    fetchCryptoPrices(),
  ]);
  return { articles, crypto };
}

module.exports = { fetchAllNews };
