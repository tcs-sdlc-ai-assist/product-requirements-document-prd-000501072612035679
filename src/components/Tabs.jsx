import PropTypes from 'prop-types';

/* ───────────────────────────────────────────
   Tabs — horizontal tab bar
   ─────────────────────────────────────────── */

/**
 * Tabs — a horizontal tab bar with brand-tinted active state.
 *
 * Each tab renders as a button with `text-sm font-medium px-4 py-2`.
 * The active tab gets a brand-tinted background (`bg-primary-500/10`),
 * primary text color, and a bottom border accent. Inactive tabs show
 * muted text that lightens on hover.
 *
 * @param {{
 *   tabs: { id: string, label: string }[],
 *   activeTab: string,
 *   onChange: (id: string) => void,
 *   className?: string,
 * }} props
 * @returns {JSX.Element}
 */
export default function Tabs({ tabs, activeTab, onChange, className }) {
  return (
    <div
      role="tablist"
      className={`flex border-b border-border ${className || ''}`.trim()}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={`
              relative text-sm font-medium px-4 py-2
              transition-colors
              ${
                isActive
                  ? 'text-primary bg-primary-500/10'
                  : 'text-muted hover:text-foreground hover:bg-surface'
              }
            `.trim()}
          >
            {tab.label}
            {isActive && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-500 rounded-full" />
            )}
          </button>
        );
      })}
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ).isRequired,
  activeTab: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  className: PropTypes.string,
};
