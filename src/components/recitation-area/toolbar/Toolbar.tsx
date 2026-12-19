import React from 'react';

interface ToolbarProps {
  children: React.ReactNode;
}

export function Toolbar({ children }: ToolbarProps) {
  return (
    <div className="flex items-center bg-surface border border-line rounded-lg shadow-sm">
      {children}
    </div>
  );
}
