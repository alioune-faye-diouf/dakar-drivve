// Symbole de marque DAKAR DRIVE : silhouette de berline premium dorée.
// Même dessin que le favicon (public/favicon.svg), sans le fond, pour le logo.
const CarMark = ({ className = '', size = 28 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="7 18 50 29"
    width={size}
    height={size}
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    <path
      fill="currentColor"
      d="M8.5 38.8c0-2.4 1.7-4 4.1-4.4l6.6-1c2.2-4.2 5.2-7.5 9.2-9.4 1.5-.7 3.1-1 4.8-1h6.6c2.3 0 4.3.9 6 2.5l4.6 4.3 4.5.8c2.8.5 4.6 2.3 4.6 4.9v2.7c0 1.5-1.2 2.7-2.7 2.7h-3.2a6.4 6.4 0 0 0-12.8 0H25.6a6.4 6.4 0 0 0-12.8 0h-1.6c-1.5 0-2.7-1.2-2.7-2.7z"
    />
    <path fill="#0B0B0C" d="M26.2 29l5.4-4.3h5.7V29zm14.1-4.2h2.7l5 4.2h-7.7z" />
    <circle cx="19.2" cy="40.9" r="5.5" fill="#0B0B0C" stroke="currentColor" strokeWidth="2.1" />
    <circle cx="19.2" cy="40.9" r="1.7" fill="currentColor" />
    <circle cx="47.2" cy="40.9" r="5.5" fill="#0B0B0C" stroke="currentColor" strokeWidth="2.1" />
    <circle cx="47.2" cy="40.9" r="1.7" fill="currentColor" />
  </svg>
);

export default CarMark;
