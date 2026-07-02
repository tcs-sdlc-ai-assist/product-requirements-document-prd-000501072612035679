import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getUsers, getBlogs, deleteBlog } from '../utils/index.js';
import Card from '../components/Card';
import Button from '../components/Button';
import Skeleton from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import ConfirmDialog from '../components/ConfirmDialog';
import StatusBadge from '../components/StatusBadge';

/* ───────────────────────────────────────────
   Inline SVG icons (24×24, currentColor, aria-hidden)
   ─────────────────────────────────────────── */

function IconUsers() {
  return (
    <svg
      className="w-8 h-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function IconFileText() {
  return (
    <svg
      className="w-8 h-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  );
}

function IconShield() {
  return (
    <svg
      className="w-8 h-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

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

/* ───────────────────────────────────────────
   Stat card gradient accent classes
   ─────────────────────────────────────────── */

const statAccents = {
  users: 'from-primary-600 to-primary-400',
  posts: 'from-secondary-500 to-secondary-300',
  role: 'from-emerald-500 to-teal-400',
};

/* ───────────────────────────────────────────
   AdminDashboardPage
   ─────────────────────────────────────────── */

export default function AdminDashboardPage() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteError, setDeleteError] = useState('');

  const loadData = useCallback(() => {
    setLoading(true);
    try {
      setUsers(getUsers());
      setBlogs(getBlogs());
    } catch (err) {
      console.error('AdminDashboardPage loadData:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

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
      console.error('AdminDashboardPage handleDelete:', err);
    }
  };

  const recentPosts = blogs.slice(0, 5);

  const resolveAuthor = (authorId) => {
    const user = users.find((u) => u.id === authorId);
    return user ? user.username : 'Unknown';
  };

  const formatDate = (iso) => {
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  /* ── Loading skeleton ── */

  if (loading) {
    return (
      <div className="space-y-8">
        <Skeleton variant="title" className="w-64 mb-2" />

        {/* Stat cards skeleton */}
        <div className="grid md:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <Card key={i} padding="md">
              <div className="flex items-center gap-4">
                <Skeleton variant="avatar" width={48} height={48} />
                <div className="flex-1 space-y-2">
                  <Skeleton variant="title" className="w-16" />
                  <Skeleton variant="text" className="w-24" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Quick actions skeleton */}
        <Skeleton variant="title" className="w-40 mt-8" />
        <div className="flex gap-3 mt-4">
          <Skeleton variant="button" />
          <Skeleton variant="button" />
          <Skeleton variant="button" />
        </div>

        {/* Recent posts skeleton */}
        <Skeleton variant="title" className="w-40 mt-8" />
        <div className="space-y-3 mt-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} variant="card" className="h-16" />
          ))}
        </div>
      </div>
    );
  }

  /* ── Main render ── */

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>

      {/* Stat cards */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Total Users */}
        <Card padding="md">
          <div className="flex items-center gap-4">
            <div
              className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${statAccents.users} flex items-center justify-center text-white`}
            >
              <IconUsers />
            </div>
            <div>
              <p className="text-4xl font-bold text-foreground">
                {users.length}
              </p>
              <p className="text-sm text-muted">Total Users</p>
            </div>
          </div>
        </Card>

        {/* Total Posts */}
        <Card padding="md">
          <div className="flex items-center gap-4">
            <div
              className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${statAccents.posts} flex items-center justify-center text-white`}
            >
              <IconFileText />
            </div>
            <div>
              <p className="text-4xl font-bold text-foreground">
                {blogs.length}
              </p>
              <p className="text-sm text-muted">Total Posts</p>
            </div>
          </div>
        </Card>

        {/* Your Role */}
        <Card padding="md">
          <div className="flex items-center gap-4">
            <div
              className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${statAccents.role} flex items-center justify-center text-white`}
            >
              <IconShield />
            </div>
            <div>
              <p className="text-4xl font-bold text-foreground">
                Administrator
              </p>
              <p className="text-sm text-muted">Your Role</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
          Quick Actions
        </h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="primary" onClick={() => navigate('/users')}>
            Manage Users
          </Button>
          <Button variant="secondary" onClick={() => navigate('/blogs')}>
            View All Posts
          </Button>
          <Button variant="secondary" onClick={() => navigate('/blog/new')}>
            Write New Post
          </Button>
        </div>
      </div>

      {/* Recent Posts */}
      <div>
        <h2 className="text-xl font-semibold text-foreground mt-8 mb-4">
          Recent Posts
        </h2>

        {recentPosts.length === 0 ? (
          <Card padding="lg">
            <EmptyState
              icon={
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
              }
              title="No posts yet"
              description="Start writing!"
              actionLabel="Write New Post"
              onAction={() => navigate('/blog/new')}
            />
          </Card>
        ) : (
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/50">
                    <th
                      scope="col"
                      className="text-left px-6 py-3 font-medium text-muted"
                    >
                      Title
                    </th>
                    <th
                      scope="col"
                      className="text-left px-6 py-3 font-medium text-muted"
                    >
                      Author
                    </th>
                    <th
                      scope="col"
                      className="text-left px-6 py-3 font-medium text-muted"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="text-right px-6 py-3 font-medium text-muted"
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/30">
                  {recentPosts.map((post) => (
                    <tr
                      key={post.id}
                      className="hover:bg-surface-raised/50 transition-colors cursor-pointer"
                      onClick={() => navigate(`/blog/${post.id}`)}
                    >
                      <td className="px-6 py-3">
                        <p className="font-medium text-foreground truncate max-w-[240px]">
                          {post.title}
                        </p>
                      </td>
                      <td className="px-6 py-3">
                        <span className="text-muted">
                          {resolveAuthor(post.authorId)}
                        </span>
                      </td>
                      <td className="px-6 py-3">
                        <span className="text-muted">
                          {formatDate(post.createdAt)}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div
                          className="flex items-center justify-end gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/blog/${post.id}/edit`)}
                          >
                            <IconEdit />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-error hover:bg-error/10"
                            onClick={() => setDeleteTarget(post)}
                          >
                            <IconTrash />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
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
        <div className="mt-4">
          <p role="alert" className="text-sm text-error">
            {deleteError}
          </p>
        </div>
      )}
    </div>
  );
}
