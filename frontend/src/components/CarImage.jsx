import { useEffect, useState } from 'react';
import { getCarPhotoUrls } from '../utils/carImage';

/**
 * Image de véhicule avec repli automatique vers le fichier original si la
 * version optimisée n'existe pas (par exemple pour un nouvel upload admin).
 */
const CarImage = ({ car, alt, className = '', placeholder = null, ...props }) => {
  const { src, fallback } = getCarPhotoUrls(car);
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setCurrentSrc(src);
  }, [src]);

  if (!currentSrc) return placeholder;

  return (
    <img
      src={currentSrc}
      alt={alt}
      className={className}
      onError={() => {
        if (fallback && currentSrc !== fallback) {
          setCurrentSrc(fallback);
        }
      }}
      {...props}
    />
  );
};

export default CarImage;
