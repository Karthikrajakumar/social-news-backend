require("dotenv").config();
const axios = require("axios");

const createRapidClient = (host) => {
  return axios.create({
    headers: {
      "X-RapidAPI-Key": process.env.RAPIDAPI_KEY,
      "X-RapidAPI-Host": host,
    },
  });
};

module.exports = createRapidClient;
