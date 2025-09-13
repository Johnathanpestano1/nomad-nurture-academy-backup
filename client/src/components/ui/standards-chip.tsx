import React from 'react';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Shield, Award, CheckCircle } from 'lucide-react';

interface ActivityStandard {
  id: string;
  confidence: number;
  method: string;
  isVerified: boolean;
  standard: {
    id: string;
    code: string;
    title: string;
    subject: string;
    gradeBand: string;
    framework: {
      code: string;
      name: string;
    };
  };
}

interface StandardsChipProps {
  activityId: string;
  frameworkCode?: string;
  maxDisplay?: number;
  showConfidence?: boolean;
  size?: 'sm' | 'default';
}

const getFrameworkColor = (frameworkCode: string) => {
  switch (frameworkCode) {
    case 'ACARA': return 'bg-blue-100 text-blue-800 border-blue-300';
    case 'UK-KS': return 'bg-green-100 text-green-800 border-green-300';
    case 'CCSS': return 'bg-purple-100 text-purple-800 border-purple-300';
    case 'NGSS': return 'bg-orange-100 text-orange-800 border-orange-300';
    default: return 'bg-gray-100 text-gray-800 border-gray-300';
  }
};

const getConfidenceIcon = (confidence: number, isVerified: boolean) => {
  if (isVerified) return <CheckCircle className="h-3 w-3 text-green-600" />;
  if (confidence >= 0.9) return <Award className="h-3 w-3 text-gold-600" />;
  if (confidence >= 0.7) return <Shield className="h-3 w-3 text-blue-600" />;
  return null;
};

export const StandardsChip: React.FC<StandardsChipProps> = ({
  activityId,
  frameworkCode,
  maxDisplay = 3,
  showConfidence = false,
  size = 'default'
}) => {
  const { data: standards = [], isLoading, error } = useQuery<ActivityStandard[]>({
    queryKey: ['/api/activities', activityId, 'standards', frameworkCode],
    queryFn: async () => {
      const params = frameworkCode ? `?framework=${frameworkCode}` : '';
      const response = await apiRequest(`/api/activities/${activityId}/standards${params}`);
      return response.standards || [];
    },
    enabled: !!activityId
  });

  if (isLoading) {
    return (
      <div className="flex gap-1">
        {[1, 2].map(i => (
          <div
            key={i}
            className={`animate-pulse bg-gray-200 rounded-full ${
              size === 'sm' ? 'h-4 w-12' : 'h-5 w-16'
            }`}
          />
        ))}
      </div>
    );
  }

  if (error || standards.length === 0) {
    return null;
  }

  const displayStandards = standards.slice(0, maxDisplay);
  const remainingCount = standards.length - maxDisplay;

  return (
    <TooltipProvider>
      <div className="flex flex-wrap gap-1" data-testid={`standards-chip-${activityId}`}>
        {displayStandards.map((item) => (
          <Tooltip key={item.id}>
            <TooltipTrigger asChild>
              <Badge
                variant="outline"
                className={`${getFrameworkColor(item.standard.framework.code)} ${
                  size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2 py-1'
                } flex items-center gap-1 cursor-help`}
                data-testid={`standard-chip-${item.standard.code}`}
              >
                {showConfidence && getConfidenceIcon(item.confidence, item.isVerified)}
                {item.standard.code}
              </Badge>
            </TooltipTrigger>
            <TooltipContent side="bottom" className="max-w-sm">
              <div className="space-y-1">
                <div className="font-medium text-sm">{item.standard.title}</div>
                <div className="text-xs text-gray-600">
                  {item.standard.framework.name} • {item.standard.subject} • {item.standard.gradeBand}
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span>Confidence: {(item.confidence * 100).toFixed(0)}%</span>
                  <span className="text-gray-400">•</span>
                  <span className={item.method === 'auto' ? 'text-blue-600' : 'text-green-600'}>
                    {item.method === 'auto' ? 'Auto-mapped' : 'Manually verified'}
                  </span>
                </div>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}
        
        {remainingCount > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge
                variant="outline"
                className={`bg-gray-50 text-gray-600 border-gray-300 ${
                  size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2 py-1'
                } cursor-help`}
                data-testid={`more-standards-${activityId}`}
              >
                +{remainingCount}
              </Badge>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <div className="text-sm">
                {remainingCount} more standard{remainingCount !== 1 ? 's' : ''} covered
              </div>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
};

export default StandardsChip;