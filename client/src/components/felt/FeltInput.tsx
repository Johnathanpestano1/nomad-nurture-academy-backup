import React from 'react';
import { motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface FeltInputProps extends React.ComponentProps<"input"> {
  feltColor?: 'warm' | 'earth' | 'sage' | 'sky' | 'sunset' | 'berry' | 'lavender' | 'mint';
  childFriendly?: boolean;
  label?: string;
  helpText?: string;
  icon?: React.ReactNode;
}

const feltColorClasses = {
  warm: 'bg-felt-warm/20 border-felt-warm/40 focus:border-felt-warm',
  earth: 'bg-felt-earth/20 border-felt-earth/40 focus:border-felt-earth',
  sage: 'bg-felt-sage/20 border-felt-sage/40 focus:border-felt-sage',
  sky: 'bg-felt-sky/20 border-felt-sky/40 focus:border-felt-sky',
  sunset: 'bg-felt-sunset/20 border-felt-sunset/40 focus:border-felt-sunset',
  berry: 'bg-felt-berry/20 border-felt-berry/40 focus:border-felt-berry',
  lavender: 'bg-felt-lavender/20 border-felt-lavender/40 focus:border-felt-lavender',
  mint: 'bg-felt-mint/20 border-felt-mint/40 focus:border-felt-mint',
};

export const FeltInput = React.forwardRef<HTMLInputElement, FeltInputProps>(
  ({ 
    className, 
    feltColor = 'warm',
    childFriendly = false,
    label,
    helpText,
    icon,
    ...props 
  }, ref) => {
    const feltClasses = cn(
      'felt-input felt-texture',
      feltColorClasses[feltColor],
      childFriendly && 'font-child-friendly text-lg',
      icon && 'pl-12',
      className
    );

    const inputComponent = (
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-felt-earth/60">
            {icon}
          </div>
        )}
        <Input
          ref={ref}
          className={feltClasses}
          {...props}
        />
      </div>
    );

    if (childFriendly) {
      return (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="space-y-2"
        >
          {label && (
            <label className="text-sm font-child-friendly text-felt-earth font-medium">
              {label}
            </label>
          )}
          {inputComponent}
          {helpText && (
            <p className="text-xs text-felt-earth/60 font-child-friendly">
              {helpText}
            </p>
          )}
        </motion.div>
      );
    }

    return (
      <div className="space-y-2">
        {label && (
          <label className="text-sm font-medium text-felt-earth">
            {label}
          </label>
        )}
        {inputComponent}
        {helpText && (
          <p className="text-xs text-felt-earth/60">
            {helpText}
          </p>
        )}
      </div>
    );
  }
);

FeltInput.displayName = "FeltInput";