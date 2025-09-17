import React, { ReactNode } from 'react';
import { useFreemium } from '@/contexts/FreemiumProvider';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Lock, Crown, Brain, Users, 
  BarChart3, Download, Star, 
  ArrowRight, Sparkles 
} from 'lucide-react';
import { UpgradePromptModal } from '@/components/freemium/UpgradePromptModal';

interface FeatureGateProps {
  feature: 'unlimitedAI' | 'offlineContent' | 'advancedAnalytics' | 'prioritySupport' | 'voiceInteractions' | 'customCurriculum';
  children: ReactNode;
  fallback?: ReactNode;
  showUpgradePrompt?: boolean;
  gracefulDegradation?: boolean;
  reason?: string;
}

const FeatureGate: React.FC<FeatureGateProps> = ({
  feature,
  children,
  fallback,
  showUpgradePrompt = true,
  gracefulDegradation = false,
  reason
}) => {
  const { canUseFeature, showUpgradePrompt: contextShowUpgrade, isExplorer } = useFreemium();
  const [upgradeModalOpen, setUpgradeModalOpen] = React.useState(false);

  const hasAccess = canUseFeature(feature);

  if (hasAccess) {
    return <>{children}</>;
  }

  const getFeatureInfo = () => {
    switch (feature) {
      case 'unlimitedAI':
        return {
          title: 'Unlimited AI Tutoring',
          description: 'Access unlimited AI learning sessions for personalized education',
          icon: <Brain className="w-6 h-6 text-blue-500" />,
          reason: 'ai-limit'
        };
      case 'offlineContent':
        return {
          title: 'Offline Learning Content',
          description: 'Download lessons and activities for learning anywhere, anytime',
          icon: <Download className="w-6 h-6 text-green-500" />,
          reason: 'offline'
        };
      case 'advancedAnalytics':
        return {
          title: 'Advanced Learning Analytics',
          description: 'Deep insights into learning patterns and skill development',
          icon: <BarChart3 className="w-6 h-6 text-purple-500" />,
          reason: 'analytics'
        };
      case 'prioritySupport':
        return {
          title: 'Priority Support',
          description: 'Get faster response times and dedicated assistance',
          icon: <Star className="w-6 h-6 text-yellow-500" />,
          reason: 'premium-feature'
        };
      case 'voiceInteractions':
        return {
          title: 'Voice Learning Mode',
          description: 'Interactive voice conversations for immersive learning',
          icon: <Sparkles className="w-6 h-6 text-pink-500" />,
          reason: 'premium-feature'
        };
      case 'customCurriculum':
        return {
          title: 'Custom Curriculum Paths',
          description: 'Personalized learning journeys tailored to your child',
          icon: <Users className="w-6 h-6 text-indigo-500" />,
          reason: 'premium-feature'
        };
      default:
        return {
          title: 'Premium Feature',
          description: 'This feature is available with Global Citizen subscription',
          icon: <Crown className="w-6 h-6 text-blue-500" />,
          reason: 'premium-feature'
        };
    }
  };

  const featureInfo = getFeatureInfo();

  // If graceful degradation is enabled, show a limited version
  if (gracefulDegradation && fallback) {
    return (
      <div className="relative">
        {fallback}
        <div className="absolute inset-0 bg-gray-50/80 backdrop-blur-sm rounded-lg flex items-center justify-center">
          <Card className="max-w-sm mx-4 border-blue-200 bg-blue-50">
            <CardContent className="p-4 text-center">
              <div className="mb-3">
                {featureInfo.icon}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">
                {featureInfo.title}
              </h3>
              <p className="text-sm text-gray-600 mb-3">
                {featureInfo.description}
              </p>
              <Button
                size="sm"
                onClick={() => setUpgradeModalOpen(true)}
                className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white"
                data-testid={`button-upgrade-${feature}`}
              >
                <Crown className="w-4 h-4 mr-2" />
                Upgrade to Access
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Default locked state
  return (
    <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-green-50">
      <CardContent className="p-6 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-white rounded-full shadow-sm border border-blue-200">
            <Lock className="w-8 h-8 text-blue-500" />
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <div className="flex items-center justify-center gap-2">
            {featureInfo.icon}
            <h3 className="text-lg font-semibold text-gray-900">
              {featureInfo.title}
            </h3>
          </div>
          
          <p className="text-gray-600 max-w-md mx-auto">
            {featureInfo.description}
          </p>

          {isExplorer && (
            <div className="flex items-center justify-center gap-2">
              <Badge className="bg-blue-100 text-blue-700">Explorer Plan</Badge>
              <ArrowRight className="w-4 h-4 text-gray-400" />
              <Badge className="bg-green-100 text-green-700">Global Citizen</Badge>
            </div>
          )}
        </div>

        {/* Upgrade Benefits */}
        <div className="space-y-3 mb-6">
          <h4 className="font-medium text-gray-900">With Global Citizen ($37.50/month):</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
            <div className="flex items-center gap-2 text-green-700">
              <Brain className="w-4 h-4" />
              <span>Unlimited AI sessions</span>
            </div>
            <div className="flex items-center gap-2 text-green-700">
              <Users className="w-4 h-4" />
              <span>Up to 6 children</span>
            </div>
            <div className="flex items-center gap-2 text-green-700">
              <BarChart3 className="w-4 h-4" />
              <span>Advanced analytics</span>
            </div>
            <div className="flex items-center gap-2 text-green-700">
              <Download className="w-4 h-4" />
              <span>Offline learning</span>
            </div>
          </div>
        </div>

        {showUpgradePrompt && (
          <div className="space-y-3">
            <Button
              onClick={() => setUpgradeModalOpen(true)}
              className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-semibold py-3"
              data-testid={`button-upgrade-${feature}-modal`}
            >
              <Crown className="w-4 h-4 mr-2" />
              Start Free Trial - $37.50/month
            </Button>
            
            <div className="text-xs text-gray-600">
              ✨ 7-day free trial • Cancel anytime • Join 2,000+ families
            </div>
          </div>
        )}

        {/* Alternative: Basic version available */}
        {fallback && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-600 mb-2">
              Or continue with limited access:
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // Show the fallback content
                if (contextShowUpgrade) {
                  contextShowUpgrade(featureInfo.reason);
                }
              }}
              data-testid={`button-continue-limited-${feature}`}
            >
              Continue with Explorer
            </Button>
          </div>
        )}
      </CardContent>

      {/* Upgrade Modal */}
      <UpgradePromptModal
        isOpen={upgradeModalOpen}
        onClose={() => setUpgradeModalOpen(false)}
        reason={reason || featureInfo.reason}
        customTitle={`Unlock ${featureInfo.title}`}
        customDescription={featureInfo.description}
      />
    </Card>
  );
};

export default FeatureGate;