const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

const isWithinLast24Hours = (publishedDate) => {
  const publishedTime = new Date(publishedDate).getTime();
  return (Date.now() - publishedTime) <= TWENTY_FOUR_HOURS;
};

const extractHashtags = (text) => {
  if (!text) return [];
  const matches = text.match(/#\w+/g);
  return matches ? matches.map(tag => tag.replace("#", "")) : [];
};

const calculateRelevanceScore = (article) => {
  let score = 0;

  // Freshness boost
  const hoursOld =
    (Date.now() - new Date(article.published_datetime_utc)) /
    (1000 * 60 * 60);

  score += Math.max(0, 24 - hoursOld);

  // Title length boost
  score += article.title?.length * 0.1;

  // Hashtag boost
  const hashtagCount = extractHashtags(article.title).length;
  score += hashtagCount * 5;

  return score.toFixed(2);
};

const normalizeNewsResponse = (rawResponse) => {
  const articles = rawResponse?.data || [];

    console.log("Extracted Articles:", articles);
    console.log("Raw Response:", rawResponse);
    console.log("Articles Array:", rawResponse?.data);

  return articles
    .filter(article =>
      isWithinLast24Hours(article.published_datetime_utc)
    )
    .map(article => ({
      id: article.article_id,
      title: article.title,
      description: article.snippet,
      link: article.link,
      image: article.photo_url || article.thumbnail_url,

      publishedAt: article.published_datetime_utc,


      author: article.authors?.[0] || null,

      hashtags: extractHashtags(article.title),

      relevanceScore: calculateRelevanceScore(article),

      platform: "news"
    }));
};

module.exports = normalizeNewsResponse;
