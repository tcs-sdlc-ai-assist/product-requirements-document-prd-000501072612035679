import { Link } from 'react-router-dom';

/**
 * Footer — simple site footer with links and copyright.
 *
 * @returns {JSX.Element}
 */
export default function Footer() {
  return (
    <footer className="bg-surface-raised border-t border-border py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Links */}
          <nav aria-label="Footer navigation" className="flex items-center gap-6">
            <Link
              to="#"
              className="text-sm text-muted hover:text-foreground transition-colors"
            >
              About
            </Link>
            <Link
              to="#"
              className="text-sm text-muted hover:text-foreground transition-colors"
            >
              Privacy
            </Link>
            <Link
              to="#"
              className="text-sm text-muted hover:text-foreground transition-colors"
            >
              Terms
            </Link>
          </nav>

          {/* Copyright */}
          <p className="text-sm text-muted">
            &copy; 2026 WriteSpace. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
