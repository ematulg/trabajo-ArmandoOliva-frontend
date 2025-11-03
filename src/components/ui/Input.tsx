import { cn } from './utils';
import { forwardRef, InputHTMLAttributes } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

const Input = forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn('w-full border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-[var(--brand)]', className)}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
