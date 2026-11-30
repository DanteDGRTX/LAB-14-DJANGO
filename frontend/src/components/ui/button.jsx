import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const buttonStyles = cva(
  'inline-flex items-center justify-center gap-1.5 rounded-full font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        default:
          'bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:outline-indigo-600',
        outline:
          'border border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 focus-visible:outline-indigo-600',
        secondary:
          'bg-slate-100 text-slate-800 hover:bg-slate-200 focus-visible:outline-slate-500',
        emerald:
          'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:outline-emerald-600',
        amber:
          'bg-amber-500 text-white hover:bg-amber-600 focus-visible:outline-amber-500',
        danger:
          'bg-rose-600 text-white hover:bg-rose-700 focus-visible:outline-rose-600',
      },
      size: {
        default: 'px-5 py-2 text-sm',
        sm: 'px-3.5 py-1.5 text-xs',
        lg: 'px-6 py-2.5 text-sm',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export function Button({ className, variant, size, ...props }) {
  return (
    <button
      className={cn(buttonStyles({ variant, size }), className)}
      {...props}
    />
  );
}
