import type { Ref, TextareaHTMLAttributes } from 'react';
import { cn } from '../../lib/utils';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
}

export default function CustomTextarea({ className, ref, ...props }: TextareaProps) {
  return (
    <textarea
      ref={ref}
      className={cn(
        'w-full rounded-lg border border-line-strong bg-surface text-ink-strong p-3 focus:ring-2 focus:ring-accent-500 focus:border-transparent outline-none transition-all',
        className
      )}
      {...props}
    />
  );
}
