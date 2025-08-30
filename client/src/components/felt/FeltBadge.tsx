import React from 'react';
import { motion } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface FeltBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  feltColor?: 'warm' | 'earth' | 'sage' | 'sky' | 'sunset' | 'berry' | 'lavender' | 'mint';
  size?: 'sm' | 'md' | 'lg';
  childFriendly?: boolean;
  sparkle?: boolean;
  pulse?: boolean;
  icon?: React.ReactNode;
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

const sizeClasses = {
  sm: 'px-2 py-1 text-xs',
  md: 'px-3 py-1.5 text-sm',
  lg: 'px-4 py-2 text-base',
};

export const FeltBadge = React.forwardRef<HTMLSpanElement, FeltBadgeProps>(
  ({ 
    className, 
    feltColor = 'sage',
    size = 'md',
    childFriendly = false,
    sparkle = false,
    pulse = false,
    icon,
    children,
    ...props 
  }, ref) => {
    const feltClasses = cn(
      'felt-texture shadow-felt-soft border-none',
      feltColorClasses[feltColor],
      sizeClasses[size],
      childFriendly && 'font-child-friendly font-medium',
      sparkle && 'animate-felt-sparkle',
      pulse && 'animate-felt-pulse',
      'relative overflow-hidden flex items-center gap-1.5',
      className
    );

    const badgeContent = (
      <>
        {icon && <span className="flex-shrink-0">{icon}</span>}
        {children}
        {sparkle && (
          <span className="absolute top-0 right-0 w-2 h-2 bg-yellow-300 rounded-full animate-felt-sparkle transform translate-x-1 -translate-y-1" />
        )}
      </>
    );

    if (childFriendly) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Badge
            className={feltClasses}
            {...props}
          >
            {badgeContent}
          </Badge>
        </motion.div>
      );
    }

    return (
      <Badge
        className={feltClasses}
        {...props}
      >
        {badgeContent}
      </Badge>
    );
  }
);

FeltBadge.displayName = "FeltBadge";