import { useState, useEffect } from 'react';
import RichTextEditor from './RichTextEditor'; // Import our editor component
import '../styles/forms.css';

const PostForm = ({ onSubmit, onSaveDraft, initialData, isEditing = false }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  // Load initial data if editing
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setContent(initialData.content || '');
    }
  }, [initialData]);

  // Handle publish / update
  const handlePublish = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert('Title and content cannot be empty.');
      return;
    }
    onSubmit({ title, content, status: 'published' }); // Publish post
  };

  // Handle saving as draft
  const handleDraft = (e) => {
    e.preventDefault();
    if (!title.trim() && !content.trim()) {
      alert('Cannot save an empty draft.');
      return;
    }
    onSaveDraft({ title, content, status: 'draft' }); // Save as draft
  };

  return (
    <div className="form-container">
      <h2 className="form-title">{isEditing ? 'Edit Post' : 'Create New Post'}</h2>
      <form> {/* We'll handle submission via buttons */}
        {/* Title Input */}
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            type="text"
            placeholder="Enter your post title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Content Editor */}
        <div className="form-group">
          <label htmlFor="content">Content</label>
          <RichTextEditor
            content={content}
            onChange={setContent}
          />
        </div>

        {/* Buttons: Save Draft and Publish/Update */}
        <div className="form-buttons-container">
          <button
            type="button"
            onClick={handleDraft}
            className="form-button secondary"
          >
            Save Draft
          </button>

          <button
            type="button"
            onClick={handlePublish}
            className="form-button"
          >
            {isEditing ? 'Update Post' : 'Publish'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostForm;
