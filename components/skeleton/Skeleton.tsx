// components/skeleton/Skeleton.tsx

import type { CSSProperties, FC } from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'rect' | 'circle' | 'text';
  style?: CSSProperties;
}

const Skeleton: FC<SkeletonProps> = ({ className = '', variant = 'rect', style }) => {
  const radiusClass =
    variant === 'circle' ? 'rounded-full' : variant === 'text' ? 'rounded' : 'rounded-lg';

  return (
    <div
      className={`skeleton ${radiusClass} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
};

export default Skeleton;
