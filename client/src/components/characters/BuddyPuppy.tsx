
import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface BuddyPuppyProps {
  mood?: 'happy' | 'excited' | 'curious' | 'encouraging';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  speaking?: boolean;
  message?: string;
  onClick?: () => void;
  className?: string;
}

export const BuddyPuppy: React.FC<BuddyPuppyProps> = ({
  mood = 'happy',
  size = 'md',
  animated = true,
  speaking = false,
  message,
  onClick,
  className,
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [eyesBlink, setEyesBlink] = useState(false);

  // Auto-blink animation
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setEyesBlink(true);
      setTimeout(() => setEyesBlink(false), 150);
    }, 3000 + Math.random() * 2000);

    return () => clearInterval(blinkInterval);
  }, []);

  const sizeClasses = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-32 h-32',
    xl: 'w-48 h-48',
  };

  const moodColors = {
    happy: { primary: '#F4E4C1', secondary: '#E8D7B9', accent: '#F4A261' },
    excited: { primary: '#F4E4C1', secondary: '#E8D7B9', accent: '#FF6B35' },
    curious: { primary: '#F4E4C1', secondary: '#E8D7B9', accent: '#A8C8EC' },
    encouraging: { primary: '#F4E4C1', secondary: '#E8D7B9', accent: '#9CAF88' },
  };

  const currentColors = moodColors[mood];

  return (
    <div className={cn('relative inline-block', className)}>
      {/* Speech bubble */}
      {speaking && message && (
        <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 z-20">
          <div className="bg-felt-cream border-2 border-dashed border-felt-earth/30 rounded-2xl px-4 py-2 shadow-felt-soft relative">
            <div className="text-sm text-felt-coffee font-medium whitespace-nowrap max-w-48 truncate">
              {message}
            </div>
            <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-felt-cream"></div>
          </div>
        </div>
      )}

      {/* Buddy Character */}
      <div
        className={cn(
          'buddy-character relative transition-all duration-300 cursor-pointer',
          sizeClasses[size],
          animated && 'felt-float',
          isHovered && 'scale-110',
          speaking && 'animate-pulse'
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={onClick}
      >
        {/* Main body */}
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full drop-shadow-lg"
          style={{ filter: 'drop-shadow(0 4px 8px rgba(139, 115, 85, 0.3))' }}
        >
          {/* Body gradient definition */}
          <defs>
            <radialGradient id={`buddyGradient-${mood}`} cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor={currentColors.primary} />
              <stop offset="70%" stopColor={currentColors.secondary} />
              <stop offset="100%" stopColor={currentColors.secondary} />
            </radialGradient>
            
            {/* Felt texture pattern */}
            <pattern id="feltTexture" patternUnits="userSpaceOnUse" width="4" height="4">
              <path fill="rgba(255,255,255,0.1)" d="M1 3h1v1H1V3zm2-2h1v1H3V1z"/>
            </pattern>
          </defs>

          {/* Main body */}
          <ellipse
            cx="50"
            cy="60"
            rx="28"
            ry="35"
            fill={`url(#buddyGradient-${mood})`}
            stroke="#8B7355"
            strokeWidth="1"
            strokeDasharray="2,1"
          />
          
          {/* Body texture overlay */}
          <ellipse
            cx="50"
            cy="60"
            rx="28"
            ry="35"
            fill="url(#feltTexture)"
            opacity="0.6"
          />

          {/* Head */}
          <circle
            cx="50"
            cy="35"
            r="22"
            fill={`url(#buddyGradient-${mood})`}
            stroke="#8B7355"
            strokeWidth="1"
            strokeDasharray="2,1"
          />
          
          {/* Head texture overlay */}
          <circle
            cx="50"
            cy="35"
            r="22"
            fill="url(#feltTexture)"
            opacity="0.6"
          />

          {/* Ears */}
          <ellipse
            cx="38"
            cy="22"
            rx="8"
            ry="15"
            fill={currentColors.secondary}
            stroke="#8B7355"
            strokeWidth="0.5"
            strokeDasharray="1,0.5"
            transform="rotate(-25 38 22)"
            className={animated ? 'animate-pulse' : ''}
          />
          <ellipse
            cx="62"
            cy="22"
            rx="8"
            ry="15"
            fill={currentColors.secondary}
            stroke="#8B7355"
            strokeWidth="0.5"
            strokeDasharray="1,0.5"
            transform="rotate(25 62 22)"
            className={animated ? 'animate-pulse' : ''}
          />

          {/* Eyes */}
          <circle cx="43" cy="30" r="3" fill="#2C1810" className={eyesBlink ? 'hidden' : ''} />
          <circle cx="57" cy="30" r="3" fill="#2C1810" className={eyesBlink ? 'hidden' : ''} />
          
          {/* Closed eyes when blinking */}
          <ellipse cx="43" cy="30" rx="3" ry="0.5" fill="#2C1810" className={eyesBlink ? '' : 'hidden'} />
          <ellipse cx="57" cy="30" rx="3" ry="0.5" fill="#2C1810" className={eyesBlink ? '' : 'hidden'} />
          
          {/* Eye highlights */}
          <circle cx="44" cy="29" r="1" fill="white" className={eyesBlink ? 'hidden' : ''} />
          <circle cx="58" cy="29" r="1" fill="white" className={eyesBlink ? 'hidden' : ''} />

          {/* Nose */}
          <ellipse cx="50" cy="38" rx="2" ry="1.5" fill="#2C1810" />
          <ellipse cx="50.5" cy="37.5" rx="0.5" ry="0.3" fill="rgba(255,255,255,0.6)" />

          {/* Mouth based on mood */}
          {mood === 'happy' && (
            <path d="M 45 42 Q 50 46 55 42" stroke="#2C1810" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          )}
          {mood === 'excited' && (
            <>
              <path d="M 45 42 Q 50 48 55 42" stroke="#2C1810" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <ellipse cx="50" cy="45" rx="3" ry="2" fill="#FF6B6B" opacity="0.7" />
            </>
          )}
          {mood === 'curious' && (
            <circle cx="50" cy="42" r="1.5" fill="#2C1810" />
          )}
          {mood === 'encouraging' && (
            <>
              <path d="M 44 42 Q 50 47 56 42" stroke="#2C1810" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              <circle cx="46" cy="44" r="0.5" fill="white" />
              <circle cx="54" cy="44" r="0.5" fill="white" />
            </>
          )}

          {/* Paws */}
          <ellipse cx="35" cy="85" rx="6" ry="8" fill={currentColors.secondary} stroke="#8B7355" strokeWidth="0.5" strokeDasharray="1,0.5" />
          <ellipse cx="65" cy="85" rx="6" ry="8" fill={currentColors.secondary} stroke="#8B7355" strokeWidth="0.5" strokeDasharray="1,0.5" />

          {/* Tail */}
          <ellipse
            cx="75"
            cy="55"
            rx="4"
            ry="12"
            fill={currentColors.secondary}
            stroke="#8B7355"
            strokeWidth="0.5"
            strokeDasharray="1,0.5"
            transform="rotate(30 75 55)"
            className={animated && (mood === 'happy' || mood === 'excited') ? 'animate-bounce' : ''}
          />

          {/* Collar */}
          <rect
            x="28"
            y="48"
            width="44"
            height="4"
            fill={currentColors.accent}
            stroke="#8B7355"
            strokeWidth="0.5"
            strokeDasharray="1,0.5"
            rx="2"
          />
          
          {/* Collar buckle */}
          <rect x="48" y="49" width="4" height="2" fill="#D4AF37" stroke="#8B7355" strokeWidth="0.3" rx="0.5" />
        </svg>

        {/* Hover effect overlay */}
        {isHovered && (
          <div className="absolute inset-0 bg-felt-sunset/10 rounded-full animate-pulse pointer-events-none" />
        )}
      </div>

      {/* Sound waves when speaking */}
      {speaking && (
        <div className="absolute -right-8 top-1/2 transform -translate-y-1/2">
          <div className="flex space-x-1">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="w-1 bg-felt-sunset rounded-full animate-pulse opacity-60"
                style={{
                  height: `${12 + i * 4}px`,
                  animationDelay: `${i * 0.1}s`,
                  animationDuration: '0.6s',
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default BuddyPuppy;
