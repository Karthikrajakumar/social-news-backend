const axios = require("axios");

const firecrawlClient = axios.create({
  baseURL: "https://api.firecrawl.dev/v1",
  headers: {
    Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}`,
    "Content-Type": "application/json",
  },
});

const searchFirecrawl = async (query) => {
  try {
    const response = await firecrawlClient.post("/search", {
      query,
      limit: 20,
      lang: "en",
      country: "in",
      tbs: "qdr:w",
    });

    if (!response.data.success || !Array.isArray(response.data.data)) {
      return [];
    }

    return response.data.data.map((item) => ({
      title: item.title || "",
      description: item.description || item.markdown?.slice(0, 200) || "",
      url: item.url || "",
      source: new URL(item.url || "https://unknown.com").hostname.replace("www.", ""),
      published_at: "",
      thumbnail: "",
      platform: "firecrawl",
    }));

  } catch (error) {
    console.error("Firecrawl API Error:", error.response?.data || error.message);
    return [];
  }
};

module.exports = {
  searchFirecrawl,
};