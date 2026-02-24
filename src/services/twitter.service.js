const axios = require("axios");

const twitterClient = axios.create({
  baseURL: "https://twitter-api45.p.rapidapi.com",
  headers: {
    "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
    "X-RapidAPI-Host": "twitter-api45.p.rapidapi.com",
  },
});

// Multiple queries support
const searchTweets = async (queries, searchType = "latest") => {
  try {
    console.log("Searching Twitter for queries:", queries, "with type:", searchType);
    // If single query passed, convert to array
    if (!Array.isArray(queries)) {
      queries = [queries];
    }

    const requests = queries.map((query) =>
      twitterClient.get("/search.php", {
        params: {
          query,
          search_type: searchType,
        },
      })
    );

    const responses = await Promise.all(requests);

    // Return all results
    return responses.map((res, index) => ({
      query: queries[index],
      data: res.data,
    }));

  } catch (error) {
    console.error("Twitter API Error:", error.response?.data || error.message);
    throw error;
  }
};

module.exports = {
  searchTweets,
};
