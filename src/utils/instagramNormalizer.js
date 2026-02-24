const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;

const isWithinLast24Hours = (timestamp) => {
  const postTime = timestamp * 1000; // convert seconds → ms
  return (Date.now() - postTime) <= TWENTY_FOUR_HOURS;
};

const extractCaption = (node) => {
  return node.edge_media_to_caption?.edges?.[0]?.node?.text || "";
};

const extractHashtags = (caption) => {
  const matches = caption.match(/#\w+/g);
  return matches ? matches.map(tag => tag.replace("#", "")) : [];
};

const calculateEngagementScore = (node) => {
  const likes = node.edge_liked_by?.count || 0;
  const comments = node.edge_media_to_comment?.count || 0;

  return (likes * 1 + comments * 2).toFixed(2);
};

const normalizeInstagramResponse = (rawResponse) => {
  const posts = rawResponse?.posts?.edges || [];
  
  console.log("Extracted Instagram Posts:", posts);

  return posts
    .map(edge => edge.node)
    .filter(node => isWithinLast24Hours(node.taken_at_timestamp))
    .map(node => {
      const caption = extractCaption(node);

      return {
        id: node.id,
        shortcode: node.shortcode,
        caption,
        createdAt: new Date(node.taken_at_timestamp * 1000).toISOString(),

        media: {
          image: node.display_url,
          thumbnail: node.thumbnail_src,
          width: node.dimensions?.width,
          height: node.dimensions?.height,
          isVideo: node.is_video
        },

        metrics: {
          likes: node.edge_liked_by?.count || 0,
          comments: node.edge_media_to_comment?.count || 0
        },

        hashtags: extractHashtags(caption),

        engagementScore: calculateEngagementScore(node),

        platform: "instagram"
      };
    });
};

module.exports = normalizeInstagramResponse;
