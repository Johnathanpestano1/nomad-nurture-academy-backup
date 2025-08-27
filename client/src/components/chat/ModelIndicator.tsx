import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Bot, Sparkles, Cpu, Brain, Zap } from 'lucide-react';
import { motion } from 'framer-motion';

interface ModelIndicatorProps {
  model: 'deepseek' | 'openai';
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  animated?: boolean;
  mode?: 'text' | 'voice';
  className?: string;
}

const modelConfig = {
  deepseek: {
    name: 'DeepSeek',
    shortName: 'DS',
    color: 'bg-purple-500',
    lightColor: 'bg-purple-100',
    textColor: 'text-purple-700',
    borderColor: 'border-purple-200',
    icon: Brain,
    description: 'Fast & Smart AI'
  },
  openai: {
    name: 'GPT-4o',
    shortName: 'GPT',
    color: 'bg-green-500',
    lightColor: 'bg-green-100', 
    textColor: 'text-green-700',
    borderColor: 'border-green-200',
    icon: Sparkles,
    description: 'Advanced Reasoning'
  }
};

const sizeConfig = {
  small: {
    badge: 'h-5 px-2 text-xs',
    icon: 'w-3 h-3',
    pulse: 'w-2 h-2'
  },
  medium: {
    badge: 'h-6 px-3 text-sm',
    icon: 'w-4 h-4', 
    pulse: 'w-2.5 h-2.5'
  },
  large: {
    badge: 'h-8 px-4 text-base',
    icon: 'w-5 h-5',
    pulse: 'w-3 h-3'
  }
};

export const ModelIndicator: React.FC<ModelIndicatorProps> = ({
  model,
  size = 'medium',
  showLabel = true,
  animated = true,
  mode = 'text',
  className
}) => {
  const config = modelConfig[model];
  const sizes = sizeConfig[size];
  const IconComponent = config.icon;

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`}>
      <Badge 
        variant="outline" 
        className={`
          ${sizes.badge} 
          ${config.lightColor} 
          ${config.borderColor} 
          ${config.textColor}
          font-medium
          flex items-center gap-1
        `}
      >
        {/* Activity indicator */}
        {animated && (
          <motion.div
            className={`
              ${sizes.pulse} 
              ${config.color} 
              rounded-full
            `}
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.7, 1, 0.7]
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
        )}

        {/* Model icon */}
        <IconComponent className={`${sizes.icon}`} />
        
        {/* Model name */}
        {showLabel && (
          <span className="font-semibold">
            {size === 'small' ? config.shortName : config.name}
          </span>
        )}

        {/* Mode indicator */}
        {mode === 'voice' && (
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            <Zap className={`${sizes.icon} ml-0.5`} />
          </motion.div>
        )}
      </Badge>

      {/* Processing indicator for large size */}
      {size === 'large' && animated && (
        <div className="flex items-center gap-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className={`w-1 h-1 ${config.color} rounded-full`}
              animate={{
                y: [0, -4, 0],
                opacity: [0.4, 1, 0.4]
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.15
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// Status indicator for multiple models
export const ModelStatusBar: React.FC<{
  activeModel: 'deepseek' | 'openai';
  availableModels: ('deepseek' | 'openai')[];
  onModelChange?: (model: 'deepseek' | 'openai') => void;
  processing?: boolean;
}> = ({ 
  activeModel, 
  availableModels, 
  onModelChange,
  processing = false 
}) => {
  return (
    <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
      <Cpu className="w-4 h-4 text-gray-500" />
      <span className="text-sm text-gray-600 font-medium">AI Model:</span>
      
      <div className="flex gap-1">
        {availableModels.map((model) => (
          <button
            key={model}
            onClick={() => onModelChange?.(model)}
            className={`
              transition-all duration-200
              ${activeModel === model ? 'opacity-100' : 'opacity-40 hover:opacity-70'}
              ${onModelChange ? 'cursor-pointer' : 'cursor-default'}
            `}
            disabled={processing}
          >
            <ModelIndicator
              model={model}
              size="small"
              animated={activeModel === model && processing}
              showLabel={false}
            />
          </button>
        ))}
      </div>
      
      {processing && (
        <motion.div
          className="flex items-center gap-1 ml-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <div className="text-xs text-gray-500">Processing...</div>
          <motion.div
            className="w-3 h-3 border-2 border-gray-300 border-t-blue-500 rounded-full"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
        </motion.div>
      )}
    </div>
  );
};