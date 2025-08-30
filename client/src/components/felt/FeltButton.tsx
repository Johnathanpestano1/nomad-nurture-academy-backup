import React from 'react';
import { motion } from 'framer-motion';
import { Button, ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface FeltButtonProps extends ButtonProps {
  feltColor?: 'warm' | 'earth' | 'sage' | 'sky' | 'sunset' | 'berry' | 'lavender' | 'mint';
  feltSize?: 'sm' | 'md' | 'lg' | 'xl';
  childFriendly?: boolean;
  sparkle?: boolean;
}

const feltColorClasses = {
  warm: 'felt-warm',
  earth: 'felt-earth', 
  sage: 'felt-sage',
  sky: 'felt-sky',
  sunset: 'felt-sunset',
  berry: 'felt-berry',
  lavender: 'felt-lavender',
  mint: 'felt-mint',
};

const feltSizeClasses = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-8 py-4 text-lg',
  xl: 'px-10 py-5 text-xl',
};

export const FeltButton = React.forwardRef<HTMLButtonElement, FeltButtonProps>(
  ({ 
    className, 
    feltColor = 'warm', 
    feltSize = 'md',
    childFriendly = false,
    sparkle = false,
    children, 
    ...props 
  }, ref) => {
    const feltClasses = cn(
      'felt-button felt-texture',
      feltColorClasses[feltColor],
      feltSizeClasses[feltSize],
      childFriendly && 'child-hover font-child-friendly',
      sparkle && 'animate-felt-sparkle',
      className
    );

    if (childFriendly) {
      return (
        <motion.div
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          <Button
            ref={ref}
            className={feltClasses}
            {...props}
          >
            {children}
            {sparkle && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-yellow-300 rounded-full animate-felt-sparkle" />
            )}
          </Button>
        </motion.div>
      );
    }

    return (
      <Button
        ref={ref}
        className={feltClasses}
        {...props}
      >
        {children}
        {sparkle && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-yellow-300 rounded-full animate-felt-sparkle" />
        )}
      </Button>
    );
  }
);

FeltButton.displayName = "FeltButton";