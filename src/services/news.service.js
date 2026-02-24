const axios = require("axios");

const newsClient = axios.create({
  baseURL: "https://real-time-news-data.p.rapidapi.com",
  headers: {
    "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
    "X-RapidAPI-Host": "real-time-news-data.p.rapidapi.com",
  },
});

const searchNews = async (
  query,
  limit = 20,
  time_published = "1d",
  country = "IN",
  lang = "ta"
) => {
  try {
    console.log("News Search Params (Service):", { query, limit, time_published, country, lang });
    const response = await newsClient.get("/search", {
      params: {
        query,
        limit,
        time_published,
        country,
        lang,
      },
    });

    return response.data;

  } catch (error) {
    console.error(
      "News API Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

module.exports = {
  searchNews,
};
