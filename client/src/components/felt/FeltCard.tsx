import React from 'react';
import { motion } from 'framer-motion';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export interface FeltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  feltColor?: 'warm' | 'earth' | 'sage' | 'sky' | 'sunset' | 'berry' | 'lavender' | 'mint';
  interactive?: boolean;
  childFriendly?: boolean;
  floatEffect?: boolean;
  glowEffect?: boolean;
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

export const FeltCard = React.forwardRef<HTMLDivElement, FeltCardProps>(
  ({ 
    className, 
    feltColor = 'warm',
    interactive = false,
    childFriendly = false,
    floatEffect = false,
    glowEffect = false,
    children,
    ...props 
  }, ref) => {
    const feltClasses = cn(
      'felt-card felt-texture',
      feltColorClasses[feltColor],
      interactive && 'felt-interactive cursor-pointer',
      childFriendly && 'child-hover',
      floatEffect && 'animate-felt-float',
      glowEffect && 'animate-felt-glow',
      className
    );

    if (childFriendly || floatEffect) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          whileHover={interactive ? { scale: 1.02, y: -4 } : undefined}
          whileTap={interactive ? { scale: 0.98 } : undefined}
        >
          <Card
            ref={ref}
            className={feltClasses}
            {...props}
          >
            {children}
          </Card>
        </motion.div>
      );
    }

    return (
      <Card
        ref={ref}
        className={feltClasses}
        {...props}
      >
        {children}
      </Card>
    );
  }
);

FeltCard.displayName = "FeltCard";