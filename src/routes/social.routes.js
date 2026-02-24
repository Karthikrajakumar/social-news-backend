const express = require("express");
const router = express.Router();
const socialController = require("../controllers/social.controller");

router.get("/twitter/search", socialController.searchTwitter);
router.get("/instagram/hashtag", socialController.searchHashtag);
router.get("/facebook/search", socialController.searchFacebookPosts);
router.get("/news", socialController.searchNews);
router.post("/social/all", socialController.getAllSocialData);
console.log("Social routes initialized");

module.exports = router;
