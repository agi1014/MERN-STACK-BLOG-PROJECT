const mongoose = require('mongoose');

const postSchema = new mongoose.Schema(
  {
    // Reference to the user who created the post
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: 'User',
    },

    // Post title
    title: {
      type: String,
      required: true,
      trim: true,
    },

    // Rich text or plain content
    content: {
      type: String,
      required: true,
    },

    // Array of user IDs who liked the post
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],

    // Post status (draft or published)
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'published',
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt fields
  }
);

// Export the model
const Post = mongoose.model('Post', postSchema);

module.exports = Post;
