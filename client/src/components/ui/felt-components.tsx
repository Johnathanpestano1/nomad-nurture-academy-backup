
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

const FeltButton = React.forwardRef<HTMLButtonElement, FeltButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(feltButtonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
FeltButton.displayName = "FeltButton";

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
import React from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';
import { Card } from './card';
import { Input } from './input';
import { Badge } from './badge';

// Enhanced Felt Button Component
interface FeltButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  feltColor?: 'sunset' | 'sage' | 'sky' | 'earth';
  children: React.ReactNode;
}

export const FeltButton: React.FC<FeltButtonProps> = ({
  variant = 'default',
  size = 'md',
  feltColor = 'sunset',
  className,
  children,
  ...props
}) => {
  const baseClasses = "felt-button relative overflow-hidden font-semibold transition-all duration-300 transform-gpu";
  
  const colorClasses = {
    sunset: 'bg-felt-sunset hover:bg-felt-sunset/90 border-felt-sunset',
    sage: 'bg-felt-sage hover:bg-felt-sage/90 border-felt-sage',
    sky: 'bg-felt-sky hover:bg-felt-sky/90 border-felt-sky',
    earth: 'bg-felt-earth hover:bg-felt-earth/90 border-felt-earth',
  };
  
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm rounded-lg',
    md: 'px-6 py-3 text-base rounded-xl',
    lg: 'px-8 py-4 text-lg rounded-2xl',
  };

  return (
    <button
      className={cn(
        baseClasses,
        colorClasses[feltColor],
        sizeClasses[size],
        'border-2 border-dashed text-white shadow-felt',
        'hover:shadow-felt-strong hover:scale-105 hover:-translate-y-1',
        'active:scale-95 active:translate-y-0',
        className
      )}
      {...props}
    >
      <span className="relative z-10">{children}</span>
      <div className="absolute inset-0 bg-patch-texture opacity-20 pointer-events-none" />
    </button>
  );
};

// Enhanced Felt Card Component
interface FeltCardProps extends React.HTMLAttributes<HTMLDivElement> {
  feltColor?: 'cream' | 'warm' | 'tan';
  depth?: 'flat' | 'raised' | 'floating';
  children: React.ReactNode;
}

export const FeltCard: React.FC<FeltCardProps> = ({
  feltColor = 'cream',
  depth = 'raised',
  className,
  children,
  ...props
}) => {
  const baseClasses = "felt-card relative transition-all duration-300 transform-gpu";
  
  const colorClasses = {
    cream: 'bg-felt-cream',
    warm: 'bg-felt-warm',
    tan: 'bg-felt-tan',
  };
  
  const depthClasses = {
    flat: 'shadow-felt-soft',
    raised: 'shadow-felt-medium hover:shadow-felt-strong hover:-translate-y-2',
    floating: 'shadow-felt-strong hover:shadow-felt-strong hover:-translate-y-4 felt-float',
  };

  return (
    <div
      className={cn(
        baseClasses,
        colorClasses[feltColor],
        depthClasses[depth],
        'border-2 border-dashed border-felt-earth/30 rounded-2xl p-6',
        'before:absolute before:inset-0 before:bg-felt-texture before:opacity-60 before:pointer-events-none before:rounded-2xl',
        className
      )}
      {...props}
    >
      <div className="relative z-10">{children}</div>
    </div>
  );
};

// Enhanced Felt Input Component
interface FeltInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  feltVariant?: 'default' | 'warm' | 'sky';
}

export const FeltInput: React.FC<FeltInputProps> = ({
  feltVariant = 'default',
  className,
  ...props
}) => {
  const baseClasses = "felt-input w-full transition-all duration-300 relative";
  
  const variantClasses = {
    default: 'bg-felt-warm border-felt-earth/30 focus:border-felt-earth/60',
    warm: 'bg-felt-cream border-felt-sunset/30 focus:border-felt-sunset/60',
    sky: 'bg-felt-sky/20 border-felt-sky/50 focus:border-felt-sky',
  };

  return (
    <div className="relative">
      <input
        className={cn(
          baseClasses,
          variantClasses[feltVariant],
          'border-2 border-dashed rounded-xl px-4 py-3',
          'shadow-felt-inner focus:shadow-felt-inner focus:ring-2 focus:ring-felt-sunset/20',
          'placeholder:text-felt-earth/60 text-felt-coffee',
          'before:absolute before:inset-0 before:bg-felt-texture before:opacity-30 before:pointer-events-none before:rounded-xl',
          className
        )}
        {...props}
      />
    </div>
  );
};

// Enhanced Felt Badge Component
interface FeltBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  feltColor?: 'earth' | 'sage' | 'sunset' | 'sky';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const FeltBadge: React.FC<FeltBadgeProps> = ({
  feltColor = 'earth',
  size = 'md',
  className,
  children,
  ...props
}) => {
  const baseClasses = "felt-badge inline-flex items-center font-medium transition-all duration-300";
  
  const colorClasses = {
    earth: 'bg-felt-earth text-white border-felt-earth',
    sage: 'bg-felt-sage text-white border-felt-sage',
    sunset: 'bg-felt-sunset text-white border-felt-sunset',
    sky: 'bg-felt-sky text-felt-coffee border-felt-sky',
  };
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs rounded-md',
    md: 'px-3 py-1.5 text-sm rounded-lg',
    lg: 'px-4 py-2 text-base rounded-xl',
  };

  return (
    <span
      className={cn(
        baseClasses,
        colorClasses[feltColor],
        sizeClasses[size],
        'border border-dashed shadow-felt-soft relative',
        'before:absolute before:inset-0 before:bg-patch-texture before:opacity-20 before:pointer-events-none before:rounded-inherit',
        className
      )}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </span>
  );
};

// Felt Progress Bar Component
interface FeltProgressProps {
  value: number;
  max?: number;
  feltColor?: 'sunset' | 'sage' | 'sky';
  size?: 'sm' | 'md' | 'lg';
  showValue?: boolean;
  className?: string;
}

export const FeltProgress: React.FC<FeltProgressProps> = ({
  value,
  max = 100,
  feltColor = 'sunset',
  size = 'md',
  showValue = false,
  className,
}) => {
  const percentage = Math.min((value / max) * 100, 100);
  
  const colorClasses = {
    sunset: 'bg-felt-sunset',
    sage: 'bg-felt-sage',
    sky: 'bg-felt-sky',
  };
  
  const sizeClasses = {
    sm: 'h-2',
    md: 'h-3',
    lg: 'h-4',
  };

  return (
    <div className={cn('relative', className)}>
      <div className={cn(
        'w-full bg-felt-warm border border-dashed border-felt-earth/30 rounded-full overflow-hidden shadow-felt-inner',
        sizeClasses[size]
      )}>
        <div
          className={cn(
            colorClasses[feltColor],
            'h-full transition-all duration-500 ease-out relative',
            'before:absolute before:inset-0 before:bg-patch-texture before:opacity-30'
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {showValue && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xs font-semibold text-felt-coffee">
            {Math.round(percentage)}%
          </span>
        </div>
      )}
    </div>
  );
};

// Felt Container Component for 3D effects
interface FeltContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  layer?: 1 | 2 | 3;
  parallax?: boolean;
  children: React.ReactNode;
}

export const FeltContainer: React.FC<FeltContainerProps> = ({
  layer = 1,
  parallax = false,
  className,
  children,
  ...props
}) => {
  const baseClasses = parallax ? 'felt-parallax-container' : '';
  const layerClass = `felt-layer-${layer}`;

  return (
    <div
      className={cn(
        baseClasses,
        layerClass,
        'transform-gpu',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export {
  FeltButton as Button,
  FeltCard as Card,
  FeltInput as Input,
  FeltBadge as Badge,
  FeltProgress as Progress,
  FeltContainer as Container,
};
