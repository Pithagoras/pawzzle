import type { ButtonHTMLAttributes } from 'react';

export function Command({
  icon,
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { icon: string }) {
  return (
    <button type="button" className={`command ${className}`} {...props}>
      <span className="command-disc" aria-hidden="true">
        <img src={icon} alt="" draggable={false} />
      </span>
      <span className="command-label">{children}</span>
    </button>
  );
}
