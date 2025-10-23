import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import apiClient from '../api/axios';
import { useAuth } from '../context/AuthContext';
import '../styles/AdminDashboard.css';

const AdminDashboard = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { auth } = useAuth();

  // Fetch all posts including drafts
  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await apiClient.get('/api/posts/all', {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      setPosts(data);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
      setError('Failed to load posts. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  // Delete post handler
  const handleDelete = async (postId) => {
    if (!window.confirm('Are you sure you want to delete this post permanently?')) return;

    try {
      await apiClient.delete(`/api/posts/${postId}`, {
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      fetchPosts(); // Refresh the list
    } catch (err) {
      console.error('Failed to delete post:', err);
      alert('Failed to delete the post. Please try again.');
    }
  };

  // Render table content
  const renderContent = () => {
    if (loading) return <div className="loading-indicator">Loading posts...</div>;
    if (error) return <div className="error-message">{error}</div>;
    if (posts.length === 0)
      return (
        <div className="empty-state">
          <h2>No posts found.</h2>
          <p>Get started by creating your first blog post!</p>
        </div>
      );

    return (
      <div className="posts-table-wrapper">
        <table className="posts-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post._id}>
                <td data-label="Title">
                  {post.title}{' '}
                  {post.status === 'draft' && <span className="draft-badge">Draft</span>}
                </td>
                <td data-label="Author">{post.user?.username || 'N/A'}</td>
                <td data-label="Status">{post.status}</td>
                <td data-label="Created At">
                  {new Date(post.createdAt).toLocaleString('en-IN')}
                </td>
                <td data-label="Actions" className="action-buttons">
                  <Link to={`/admin/edit-post/${post._id}`} className="edit-btn">
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(post._id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <Link to="/admin/create-post" className="create-post-btn">
          Create New Post
        </Link>
      </header>
      <main className="dashboard-content">{renderContent()}</main>
    </div>
  );
};

export default AdminDashboard;
