import React, { createContext, useContext } from 'react';
import { useFreemiumData } from '@/hooks/useFreemium';
import { UpgradePromptModal } from './UpgradePromptModal';

interface FreemiumContextType {
  subscription: any;
  usage: any;
  limits: any;
  currentTier: 'free' | 'premium' | 'family';
  isLoading: boolean;
  canAccessFeature: (feature: any) => boolean;
  canPerformActivity: () => boolean;
  getRemainingActivities: (period: 'day' | 'week' | 'month') => number;
  checkUsageLimit: (activityType?: string) => {
    allowed: boolean;
    reason?: string;
    upgradeReason?: string;
  };
  triggerUpgradePrompt: (reason?: string, blockedFeature?: string) => void;
  recordActivity: () => Promise<void>;
}

const FreemiumContext = createContext<FreemiumContextType | undefined>(undefined);

export const useFreemium = () => {
  const context = useContext(FreemiumContext);
  if (!context) {
    throw new Error('useFreemium must be used within a FreemiumProvider');
  }
  return context;
};

interface FreemiumProviderProps {
  children: React.ReactNode;
}

export const FreemiumProvider: React.FC<FreemiumProviderProps> = ({ children }) => {
  const freemiumData = useFreemiumData();
  
  const {
    subscription,
    usage,
    limits,
    currentTier,
    isLoading,
    canAccessFeature,
    canPerformActivity,
    getRemainingActivities,
    checkUsageLimit,
    triggerUpgradePrompt,
    recordActivity,
    upgradePromptData,
    setUpgradePromptData
  } = freemiumData;

  const value: FreemiumContextType = {
    subscription,
    usage,
    limits,
    currentTier,
    isLoading,
    canAccessFeature,
    canPerformActivity,
    getRemainingActivities,
    checkUsageLimit,
    triggerUpgradePrompt,
    recordActivity
  };

  const remainingActivities = usage ? {
    day: getRemainingActivities('day'),
    week: getRemainingActivities('week'),
    month: getRemainingActivities('month')
  } : undefined;

  return (
    <FreemiumContext.Provider value={value}>
      {children}
      
      {/* Global Upgrade Prompt Modal */}
      <UpgradePromptModal
        isOpen={upgradePromptData.isOpen}
        onClose={() => setUpgradePromptData({ isOpen: false })}
        reason={upgradePromptData.reason}
        blockedFeature={upgradePromptData.blockedFeature}
        currentTier={currentTier}
        remainingActivities={remainingActivities}
      />
    </FreemiumContext.Provider>
  );
};