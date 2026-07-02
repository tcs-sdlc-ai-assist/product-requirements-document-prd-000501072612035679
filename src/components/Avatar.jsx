import PropTypes from 'prop-types';

/* ───────────────────────────────────────────
   Avatar — role-distinct static JSX avatars
   ─────────────────────────────────────────── */

/**
 * Crown icon for admin avatars.
 *
 * @returns {JSX.Element}
 */
function CrownIcon() {
  return (
    <svg
      className="w-full h-full"
      viewBox="0 0 24 24"
      fill="currentColor"
      stroke="none"
      aria-hidden="true"
    >
      <path d="M2 19h20v3H2v-3zM3.7 8.3l3.3 4 5-7 5 7 3.3-4 1.7 8.7H2L3.7 8.3z" />
    </svg>
  );
}

/**
 * Book icon for user avatars.
 *
 * @returns {JSX.Element}
 */
function BookIcon() {
  return (
    <svg
      className="w-full h-full"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
      <line x1="8" y1="7" x2="16" y2="7" />
      <line x1="8" y1="11" x2="14" y2="11" />
    </svg>
  );
}

/* ── Size map ── */

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-10 h-10',
  lg: 'w-14 h-14',
};

const iconSizeClasses = {
  sm: 'w-4 h-4',
  md: 'w-5 h-5',
  lg: 'w-7 h-7',
};

/* ── Role → visual treatment ── */

const roleConfig = {
  admin: {
    bg: 'bg-gradient-to-br from-amber-400 to-amber-600',
    iconColor: 'text-white',
    Icon: CrownIcon,
  },
  user: {
    bg: 'bg-surface-raised',
    iconColor: 'text-muted',
    Icon: BookIcon,
  },
};

/**
 * Avatar — a role-distinct, static circular avatar with an inline SVG icon.
 *
 * Admin avatars use a gold/amber gradient with a crown icon.
 * User avatars use a muted surface background with a book icon.
 *
 * @param {{ role: 'admin' | 'user', size?: 'sm' | 'md' | 'lg', className?: string }} props
 * @returns {JSX.Element}
 */
export default function Avatar({ role, size, className }) {
  const config = roleConfig[role] || roleConfig.user;
  const Icon = config.Icon;
  const sz = size || 'md';

  return (
    <div
      className={`
        ${sizeClasses[sz] || sizeClasses.md}
        ${config.bg}
        rounded-full flex items-center justify-center shrink-0
        ${className || ''}
      `.trim()}
      aria-label={`${role} avatar`}
      role="img"
    >
      <span className={`${iconSizeClasses[sz] || iconSizeClasses.md} ${config.iconColor}`}>
        <Icon />
      </span>
    </div>
  );
}

Avatar.propTypes = {
  role: PropTypes.oneOf(['admin', 'user']).isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
  className: PropTypes.string,
};
