import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import DOMPurify from 'dompurify'; // ✅ Import DOMPurify
import apiClient from '../api/axios';
import { useAuth } from '../context/AuthContext';
import '../styles/PostDetailPage.css';

const PostDetailPage = () => {
  const { id } = useParams();
  const { auth } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch post and comments data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [postRes, commentsRes] = await Promise.all([
          apiClient.get(`/api/posts/${id}`),
          apiClient.get(`/api/posts/${id}/comments`),
        ]);
        setPost(postRes.data);
        setComments(commentsRes.data);
      } catch (err) {
        console.error('Failed to fetch post details:', err);
        setError('Could not load the post. It may not exist.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Like handler
  const handleLike = async () => {
    if (!auth?.token) {
      toast.error('You must be logged in to like a post.');
      return;
    }
    try {
      const config = { headers: { Authorization: `Bearer ${auth.token}` } };
      const { data } = await apiClient.put(`/api/posts/${id}/like`, {}, config);
      setPost(data);
    } catch (error) {
      console.error('Failed to like post:', error);
      toast.error('Failed to update like status.');
    }
  };

  // Comment submission handler
  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim() || !auth) return;
    try {
      const config = { headers: { Authorization: `Bearer ${auth.token}` } };
      const { data: savedComment } = await apiClient.post(
        `/api/posts/${id}/comments`,
        { text: newComment },
        config
      );
      setComments([savedComment, ...comments]);
      setNewComment('');
    } catch (error) {
      console.error('Failed to add comment:', error);
      toast.error('Failed to submit comment.');
    }
  };

  // Loading and error states
  if (loading) return <div className="status-container">Loading post...</div>;
  if (error) return <div className="status-container error">{error}</div>;
  if (!post) return <div className="status-container">Post not found.</div>;

  const isLiked = post.likes.includes(auth?.user?._id);

  // ✅ Sanitize HTML before rendering
  const createMarkup = (html) => {
    return { __html: DOMPurify.sanitize(html) };
  };

  return (
    <div className="post-detail-container">
      <article className="post-article">
        <header className="post-header">
          <h1 className="post-title">{post.title}</h1>
          <p className="post-meta">
            By <strong>{post.user?.username || 'Unknown'}</strong> on{' '}
            {new Date(post.createdAt).toLocaleDateString('en-IN', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </header>

        {/* ✅ Safe rendering of rich text content */}
        <div
          className="post-content"
          dangerouslySetInnerHTML={createMarkup(post.content)}
        ></div>
      </article>

      {/* ❤️ Like Button */}
      <div className="post-interactions">
        <button
          onClick={handleLike}
          className={`like-button ${isLiked ? 'liked' : ''}`}
        >
          ❤️ {isLiked ? 'Liked' : 'Like'} ({post.likes.length})
        </button>
      </div>

      {/* 💬 Comments Section */}
      <section className="comment-section">
        <h2 className="comment-heading">Comments ({comments.length})</h2>
        {auth ? (
          <form onSubmit={handleCommentSubmit} className="comment-form">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Join the discussion..."
              rows="4"
              required
            ></textarea>
            <button type="submit" className="submit-comment-btn">
              Post Comment
            </button>
          </form>
        ) : (
          <p className="login-prompt">
            Please <Link to="/login">log in</Link> or{' '}
            <Link to="/register">register</Link> to leave a comment.
          </p>
        )}

        {/* Comment List */}
        <div className="comment-list">
          {comments.length > 0 ? (
            comments.map((comment) => (
              <div key={comment._id} className="comment-item">
                <div className="comment-author">
                  <strong>{comment.user?.username || 'User'}</strong>
                  <span className="comment-date">
                    {new Date(comment.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="comment-text">{comment.text}</p>
              </div>
            ))
          ) : (
            <p>No comments yet. Be the first to share your thoughts!</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default PostDetailPage;
