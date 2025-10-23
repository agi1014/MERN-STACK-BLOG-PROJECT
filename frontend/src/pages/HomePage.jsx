import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DOMPurify from 'dompurify'; // Import for sanitizing HTML
import apiClient from '../api/axios';
import '../styles/HomePage.css';

const HomePage = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all posts
  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data } = await apiClient.get('/api/posts');
        // Sort posts by creation date (newest first)
        const sortedPosts = data.sort(
          (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
        );
        setPosts(sortedPosts);
      } catch (err) {
        console.error('Failed to fetch posts', err);
        setError('Could not load articles. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  // Sanitize content before rendering
  const createMarkup = (html) => {
    return { __html: DOMPurify.sanitize(html) };
  };

  // Render posts conditionally
  const renderPosts = () => {
    if (loading) {
      return <div className="status-message">Loading posts...</div>;
    }

    if (error) {
      return <div className="status-message error">{error}</div>;
    }

    if (posts.length === 0) {
      return (
        <div className="status-message">
          <h2>Nothing to see here yet.</h2>
          <p>Check back soon for new articles!</p>
        </div>
      );
    }

    return (
      <div className="posts-grid">
        {posts.map((post) => (
          <div key={post._id} className="post-card">
            <div className="card-content">
              <p className="card-meta">
                <span>By {post.user?.username || 'Unknown Author'}</span>
                <span> • </span>
                <span>
                  {new Date(post.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </p>

              <h2 className="card-title">{post.title}</h2>

              {/* ✅ Render sanitized HTML preview */}
              <div
                className="card-excerpt"
                dangerouslySetInnerHTML={createMarkup(
                  post.content.length > 150
                    ? post.content.substring(0, 150) + '...'
                    : post.content
                )}
              ></div>

              <Link to={`/post/${post._id}`} className="read-more-link">
                Read More →
              </Link>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="homepage-container">
      <header className="hero-section">
        <h1 className="hero-title">Welcome to MyBlog</h1>
        <p className="hero-subtitle">
          Exploring ideas, technology, and everything in between.
        </p>
      </header>

      <main className="main-content">{renderPosts()}</main>

      <footer className="footer">
        <p>&copy; {new Date().getFullYear()} MyBlog. All Rights Reserved.</p>
      </footer>
    </div>
  );
};

export default HomePage;
