import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const offsets = {
  up: { y: 24 },
  down: { y: -24 },
  left: { x: 24 },
  right: { x: -24 },
  none: {},
};

export const ScrollReveal = ({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.5,
  once = true,
  className = '',
  as: Tag = 'div',
  ...props
}) => {
  const reduce = useReducedMotion();
  const initial = reduce ? { opacity: 1 } : { opacity: 0, ...offsets[direction] };
  const animate = { opacity: 1, x: 0, y: 0 };

  const MotionTag = motion[Tag] || motion.div;

  return (
    <MotionTag
      className={className}
      initial={initial}
      whileInView={animate}
      viewport={{ once, amount: 0.2 }}
      transition={{ duration: reduce ? 0 : duration, delay: reduce ? 0 : delay, ease: [0.2, 0, 0, 1] }}
      {...props}
    >
      {children}
    </MotionTag>
  );
};

export default ScrollReveal;
