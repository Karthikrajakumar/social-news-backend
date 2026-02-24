const axios = require("axios");

const instagramClient = axios.create({
  baseURL: "https://instagram-scraper-stable-api.p.rapidapi.com",
  headers: {
    "X-RapidAPI-Key": process.env.INSTAGRAM_RAPIDAPI_KEY,
    "X-RapidAPI-Host": "instagram-scraper-stable-api.p.rapidapi.com",
  },
});

const searchHashtag = async (hashtag) => {
  try {
    const response = await instagramClient.get("/search_hashtag.php", {
      params: {
        hashtag,
      },
    });
    console.log("Instagram API Response:", response.data);

    return response.data;

  } catch (error) {
    console.error(
      "Instagram Hashtag Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

module.exports = {
  searchHashtag,
};
