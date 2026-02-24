const axios = require("axios");

const facebookClient = axios.create({
  baseURL: "https://facebook-scraper3.p.rapidapi.com",
  headers: {
    "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
    "X-RapidAPI-Host": "facebook-scraper3.p.rapidapi.com",
  },
});

const searchPosts = async ({
  query,
  recent_posts = "true",
  start_date,
  end_date,
}) => {
  try {
    const response = await facebookClient.get("/search/posts", {
      params: {
        query,
        recent_posts,
        start_date,
        end_date,
      },
    });

    return response.data;

  } catch (error) {
    console.error(
      "Facebook Search Posts Error:",
      error.response?.data || error.message
    );
    throw error;
  }
};

module.exports = {
  searchPosts,
};
