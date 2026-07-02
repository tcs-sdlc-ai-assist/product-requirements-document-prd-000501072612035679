import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  isAuthenticated,
  getCurrentUserRole,
  getBlogs,
  getUsers,
} from '../utils/index.js';
import Card from '../components/Card.jsx';
import Skeleton from '../components/Skeleton.jsx';
import EmptyState from '../components/EmptyState.jsx';

/* ───────────────────────────────────────────
   Inline SVG icons (24×24, currentColor, aria-hidden)
   ─────────────────────────────────────────── */

function IconPen() {
  return (
    <svg
      className="w-8 h-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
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
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

function IconZap() {
  return (
    <svg
      className="w-8 h-8"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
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
   Feature card data (static)
   ─────────────────────────────────────────── */

const FEATURES = [
  {
    icon: <IconPen />,
    title: 'Write Freely',
    description:
      'Create and manage your blog posts with a clean, distraction-free editor. Your words, your way.',
  },
  {
    icon: <IconShield />,
    title: 'Private & Local',
    description:
      'All your data stays on your device. No servers, no tracking, complete privacy.',
  },
  {
    icon: <IconZap />,
    title: 'Instant & Fast',
    description:
      'Lightning-fast page loads and instant navigation. Built for speed on every device.',
  },
];

/* ───────────────────────────────────────────
   LandingPage
   ─────────────────────────────────────────── */

export default function LandingPage() {
  const navigate = useNavigate();
  const authenticated = isAuthenticated();
  const role = getCurrentUserRole();

  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      setPosts(getBlogs().slice(0, 3));
      setUsers(getUsers());
    } catch (err) {
      console.error('LandingPage loadData:', err);
    } finally {
      setLoading(false);
    }
  }, []);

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
   * Handle post card click — auth-gated navigation.
   *
   * @param {string} postId
   */
  const handlePostClick = (postId) => {
    if (authenticated) {
      navigate(`/blog/${postId}`);
    } else {
      navigate('/login');
    }
  };

  /* ── CTA destination helpers ── */

  const primaryCta = authenticated
    ? { to: role === 'admin' ? '/admin' : '/blogs', label: 'Go to Dashboard' }
    : { to: '/register', label: 'Start Writing' };

  const secondaryCta = authenticated
    ? { to: '/blogs', label: 'My Blogs' }
    : { to: '/blogs', label: 'Explore Blogs' };

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-8">
      {/* ═══════════════════════════════════════
          Hero Section
          ═══════════════════════════════════════ */}
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-secondary-600 min-h-[80vh] flex items-center justify-center">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold text-white">
            WriteSpace
          </h1>
          <p className="text-xl text-white/80 mt-4">
            Your thoughts, your space. Write freely, privately, instantly.
          </p>
          <div className="flex flex-wrap gap-4 mt-8 justify-center">
            <Link
              to={primaryCta.to}
              className="inline-flex items-center justify-center rounded-full font-medium px-7 py-3.5 text-lg gap-2.5 bg-white text-primary-700 shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-700"
            >
              {primaryCta.label}
            </Link>
            <Link
              to={secondaryCta.to}
              className="inline-flex items-center justify-center rounded-full font-medium px-7 py-3.5 text-lg gap-2.5 border border-white/30 text-white hover:bg-white/10 backdrop-blur transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-primary-700"
            >
              {secondaryCta.label}
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          Features Section
          ═══════════════════════════════════════ */}
      <section className="py-24 px-4 max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-16">
          Why WriteSpace?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {FEATURES.map((feature, idx) => (
            <Card key={idx} padding="lg">
              {/* Gradient accent top border */}
              <div className="h-1 bg-gradient-to-r from-primary-500 to-secondary-500 rounded-t-2xl" />

              {/* Icon in colored circle */}
              <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-4 mt-6">
                {feature.icon}
              </div>

              <h3 className="text-xl font-semibold">
                {feature.title}
              </h3>
              <p className="text-muted mt-2">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════
          Latest Posts Preview
          ═══════════════════════════════════════ */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="bg-surface-raised/50 rounded-3xl py-16 px-4 sm:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">
            Latest Posts
          </h2>

          {/* ── Loading skeleton ── */}
          {loading && (
            <div className="grid md:grid-cols-3 gap-6">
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
          )}

          {/* ── Empty state ── */}
          {!loading && posts.length === 0 && (
            <EmptyState
              title="No posts yet"
              description="Be the first to write!"
              actionLabel="Start Writing"
              onAction={() => navigate('/register')}
            />
          )}

          {/* ── Post cards ── */}
          {!loading && posts.length > 0 && (
            <div className="grid md:grid-cols-3 gap-6">
              {posts.map((post) => (
                <Card
                  key={post.id}
                  hoverable
                  padding="md"
                  onClick={() => handlePostClick(post.id)}
                >
                  <h3 className="text-lg font-semibold mb-2">
                    {post.title}
                  </h3>
                  <p className="text-muted text-sm line-clamp-3 mb-4">
                    {post.body.slice(0, 150) + '...'}
                  </p>
                  <div className="text-xs text-muted mt-2">
                    {resolveAuthor(post.authorId)} &middot;{' '}
                    {formatDate(post.createdAt)}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
