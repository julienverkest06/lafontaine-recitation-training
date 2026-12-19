import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export default function Card({ children, className }: CardProps) {
  return (
    <div className={cn('theme-card bg-surface rounded-lg shadow-md p-6', className)}>
      {children}
    </div>
  );
}
