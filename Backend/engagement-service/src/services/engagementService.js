const { Like, Comment, Share } = require("../models");

const axios = require("axios");
const NodeCache = require("node-cache"); // optional in-memory cache
const { response } = require("../app");
const userCache = new NodeCache({ stdTTL: 300 }); // 5 min cache

const userServiceBaseURL = "http://localhost:3000/user/profile"

class EngagementService {
  // Like a post
  static async likePost(userId, postId) {
    // Save in DB
    const like = await Like.create({ userId, postId }).catch(err => {
      if (err.name === "SequelizeUniqueConstraintError") {
        throw new Error("User already liked this post");
      } else {
        throw err;
      }
    });

    

    return like;
  }

  // Remove like
  static async removeLike(userId, postId) {
    const deleted = await Like.destroy({ where: { userId, postId } });

   

    return deleted;
  }

  // Comment on post
  static async commentPost(userId, postId, content) {
    console.log("userId, postId, content",userId, postId, content)
    const comment = await Comment.create({ userId, postId, content });

   

    return comment;
  }

  // Get all comments for a post
  static async getComments(postId, limit = 20, offset = 0) {
    const comments = await Comment.findAll({
      where: { postId },
      order: [["createdAt", "ASC"]],
      limit,
      offset,
    });
    return comments;
  }

  // Share a post
  static async sharePost(userId, postId) {
    const share = await Share.create({ userId, postId });


    return share;
  }

  // Get engagement counts for a post
  static async getEngagementCounts(postId) {

      
      return {
        likes: await Like.count({ where: { postId } }),
        comments: await Comment.count({ where: { postId } }),
        shares: await Share.count({ where: { postId } }),
      }
    
  }

static async getEngagementCountsByIdsFromDb(postIds) {
  const results = {};

  // Fetch engagements directly from DB
  await Promise.all(
    postIds.map(async (postId) => {
      const [likes, comments, shares] = await Promise.all([
        Like.findAll({ where: { postId }, attributes: ["userId"] }),
        Comment.findAll({
          where: { postId },
          attributes: ["userId", "content", "createdAt"],
        }),
        Share.findAll({ where: { postId }, attributes: ["userId"] }),
      ]);

      results[postId] = {
        likes: likes.map((l) => l.userId),
        comments: comments.map((c) => ({
          userId: c.userId,
          content: c.content,
          createdAt: c.createdAt,
        })),
        shares: shares.map((s) => s.userId),
      };
    })
  );

  // Collect unique userIds
  const uniqueUserIds = new Set();
  Object.values(results).forEach((data) => {
    data.likes.forEach((id) => uniqueUserIds.add(id));
    data.shares.forEach((id) => uniqueUserIds.add(id));
    data.comments.forEach((c) => uniqueUserIds.add(c.userId));
  });

  // Fetch users from user-service
  let usersMap = {};
  if (uniqueUserIds.size) {
    try {
      const res = await axios.post(
        `${userServiceBaseURL}/getUsersByUserIds`,
        { userIds: [...uniqueUserIds] }
      );

      (res.data.users || []).forEach((u) => {
        if (u.id) usersMap[u.id] = u;
      });
    } catch (err) {
      console.error("User-service fetch failed:", err.message);
    }
  }

  // Enrich engagements with user data
  for (const [postId, data] of Object.entries(results)) {
    results[postId] = {
      likes: data.likes.map((id) => usersMap[id] || { id, name: "Unknown User" }),
      shares: data.shares.map((id) => usersMap[id] || { id, name: "Unknown User" }),
      comments: data.comments.map((c) => ({
        user: usersMap[c.userId] || { id: c.userId, name: "Unknown User" },
        content: c.content,
        createdAt: c.createdAt,
      })),
    };
  }

  return results;
}
}
module.exports = EngagementService;
