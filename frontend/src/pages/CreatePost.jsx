import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import apiClient from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PostForm from '../components/PostForm'; // Reusable form component

const CreatePost = () => {
  const navigate = useNavigate();
  const { auth } = useAuth();

  // Central function to handle both publishing and saving drafts
  const submitPost = async (postData, status) => {
    if (!auth?.token) {
      toast.error('You must be logged in to create a post.');
      return;
    }

    try {
      const config = {
        headers: { Authorization: `Bearer ${auth.token}` },
      };

      // Send post data along with status (published or draft)
      const response = await apiClient.post('/api/posts', { ...postData, status }, config);

      if (status === 'published') {
        toast.success('Post published successfully!');
      } else {
        toast.success('Draft saved successfully!');
      }

      // Redirect to admin dashboard after creation
      navigate('/admin/dashboard');
    } catch (error) {
      console.error('Failed to create post:', error);
      toast.error(error.response?.data?.message || 'An error occurred while creating the post.');
    }
  };

  return (
    <PostForm
      // Publish post when the main button is clicked
      onSubmit={(postData) => submitPost(postData, 'published')}

      // Save draft when the secondary button is clicked
      onSaveDraft={(postData) => submitPost(postData, 'draft')}

      isEditing={false} // Not editing, creating a new post
    />
  );
};

export default CreatePost;
