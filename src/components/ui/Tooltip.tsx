import { useState, useRef, useEffect, useId, type ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface TooltipProps {
  children: ReactNode;
  content: ReactNode;
  className?: string;
}

export function Tooltip({ children, content, className }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const timeoutRef = useRef<number | undefined>(undefined);
  const tooltipId = useId();

  const showTooltip = () => {
    window.clearTimeout(timeoutRef.current);
    setIsVisible(true);
  };

  const hideTooltip = () => {
    timeoutRef.current = window.setTimeout(() => {
      setIsVisible(false);
    }, 100);
  };

  useEffect(() => {
    return () => {
      window.clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <div
      className="relative inline-block"
      aria-describedby={isVisible ? tooltipId : undefined}
      onMouseEnter={showTooltip}
      onMouseLeave={hideTooltip}
      onFocus={showTooltip}
      onBlur={hideTooltip}
    >
      {children}
      {isVisible && (
        <div
          id={tooltipId}
          className={cn(
            'absolute z-50 px-3 py-2 text-sm text-tooltip-ink bg-tooltip-bg rounded-lg shadow-lg whitespace-nowrap',
            className
          )}
          role="tooltip"
        >
          {content}
          <div
            aria-hidden="true"
            className="absolute w-2 h-2 bg-tooltip-bg transform rotate-45 -translate-y-1/2"
            style={{ top: '50%', left: '-4px' }}
          />
        </div>
      )}
    </div>
  );
}
