import React from 'react';
import { Button } from './button';
import { Card, CardContent } from './card';
import { cn } from '@/lib/utils';
import { VariantProps, cva } from 'class-variance-authority';

// Felt Button Variants
const feltButtonVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap rounded-2xl text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 shadow-felt hover:shadow-felt-hover active:shadow-felt-pressed transform hover:-translate-y-1 active:translate-y-0",
  {
    variants: {
      variant: {
        primary: "bg-felt-sky text-white hover:bg-blue-400",
        secondary: "bg-felt-sage text-white hover:bg-green-400",
        warm: "bg-felt-warm text-felt-earth hover:bg-amber-100",
        sunset: "bg-felt-sunset text-white hover:bg-orange-400",
        coral: "bg-felt-coral text-white hover:bg-pink-400",
        lavender: "bg-felt-lavender text-white hover:bg-purple-400",
        earth: "bg-felt-earth text-felt-warm hover:bg-amber-800"
      },
      size: {
        default: "h-12 px-6 py-3",
        sm: "h-9 rounded-xl px-4",
        lg: "h-14 rounded-3xl px-8 text-lg",
        icon: "h-10 w-10 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
);

export interface FeltButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof feltButtonVariants> {}

// Felt Button Component
export const FeltButton = React.forwardRef<
  HTMLButtonElement,
  ButtonProps & { feltColor?: FeltColor; depth?: FeltDepth }
>(({ className, variant, size, feltColor = 'warm', depth = 'raised', ...props }, ref) => {
  // Remove custom props before passing to Button
  const { feltColor: _, depth: __, ...buttonProps } = props;

  return (
    <Button
      className={cn(feltButtonVariants({ variant, size, feltColor, depth }), className)}
      ref={ref}
      {...buttonProps}
    />
  )
})
FeltButton.displayName = "FeltButton"

// Felt Card Component
interface FeltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  texture?: 'soft' | 'normal' | 'raised';
  color?: 'warm' | 'sky' | 'sage' | 'sunset' | 'coral' | 'lavender' | 'white';
}

const FeltCard = React.forwardRef<HTMLDivElement, FeltCardProps>(
  ({ className, texture = 'normal', color = 'white', children, ...props }, ref) => {
    const textureClass = {
      soft: 'shadow-felt-soft',
      normal: 'shadow-felt',
      raised: 'shadow-felt-hover'
    }[texture];

    const colorClass = {
      warm: 'bg-felt-warm',
      sky: 'bg-felt-sky',
      sage: 'bg-felt-sage',
      sunset: 'bg-felt-sunset',
      coral: 'bg-felt-coral',
      lavender: 'bg-felt-lavender',
      white: 'bg-white'
    }[color];

    return (
      <div
        ref={ref}
        className={cn(
          "rounded-3xl border backdrop-blur-sm transition-all duration-300 hover:shadow-felt-hover",
          textureClass,
          colorClass,
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);
FeltCard.displayName = "FeltCard";

// Felt Input Component
interface FeltInputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

const FeltInput = React.forwardRef<HTMLInputElement, FeltInputProps>(
  ({ className, ...props }, ref) => {
    return (
      <input
        className={cn(
          "flex h-12 w-full rounded-2xl border border-felt-earth/20 bg-felt-warm/30 px-4 py-3 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-felt-earth/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-felt-sky focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 shadow-felt-soft transition-all",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
FeltInput.displayName = "FeltInput";

// Felt Progress Component
interface FeltProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
  max?: number;
  color?: 'sky' | 'sage' | 'sunset' | 'coral';
}

const FeltProgress = React.forwardRef<HTMLDivElement, FeltProgressProps>(
  ({ className, value = 0, max = 100, color = 'sky', ...props }, ref) => {
    const percentage = Math.min(100, Math.max(0, (value / max) * 100));

    const colorClass = {
      sky: 'bg-felt-sky',
      sage: 'bg-felt-sage',
      sunset: 'bg-felt-sunset',
      coral: 'bg-felt-coral'
    }[color];

    return (
      <div
        ref={ref}
        className={cn(
          "relative h-4 w-full overflow-hidden rounded-full bg-felt-warm shadow-felt-soft",
          className
        )}
        {...props}
      >
        <div
          className={cn("h-full transition-all duration-500 ease-out rounded-full", colorClass)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    );
  }
);
FeltProgress.displayName = "FeltProgress";

export { FeltButton, FeltCard, FeltInput, FeltProgress, feltButtonVariants };