import PropTypes from 'prop-types';

/**
 * Card — rounded-2xl (16px), soft layered shadow, bg-surface, border.
 * Hoverable variant lifts with deeper shadow on hover.
 *
 * @param {React.ReactNode} children - card content
 * @param {string} className - additional classes
 * @param {boolean} hoverable - enable hover lift effect
 * @param {function} onClick - click handler (makes card interactive)
 * @param {'none'|'sm'|'md'|'lg'} padding - padding preset
 */
function Card({
  children,
  className = '',
  hoverable = false,
  onClick,
  padding = 'md',
}) {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  const hoverClasses = hoverable
    ? 'hover:shadow-lg hover:-translate-y-0.5 cursor-pointer'
    : '';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      onClick={onClick}
      className={`
        rounded-2xl shadow-md bg-surface border border-border/50
        transition-all duration-200 ease-out
        ${hoverClasses}
        ${paddingClasses[padding]}
        ${className}
      `.replace(/\s+/g, ' ').trim()}
    >
      {children}
    </Tag>
  );
}

Card.propTypes = {
  children: PropTypes.node,
  className: PropTypes.string,
  hoverable: PropTypes.bool,
  onClick: PropTypes.func,
  padding: PropTypes.oneOf(['none', 'sm', 'md', 'lg']),
};

export default Card;
