import { useEffect, useState } from 'react';
import { getCarPhotoUrls } from '../utils/carImage';

/**
 * Image de véhicule avec repli progressif :
 * 960px -> 1600px WebP -> fichier original si la version optimisée n'existe pas.
 */
const CarImage = ({ car, alt, className = '', placeholder = null, sizes, ...props }) => {
  const { src, srcSet, optimized, fallback } = getCarPhotoUrls(car);
  const [state, setState] = useState({ src, srcSet });

  useEffect(() => {
    setState({ src, srcSet });
  }, [src, srcSet]);

  if (!state.src) return placeholder;

  return (
    <img
      src={state.src}
      srcSet={state.srcSet}
      sizes={state.srcSet ? sizes : undefined}
      alt={alt}
      className={className}
      onError={() => {
        // 1. essayer le WebP 1600px sans srcSet
        if (optimized && state.src !== optimized && state.src !== fallback) {
          setState({ src: optimized, srcSet: undefined });
          return;
        }
        // 2. retomber sur le fichier original
        if (fallback && state.src !== fallback) {
          setState({ src: fallback, srcSet: undefined });
        }
      }}
      {...props}
    />
  );
};

export default CarImage;
