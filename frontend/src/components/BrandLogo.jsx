// Identité visuelle DAKAR DRIVE — double D incliné (symbole 2D original).
// Un seul composant source pour Navbar, Footer, Admin et barre d'installation PWA.

const Mark = ({ size = 32, className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 64 64"
    width={size}
    height={size}
    className={`shrink-0 ${className}`}
    aria-hidden="true"
    focusable="false"
  >
    <path
      d="M24 14 H32 C43.5 14 52 21.6 52 32 C52 42.4 43.5 50 32 50 H17 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinejoin="round"
    />
    <path
      d="M30.5 24 H33 C38 24 41.5 27.2 41.5 32 C41.5 36.8 38 40 33 40 H27.4 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="3.5"
      strokeLinejoin="round"
    />
  </svg>
);

export const BrandMark = Mark;

const BrandLogo = ({
  size = 30,
  className = '',
  tone = 'dark',
  compact = false,
  showWordmark = true,
  markClassName = 'text-accent',
}) => {
  const lettersClass =
    tone === 'light'
      ? 'font-display leading-none tracking-[0.14em] text-bg'
      : 'font-display leading-none tracking-[0.14em] text-ivory';
  const textSize = size >= 44 ? 'text-2xl' : size >= 34 ? 'text-xl' : 'text-lg';

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Mark size={size} className={markClassName} />
      {showWordmark && !compact && (
        <span className={`${lettersClass} ${textSize}`}>
          DAKAR<span className="text-accent"> DRIVE</span>
        </span>
      )}
      {showWordmark && compact && (
        <span className={`font-display leading-[0.95] tracking-[0.12em] ${tone === 'light' ? 'text-bg' : 'text-ivory'}`}>
          <span className="block text-sm">DAKAR</span>
          <span className="block text-sm text-accent">DRIVE</span>
        </span>
      )}
    </span>
  );
};

export default BrandLogo;
