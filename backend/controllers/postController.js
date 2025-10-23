// controllers/postController.js
const Post = require('../models/Post');
const Comment = require('../models/Comment');

// @desc    Get all posts (Public)
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find({})
      .sort({ createdAt: -1 })
      .populate('user', 'username');
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get a single post by ID (Public)
const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('user', 'username');
    if (post) {
      res.json(post);
    } else {
      res.status(404).json({ message: 'Post not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create a post (Private/Admin)
const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;
    const imageUrl = req.file ? `/${req.file.path.replace(/\\/g, "/")}` : ''; // Handle uploaded image

    const post = new Post({
      title,
      content,
      user: req.user._id, // From protect middleware
      imageUrl,
    });

    const createdPost = await post.save();
    res.status(201).json(createdPost);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Update a post (Private/Admin)
const updatePost = async (req, res) => {
  try {
    const { title, content } = req.body;
    const post = await Post.findById(req.params.id);

    if (post) {
      post.title = title;
      post.content = content;
      if (req.file) { // Update image if a new file is uploaded
        post.imageUrl = `/${req.file.path.replace(/\\/g, "/")}`;
      }

      const updatedPost = await post.save();
      res.json(updatedPost);
    } else {
      res.status(404).json({ message: 'Post not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Delete a post (Private/Admin)
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (post) {
      await post.deleteOne();
      res.json({ message: 'Post removed' });
    } else {
      res.status(404).json({ message: 'Post not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Create a new comment (Private)
const createComment = async (req, res) => {
  try {
    const { text } = req.body;
    const post = await Post.findById(req.params.id);
    if (post) {
      const comment = new Comment({
        text,
        user: req.user._id,
        post: post._id,
      });
      await comment.save();
      res.status(201).json({ message: 'Comment added' });
    } else {
      res.status(404).json({ message: 'Post not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Like or Unlike a post (Private)
const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (post) {
      const alreadyLiked = post.likes.find(
        like => like.toString() === req.user._id.toString()
      );
      if (alreadyLiked) {
        // Unlike
        post.likes = post.likes.filter(
          like => like.toString() !== req.user._id.toString()
        );
      } else {
        // Like
        post.likes.push(req.user._id);
      }
      await post.save();
      res.json({ message: 'Post like status updated' });
    } else {
      res.status(404).json({ message: 'Post not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// @desc    Get all comments for a post (Public)
const getPostComments = async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.id })
      .sort({ createdAt: -1 })
      .populate('user', 'username');
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: 'Comments not found', error: error.message });
  }
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  createComment,
  likePost,
  getPostComments,
};
