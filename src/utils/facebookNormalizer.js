const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

const isWithinLast24Hours = (timestamp) => {
  const postTime = timestamp * 1000; // seconds → ms
  return (Date.now() - postTime) <= TWENTY_FOUR_HOURS;
};

const extractHashtags = (text) => {
  if (!text) return [];
  const matches = text.match(/#\w+/g);
  return matches ? matches.map(tag => tag.replace("#", "")) : [];
};

const extractMedia = (post) => {
  if (!post.album_preview) return [];

  return post.album_preview.map(item => ({
    type: item.type,
    image: item.image_file_uri,
    id: item.id,
    url: item.url
  }));
};

const calculateEngagementScore = (post) => {
  const reactions = post.reactions_count || 0;
  const comments = post.comments_count || 0;
  const shares = post.reshare_count || 0;

  return (reactions * 1 + comments * 2 + shares * 2.5).toFixed(2);
};

const normalizeFacebookResponse = (rawResponse) => {
  const posts = rawResponse?.results || [];

  console.log("Extracted Facebook Posts:", rawResponse);
  console.log("Posts Array:", rawResponse?.results);

  return posts
    .filter(post => isWithinLast24Hours(post.timestamp))
    .map(post => ({
      id: post.post_id,
      text: post.message,
      createdAt: new Date(post.timestamp * 1000).toISOString(),
      url: post.url,

      metrics: {
        reactions: post.reactions_count,
        comments: post.comments_count,
        shares: post.reshare_count,
        breakdown: post.reactions
      },

      hashtags: extractHashtags(post.message),

      media: extractMedia(post),

      engagementScore: calculateEngagementScore(post),

      platform: "facebook"
    }));
};

module.exports = normalizeFacebookResponse;
