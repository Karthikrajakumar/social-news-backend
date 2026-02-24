const calculateEngagementScore = (tweet) => {
  const likes = tweet.favorites || 0;
  const retweets = tweet.retweets || 0;
  const replies = tweet.replies || 0;
  const quotes = tweet.quotes || 0;
  const views = parseInt(tweet.views || 0);

  return (
    likes * 1 +
    retweets * 2 +
    replies * 1.5 +
    quotes * 2 +
    views * 0.01
  ).toFixed(2);
};

const extractMedia = (tweet) => {
  if (!tweet.media) return [];

  if (tweet.media.photo) {
    return tweet.media.photo.map(p => ({
      type: "photo",
      url: p.media_url_https
    }));
  }

  if (tweet.media.video) {
    return tweet.media.video.map(v => ({
      type: "video",
      thumbnail: v.media_url_https,
      videoUrl: v.variants?.find(x => x.content_type === "video/mp4")?.url
    }));
  }

  return [];
};

const normalizeTwitterResponse = (rawResponse) => {
  const tweets = rawResponse?.timeline || [];


  console.log("Extracted Tweets:", rawResponse?.timeline);
  
  const filteredTweets = tweets.filter(tweet =>
    isWithinLast24Hours(tweet.created_at)
  );

  console.log("filteredTweets", filteredTweets);

  return filteredTweets.map(tweet => ({
    id: tweet.tweet_id,
    text: tweet.text,
    createdAt: tweet.created_at,
    createdTimestamp: new Date(tweet.created_at).toISOString(),

    metrics: {
      likes: tweet.favorites,
      retweets: tweet.retweets,
      replies: tweet.replies,
      views: parseInt(tweet.views || 0)
    },

    platform: "twitter"
  }));
};


const isWithinLast24Hours = (dateString) => {
  const tweetDate = new Date(dateString);
  const now = new Date();

  const diffInMs = now - tweetDate;
  const diffInHours = diffInMs / (1000 * 60 * 60);

  return diffInHours <= 24;
};

module.exports = normalizeTwitterResponse;
