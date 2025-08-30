import React from 'react';
import { motion } from 'framer-motion';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

export interface FeltProgressProps extends React.ComponentProps<typeof Progress> {
  feltColor?: 'warm' | 'earth' | 'sage' | 'sky' | 'sunset' | 'berry' | 'lavender' | 'mint';
  childFriendly?: boolean;
  sparkle?: boolean;
  label?: string;
  showPercentage?: boolean;
}

const feltColorClasses = {
  warm: 'bg-felt-warm',
  earth: 'bg-felt-earth', 
  sage: 'bg-felt-sage',
  sky: 'bg-felt-sky',
  sunset: 'bg-felt-sunset',
  berry: 'bg-felt-berry',
  lavender: 'bg-felt-lavender',
  mint: 'bg-felt-mint',
};

export const FeltProgress = React.forwardRef<HTMLDivElement, FeltProgressProps>(
  ({ 
    className, 
    feltColor = 'sage',
    childFriendly = false,
    sparkle = false,
    label,
    showPercentage = false,
    value = 0,
    ...props 
  }, ref) => {
    const feltClasses = cn(
      'felt-texture shadow-felt-soft',
      childFriendly && 'h-6 rounded-xl',
      className
    );

    const progressBarClasses = cn(
      feltColorClasses[feltColor],
      'felt-texture shadow-felt transition-all duration-500 ease-out',
      sparkle && 'animate-felt-sparkle'
    );

    if (childFriendly) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="space-y-2"
        >
          {(label || showPercentage) && (
            <div className="flex justify-between items-center">
              {label && (
                <span className="text-sm font-child-friendly text-felt-earth font-medium">
                  {label}
                </span>
              )}
              {showPercentage && (
                <span className="text-sm font-child-friendly text-felt-earth/60">
                  {value}%
                </span>
              )}
            </div>
          )}
          <div className="relative">
            <Progress
              ref={ref}
              value={value}
              className={feltClasses}
              {...props}
            />
            <motion.div
              className={progressBarClasses}
              initial={{ width: 0 }}
              animate={{ width: `${value || 0}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                height: '100%',
                borderRadius: 'inherit',
              }}
            />
            {sparkle && value > 80 && (
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                <span className="text-yellow-400 animate-felt-sparkle">✨</span>
              </div>
            )}
          </div>
        </motion.div>
      );
    }

    return (
      <div className="space-y-2">
        {(label || showPercentage) && (
          <div className="flex justify-between items-center">
            {label && (
              <span className="text-sm font-medium text-felt-earth">
                {label}
              </span>
            )}
            {showPercentage && (
              <span className="text-sm text-felt-earth/60">
                {value}%
              </span>
            )}
          </div>
        )}
        <Progress
          ref={ref}
          value={value}
          className={feltClasses}
          {...props}
        />
      </div>
    );
  }
);

FeltProgress.displayName = "FeltProgress";