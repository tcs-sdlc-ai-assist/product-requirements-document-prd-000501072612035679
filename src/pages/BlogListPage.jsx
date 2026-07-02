import { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  getBlogs,
  deleteBlog,
  getCurrentUserId,
  getCurrentUserRole,
  getUsers,
} from '../utils/index.js';
import Card from '../components/Card';
import Button from '../components/Button';
import EmptyState from '../components/EmptyState';
import Skeleton from '../components/Skeleton';
import ConfirmDialog from '../components/ConfirmDialog';

/* ───────────────────────────────────────────
   Inline SVG icons (24×24, currentColor, aria-hidden)
   ─────────────────────────────────────────── */

function IconEdit() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  );
}

function IconTrash() {
  return (
    <svg
      className="w-4 h-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <line x1="10" y1="11" x2="10" y2="17" />
      <line x1="14" y1="11" x2="14" y2="17" />
    </svg>
  );
}

function IconFileText() {
  return (
    <svg
      className="w-12 h-12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  );
}

/* ───────────────────────────────────────────
   Helpers
   ─────────────────────────────────────────── */

/**
 * Format an ISO date string to a readable locale date.
 *
 * @param {string} iso
 * @returns {string}
 */
function formatDate(iso) {
  try {
    return new Date(iso).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso;
  }
}

/**
 * Truncate body text to the first `max` characters, appending an ellipsis
 * when the text is longer.
 *
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
function excerpt(text, max = 200) {
  if (!text) return '';
  return text.length > max ? text.slice(0, max) + '…' : text;
}

/* ───────────────────────────────────────────
   BlogListPage
   ─────────────────────────────────────────── */

export default function BlogListPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [blogs, setBlogs] = useState([]);
  const [users, setUsers] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const currentUserId = getCurrentUserId();
  const currentUserRole = getCurrentUserRole();

  const loadData = useCallback(() => {
    setLoading(true);
    try {
      setBlogs(getBlogs());
      setUsers(getUsers());
    } catch (err) {
      console.error('BlogListPage loadData:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  /**
   * Resolve an authorId to a display username.
   *
   * @param {string} authorId
   * @returns {string}
   */
  const resolveAuthor = (authorId) => {
    const user = users.find((u) => u.id === authorId);
    return user ? user.username : 'Unknown';
  };

  /**
   * Check whether the current user can edit/delete a given post.
   *
   * @param {object} post
   * @returns {boolean}
   */
  const canModify = (post) => {
    return currentUserRole === 'admin' || post.authorId === currentUserId;
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError('');
    try {
      const result = await deleteBlog(deleteTarget.id);
      if (!result.success) {
        setDeleteError(result.error || 'Failed to delete post');
        return;
      }
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      setDeleteError('An unexpected error occurred');
      console.error('BlogListPage handleDelete:', err);
    }
  };

  /* ── Loading skeleton ── */

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Skeleton variant="title" className="w-32" />
          <Skeleton variant="button" className="w-40" />
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} padding="md">
              <div className="space-y-3">
                <Skeleton variant="title" className="w-3/4" />
                <Skeleton variant="text" className="w-full" />
                <Skeleton variant="text" className="w-5/6" />
                <div className="flex items-center gap-2 pt-2">
                  <Skeleton variant="avatar" width={24} height={24} />
                  <Skeleton variant="text" className="w-24" />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  /* ── Empty state ── */

  if (blogs.length === 0) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-foreground">Blogs</h1>
          <Button variant="primary" onClick={() => navigate('/blog/new')}>
            Write New Post
          </Button>
        </div>
        <Card padding="lg">
          <EmptyState
            icon={<IconFileText />}
            title="No posts yet"
            description="Start writing!"
            actionLabel="Write New Post"
            onAction={() => navigate('/blog/new')}
          />
        </Card>
      </div>
    );
  }

  /* ── Main render ── */

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground">Blogs</h1>
        <Button variant="primary" onClick={() => navigate('/blog/new')}>
          Write New Post
        </Button>
      </div>

      {/* Blog grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.map((post) => (
          <Card
            key={post.id}
            hoverable
            padding="md"
            onClick={() => navigate(`/blog/${post.id}`)}
          >
            <div className="flex flex-col h-full">
              {/* Title */}
              <h2 className="text-lg font-semibold text-foreground mb-2">
                {post.title}
              </h2>

              {/* Body excerpt */}
              <p className="text-sm text-muted line-clamp-3 mb-4 flex-1">
                {excerpt(post.body)}
              </p>

              {/* Author + date */}
              <div className="flex items-center justify-between text-sm text-muted">
                <span>{resolveAuthor(post.authorId)}</span>
                <span>{formatDate(post.createdAt)}</span>
              </div>

              {/* Action buttons (author or admin only) */}
              {canModify(post) && (
                <div
                  className="flex items-center gap-1 mt-3 pt-3 border-t border-border/50"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate(`/blog/${post.id}/edit`)}
                  >
                    <IconEdit />
                    <span className="ml-1.5">Edit</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-error hover:bg-error/10"
                    onClick={() => setDeleteTarget(post)}
                  >
                    <IconTrash />
                    <span className="ml-1.5">Delete</span>
                  </Button>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        isOpen={deleteTarget !== null}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError('');
        }}
        onConfirm={handleDelete}
        title="Delete Post"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
      />

      {/* Delete error */}
      {deleteError && (
        <p role="alert" className="text-sm text-error">
          {deleteError}
        </p>
      )}
    </div>
  );
}
