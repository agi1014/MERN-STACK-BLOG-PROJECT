const express = require('express');
const router = express.Router();
const Post = require('../models/Post');
const Comment = require('../models/Comment');
const authMiddleware = require('../middleware/authMiddleware');

// ----------------------------------------------------------------
// @route   GET /api/posts
// @desc    Get all PUBLISHED posts (for public homepage)
// @access  Public
// ----------------------------------------------------------------
router.get('/', async (req, res) => {
  try {
    const posts = await Post.find({ status: 'published' })
      .populate('user', 'username')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

// ----------------------------------------------------------------
// @route   GET /api/posts/all
// @desc    Get ALL posts, including drafts (for admin dashboard)
// @access  Private
// ----------------------------------------------------------------
router.get('/all', authMiddleware, async (req, res) => {
  try {
    const posts = await Post.find({})
      .populate('user', 'username')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});


// ----------------------------------------------------------------
// @route   GET /api/posts/:id
// @desc    Get a single post by its ID (for detail page)
// @access  Public
// ❗️ IMPORTANT: This route must come AFTER '/all'
// ----------------------------------------------------------------
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findById(req.params.id).populate('user', 'username');
    if (!post) {
      return res.status(404).json({ msg: 'Post not found' });
    }
    res.json(post);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ msg: 'Post not found' });
    }
    res.status(500).send('Server Error');
  }
});

// ----------------------------------------------------------------
// @route   POST /api/posts
// @desc    Create a new post
// @access  Private
// ----------------------------------------------------------------
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, content, status } = req.body;
    const newPost = new Post({
      title,
      content,
      status: status || 'published', // Defaults to 'published'
      user: req.user.id,
    });
    const post = await newPost.save();
    res.status(201).json(post);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

// ----------------------------------------------------------------
// @route   PUT /api/posts/:id
// @desc    Update an existing post
// @access  Private
// ----------------------------------------------------------------
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, content, status } = req.body;
    let post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ msg: 'Post not found' });
    }
    if (post.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'User not authorized' });
    }

    post.title = title || post.title;
    post.content = content || post.content;
    post.status = status || post.status;

    await post.save();
    res.json(post);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server Error');
  }
});

// ----------------------------------------------------------------
// @route   DELETE /api/posts/:id
// @desc    Delete a post
// @access  Private
// ----------------------------------------------------------------
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) {
            return res.status(404).json({ msg: 'Post not found' });
        }
        if (post.user.toString() !== req.user.id) {
            return res.status(401).json({ msg: 'User not authorized' });
        }
        
        // Also delete comments associated with the post
        await Comment.deleteMany({ post: req.params.id });
        await Post.deleteOne({ _id: req.params.id });

        res.json({ msg: 'Post and associated comments removed' });
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Server Error');
    }
});

// ----------------------------------------------------------------
// @route   PUT /api/posts/:id/like
// @desc    Like or unlike a post
// @access  Private
// ----------------------------------------------------------------
router.put('/:id/like', authMiddleware, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ msg: 'Post not found' });

        const isLiked = post.likes.some(like => like.toString() === req.user.id);
        if (isLiked) {
            post.likes = post.likes.filter(like => like.toString() !== req.user.id);
        } else {
            post.likes.push(req.user.id);
        }

        await post.save();
        res.json(post);
    } catch (error) {
        res.status(500).send('Server Error');
    }
});

// ----------------------------------------------------------------
// @route   GET /api/posts/:id/comments
// @desc    Get all comments for a post
// @access  Public
// ----------------------------------------------------------------
router.get('/:id/comments', async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.id })
            .populate('user', 'username')
            .sort({ createdAt: -1 });
        res.json(comments);
    } catch (error) {
        res.status(500).send('Server Error');
    }
});

// ----------------------------------------------------------------
// @route   POST /api/posts/:id/comments
// @desc    Create a new comment on a post
// @access  Private
// ----------------------------------------------------------------
router.post('/:id/comments', authMiddleware, async (req, res) => {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ msg: 'Post not found' });

        const newComment = new Comment({
            text: req.body.text,
            user: req.user.id,
            post: req.params.id,
        });

        const savedComment = await newComment.save();
        await savedComment.populate('user', 'username');
        res.status(201).json(savedComment);
    } catch (error) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;