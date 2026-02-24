const twitterService = require("../services/twitter.service");
const instagramService = require("../services/instagram.service");
const facebookService = require("../services/facebook.service");
const newsService = require("../services/news.service");
const firecrawlService = require("../services/firecrawl.service");
const normalizeTwitterResponse = require("../utils/twitterNormalizer");
const normalizeInstagramResponse = require("../utils/instagramNormalizer");
const normalizeFacebookResponse = require("../utils/facebookNormalizer");
const normalizeNewsResponse = require("../utils/newsNormalizer");

exports.searchTwitter = async (req, res) => {
  try {
    let { query, type } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Query parameter is required",
      });
    }

    const queries = query.split(",");

    const results = await Promise.all(
      queries.map(async (q) => {
        const rawData = await twitterService.searchTweets(q.trim(), type);

        // rawData is array with single object
        const cleanedData = normalizeTwitterResponse(rawData[0].data);

        return {
          query: q.trim(),
          count: cleanedData.length,
          data: cleanedData,
        };
      })
    );

    res.json({
      success: true,
      totalQueries: results.length,
      results,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch Twitter data",
    });
  }
};

exports.searchHashtag = async (req, res) => {
  try {
    if (!req.query.hashtag) {
      return res.status(400).json({
        success: false,
        message: "Hashtag is required",
      });
    }

    // Split multiple hashtags by comma
    const hashtags = req.query.hashtag.split(",");

    // Call Instagram API for each hashtag in parallel
    const results = await Promise.all(
      hashtags.map(tag =>
        instagramService.searchHashtag(tag.trim())
      )
    );

    // Normalize and merge all results
    let combinedData = [];

    for (const rawData of results) {
      const cleaned = normalizeInstagramResponse(rawData);
      combinedData = [...combinedData, ...cleaned];
    }

    // Remove duplicate posts (based on id)
    const uniquePosts = Object.values(
      combinedData.reduce((acc, post) => {
        acc[post.id] = post;
        return acc;
      }, {})
    );

    res.json({
      success: true,
      count: uniquePosts.length,
      data: uniquePosts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch Instagram hashtag data",
    });
  }
};

exports.searchFacebookPosts = async (req, res) => {
  try {
    const { query, recent_posts, start_date, end_date } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Query parameter is required",
      });
    }

    // Split multiple queries by comma
    const queries = query.split(",").map(q => q.trim());

    // Call Facebook API for each query in parallel
    const results = await Promise.all(
      queries.map(q =>
        facebookService.searchPosts({
          query: q,
          recent_posts,
          start_date,
          end_date,
        })
      )
    );

    // Normalize and merge
    let combinedData = [];

    for (const rawData of results) {
      const cleaned = normalizeFacebookResponse(rawData);
      combinedData = [...combinedData, ...cleaned];
    }

    // Remove duplicates (by post id)
    const uniquePosts = Object.values(
      combinedData.reduce((acc, post) => {
        acc[post.id] = post;
        return acc;
      }, {})
    );

    res.json({
      success: true,
      count: uniquePosts.length,
      data: uniquePosts
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch Facebook posts",
    });
  }
};

exports.searchNews = async (req, res) => {
  try {
    const { query, limit, time_published, country, lang } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Query parameter is required",
      });
    }

    const data = await newsService.searchNews(
      query,
      limit,
      time_published,
      country,
      lang
    );

    const cleanedData = normalizeNewsResponse(data);

    res.json({
      success: true,
      count: cleanedData.length,
      data: cleanedData
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch news",
    });
  }
};

exports.getAllSocialData = async (req, res) => {
  console.log("Received request for all social data");
  console.log("Received body parameters:", req.body);
  try {
    const {
      query,
      type,
      hashtag,
      recent_posts,
      start_date,
      end_date,
      limit,
      time_published,
      country,
      lang
    } = req.body;

    if (!query && !hashtag) {
      return res.status(400).json({
        success: false,
        message: "Query or hashtag parameter is required",
      });
    }

    const [twitterResult, instagramResult, facebookResult, newsResult, firecrawlResult] =
      await Promise.allSettled([

        // Twitter
        query
          ? (async () => {
            const queries = query.split(",");
            const results = await Promise.all(
              queries.map(async (q) => {
                const rawData = await twitterService.searchTweets(
                  q.trim(),
                  type
                );
                return normalizeTwitterResponse(rawData[0].data);
              })
            );
            return results.flat();
          })()
          : [],

        // Instagram
        hashtag
          ? (async () => {
            const tags = hashtag.split(",");
            const results = await Promise.all(
              tags.map(tag =>
                instagramService.searchHashtag(tag.trim())
              )
            );
            let combined = [];
            for (const raw of results) {
              combined = [
                ...combined,
                ...normalizeInstagramResponse(raw)
              ];
            }
            return combined;
          })()
          : [],

        // Facebook
        query
          ? (async () => {
            const queries = query.split(",");
            const results = await Promise.all(
              queries.map(q =>
                facebookService.searchPosts({
                  query: q.trim(),
                  recent_posts,
                  start_date,
                  end_date,
                })
              )
            );
            let combined = [];
            for (const raw of results) {
              combined = [
                ...combined,
                ...normalizeFacebookResponse(raw)
              ];
            }
            return combined;
          })()
          : [],

        // News
        query
          ? (async () => {
            const data = await newsService.searchNews(
              query,
              limit,
              time_published,
              country,
              lang
            );
            return normalizeNewsResponse(data);
          })()
          : [],

        // Firecrawl (only if query is present)
        query
          ? (async () => {
            const results = await firecrawlService.searchFirecrawl(query);
            return results;
          })()
          : [],
      ]);

    // ✅ Safe extraction (Promise.allSettled prevents crash)
    const twitter =
      twitterResult.status === "fulfilled" ? twitterResult.value : [];

    const instagram =
      instagramResult.status === "fulfilled"
        ? instagramResult.value
        : [];

    const facebook =
      facebookResult.status === "fulfilled"
        ? facebookResult.value
        : [];

    const news =
      newsResult.status === "fulfilled" ? newsResult.value : [];

    const firecrawl =
      firecrawlResult.status === "fulfilled" ? firecrawlResult.value : [];


    res.json({
      success: true,
      data: {
        twitter: {
          count: twitter.length,
          data: twitter,
        },
        instagram: {
          count: instagram.length,
          data: instagram,
        },
        facebook: {
          count: facebook.length,
          data: facebook,
        },
        news: {
          count: news.length,
          data: news,
        },
        firecrawl: {
          count: firecrawl.length,
          data: firecrawl,
        },
      }
    });

  } catch (error) {
    console.error("Error fetching all social data:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch combined social data",
    });
  }
};

