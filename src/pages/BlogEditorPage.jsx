import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { createBlog, editBlog, getBlogById } from '../utils/index.js';
import Card from '../components/Card';
import Button from '../components/Button';
import FormField from '../components/FormField';
import Alert from '../components/Alert';

/* ───────────────────────────────────────────
   BlogEditorPage
   ─────────────────────────────────────────── */

export default function BlogEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const isEditMode = Boolean(id);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  /* ── Load existing post in edit mode ── */

  const loadPost = useCallback(() => {
    if (!isEditMode) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const post = getBlogById(id);
      if (post) {
        setTitle(post.title);
        setBody(post.body);
      } else {
        setError('Post not found');
      }
    } catch (err) {
      console.error('BlogEditorPage loadPost:', err);
      setError('Failed to load post');
    } finally {
      setLoading(false);
    }
  }, [id, isEditMode]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  /* ── Validation ── */

  const titleError =
    title.length > 100 ? 'Title must be 100 characters or fewer' : '';

  const bodyError =
    body.length > 5000 ? 'Body must be 5000 characters or fewer' : '';

  const canSubmit =
    title.trim().length > 0 &&
    body.trim().length > 0 &&
    !titleError &&
    !bodyError &&
    !saving;

  /* ── Submit ── */

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!canSubmit) return;

    setSaving(true);
    try {
      let result;
      if (isEditMode) {
        result = await editBlog(id, title, body);
      } else {
        result = await createBlog(title, body);
      }

      if (!result.success) {
        setError(result.error || 'Failed to save post');
        setSaving(false);
        return;
      }

      navigate(`/blog/${result.blog.id}`);
    } catch (err) {
      setError('An unexpected error occurred');
      console.error('BlogEditorPage handleSubmit:', err);
      setSaving(false);
    }
  };

  /* ── Cancel ── */

  const handleCancel = () => {
    if (isEditMode) {
      navigate(`/blog/${id}`);
    } else {
      navigate('/blogs');
    }
  };

  /* ── Loading state (edit mode only) ── */

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="h-8 w-32 bg-surface-raised rounded animate-pulse" />
        <Card padding="lg">
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="h-4 w-16 bg-surface-raised rounded animate-pulse" />
              <div className="h-10 w-full bg-surface-raised rounded animate-pulse" />
            </div>
            <div className="space-y-2">
              <div className="h-4 w-16 bg-surface-raised rounded animate-pulse" />
              <div className="h-48 w-full bg-surface-raised rounded animate-pulse" />
            </div>
          </div>
        </Card>
      </div>
    );
  }

  /* ── Main render ── */

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Page heading */}
      <h1 className="text-3xl font-bold text-foreground">
        {isEditMode ? 'Edit Post' : 'New Post'}
      </h1>

      {/* Error alert */}
      {error && (
        <Alert variant="error" message={error} dismissible onDismiss={() => setError('')} />
      )}

      {/* Form */}
      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-6" noValidate>
          {/* Title */}
          <FormField
            label="Title"
            name="title"
            required
            error={titleError}
            helper={`${title.length}/100`}
          >
            {({ id, ...inputProps }) => (
              <input
                id={id}
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={100}
                placeholder="Enter post title"
                {...inputProps}
              />
            )}
          </FormField>

          {/* Body */}
          <FormField
            label="Body"
            name="body"
            required
            error={bodyError}
            helper={`${body.length}/5000`}
          >
            {({ id, ...inputProps }) => (
              <textarea
                id={id}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                maxLength={5000}
                rows={12}
                placeholder="Write your post content…"
                {...inputProps}
              />
            )}
          </FormField>

          {/* Action buttons */}
          <div className="flex items-center gap-3 pt-2">
            <Button
              type="submit"
              variant="primary"
              loading={saving}
              disabled={!canSubmit}
            >
              Save Post
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
