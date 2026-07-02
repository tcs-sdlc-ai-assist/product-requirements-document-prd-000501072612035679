import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  getBlogById,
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
import Avatar from '../components/Avatar';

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

function IconArrowLeft() {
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
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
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

/* ───────────────────────────────────────────
   BlogDetailPage
   ─────────────────────────────────────────── */

export default function BlogDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [post, setPost] = useState(null);
  const [author, setAuthor] = useState(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const currentUserId = getCurrentUserId();
  const currentUserRole = getCurrentUserRole();

  const loadPost = useCallback(() => {
    setLoading(true);
    try {
      const found = getBlogById(id);
      setPost(found);

      if (found) {
        const users = getUsers();
        const authorUser = users.find((u) => u.id === found.authorId);
        setAuthor(authorUser || null);
      } else {
        setAuthor(null);
      }
    } catch (err) {
      console.error('BlogDetailPage loadPost:', err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadPost();
  }, [loadPost]);

  const canModify =
    post &&
    (currentUserRole === 'admin' || post.authorId === currentUserId);

  const handleDelete = async () => {
    if (!post) return;
    setDeleteError('');
    try {
      const result = await deleteBlog(post.id);
      if (!result.success) {
        setDeleteError(result.error || 'Failed to delete post');
        return;
      }
      setDeleteOpen(false);
      navigate('/blogs');
    } catch (err) {
      setDeleteError('An unexpected error occurred');
      console.error('BlogDetailPage handleDelete:', err);
    }
  };

  /* ── Loading skeleton ── */

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton variant="text" className="w-32" />
        <Card padding="lg">
          <div className="space-y-4">
            <Skeleton variant="title" className="w-2/3" />
            <div className="flex items-center gap-3">
              <Skeleton variant="avatar" width={40} height={40} />
              <Skeleton variant="text" className="w-40" />
            </div>
            <Skeleton variant="text" className="w-full" />
            <Skeleton variant="text" className="w-full" />
            <Skeleton variant="text" className="w-3/4" />
          </div>
        </Card>
      </div>
    );
  }

  /* ── Not found ── */

  if (!post) {
    return (
      <EmptyState
        title="Post not found"
        description="The blog post you are looking for does not exist or has been removed."
        actionLabel="Back to Blogs"
        onAction={() => navigate('/blogs')}
      />
    );
  }

  /* ── Main render ── */

  const authorRole = author ? author.role : 'user';
  const authorName = author ? author.username : 'Unknown';

  return (
    <div className="space-y-6">
      {/* Back link */}
      <Link
        to="/blogs"
        className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-foreground transition-colors duration-200"
      >
        <IconArrowLeft />
        Back to Blogs
      </Link>

      {/* Post card */}
      <Card padding="lg">
        {/* Title */}
        <h1 className="text-3xl font-bold text-foreground mb-4">
          {post.title}
        </h1>

        {/* Author + date */}
        <div className="flex items-center gap-3 mb-6">
          <Avatar role={authorRole} size="sm" />
          <div>
            <p className="text-sm font-medium text-foreground">
              {authorName}
            </p>
            <p className="text-xs text-muted">{formatDate(post.createdAt)}</p>
          </div>
        </div>

        {/* Body */}
        <div className="text-foreground whitespace-pre-wrap leading-relaxed mt-6">
          {post.body}
        </div>

        {/* Action buttons (author or admin only) */}
        {canModify && (
          <div className="flex items-center gap-3 mt-8 pt-6 border-t border-border/50">
            <Button
              variant="secondary"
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
              onClick={() => setDeleteOpen(true)}
            >
              <IconTrash />
              <span className="ml-1.5">Delete</span>
            </Button>
          </div>
        )}
      </Card>

      {/* Delete confirm dialog */}
      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setDeleteError('');
        }}
        onConfirm={handleDelete}
        title="Delete Post"
        message={`Are you sure you want to delete "${post.title}"? This action cannot be undone.`}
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
