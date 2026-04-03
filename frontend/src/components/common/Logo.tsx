import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

interface LogoProps {
    className?: string;
    size?: number;
    showText?: boolean;
    isAdmin?: boolean;
    isAuth?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
    className = '',
    size = 32,
    showText = true,
    isAdmin = false,
    isAuth = false,
}) => {
    // scale font size based on height
    const fontSize = Math.round(size * 0.55);
    const iconSize = Math.round(size * 0.6);

    return (
        <Link
            to={isAdmin ? '/admin' : '/'}
            className={`
                inline-flex items-center gap-2 select-none
                transition-all duration-200 ease-in-out
                hover:opacity-85 cursor-pointer
                focus-visible:outline-none focus-visible:ring-2
                focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2
                rounded-md
                ${isAuth ? 'flex-col justify-center' : ''}
                ${className}
            `}
            aria-label="EShopping Home"
            draggable={false}
        >
            {/* ── Icon mark ──────────────────────────────────────── */}
            <div
                style={{
                    width: `${size}px`,
                    height: `${size}px`,
                    background: 'var(--accent)',
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#fff',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(249,115,22,0.2)',
                }}
            >
                <ShoppingBag size={iconSize} />
            </div>

            {/* ── Text Wordmark ───────────────────────────────────── */}
            {showText && (
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                    <span
                        style={{
                            fontSize: `${fontSize}px`,
                            fontWeight: 800,
                            color: 'var(--text-primary)',
                            letterSpacing: '-0.02em',
                        }}
                    >
                        E<span style={{ color: 'var(--accent)' }}>Shopping</span>
                    </span>
                    {isAdmin && (
                        <span
                            style={{
                                fontSize: '10px',
                                fontWeight: 700,
                                color: 'var(--text-muted)',
                                textTransform: 'uppercase',
                                letterSpacing: '0.05em',
                                marginTop: '2px',
                            }}
                        >
                            Admin Portal
                        </span>
                    )}
                </div>
            )}
        </Link>
    );
};
