import React, { useEffect, useRef, useState } from 'react';

// Révélation au scroll sans dépendance externe (IntersectionObserver + transition CSS).
const offsets = {
  up: 'translateY(20px)',
  down: 'translateY(-20px)',
  left: 'translateX(20px)',
  right: 'translateX(-20px)',
  none: 'none',
};

export const ScrollReveal = ({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.5,
  once = true,
  className = '',
  as: Tag = 'div',
  style,
  ...props
}) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          if (once) observer.disconnect();
        } else if (!once) {
          setVisible(false);
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [once]);

  return (
    <Tag
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : offsets[direction] || offsets.up,
        transition: `opacity ${duration}s cubic-bezier(0.2, 0, 0, 1) ${delay}s, transform ${duration}s cubic-bezier(0.2, 0, 0, 1) ${delay}s`,
        ...style,
      }}
      {...props}
    >
      {children}
    </Tag>
  );
};

export default ScrollReveal;
