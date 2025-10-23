import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import apiClient from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PostForm from '../components/PostForm';

const EditPost = () => {
  const { id } = useParams(); // Get post ID from URL
  const navigate = useNavigate();
  const { auth } = useAuth();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch existing post data when component mounts
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const { data } = await apiClient.get(`/api/posts/${id}`);
        setPost(data);
      } catch (error) {
        console.error('Failed to fetch post:', error);
        toast.error('Could not load the post for editing.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id]);

  // Handle updating post (for both publish and draft)
  const handleUpdate = async (updatedData, status) => {
    if (!auth?.token) {
      toast.error('You must be logged in to update a post.');
      return;
    }

    try {
      const config = {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      };

      // Include the status along with updated data
      await apiClient.put(`/api/posts/${id}`, { ...updatedData, status }, config);

      toast.success(status === 'published' ? 'Post updated successfully!' : 'Draft updated successfully!');
      navigate('/admin/dashboard');
    } catch (error) {
      console.error('Failed to update post:', error);
      toast.error(error.response?.data?.message || 'Failed to update post.');
    }
  };

  if (loading) {
    return <div>Loading editor...</div>;
  }

  if (!post) {
    return <div>Post not found.</div>;
  }

  return (
    <PostForm
      // Publish post
      onSubmit={(postData) => handleUpdate(postData, 'published')}
      
      // Save as draft
      onSaveDraft={(postData) => handleUpdate(postData, 'draft')}

      initialData={post}
      isEditing={true}
    />
  );
};

export default EditPost;
