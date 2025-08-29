import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MessageSquare } from 'lucide-react';

interface RecentInteraction {
  id: string;
  type: string;
  subject: string;
  duration: number;
  timestamp: string;
  model: string;
  tokens: number;
  costCents: number;
}

interface RecentInteractionsListProps {
  interactions: RecentInteraction[];
}

const InteractionItem = React.memo<{ interaction: RecentInteraction }>(({ interaction }) => {
  const formatCost = React.useCallback((cents: number) => `$${(cents / 100).toFixed(2)}`, []);
  const formatTokens = React.useCallback((tokens: number) => tokens.toLocaleString(), []);

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-2">
      <div className="flex items-center gap-3">
        <Badge variant="outline" className="capitalize">
          {interaction.type}
        </Badge>
        <div>
          <div className="text-sm font-medium">{interaction.subject}</div>
          <div className="text-xs text-gray-500">
            {new Date(interaction.timestamp).toLocaleDateString()} • {interaction.duration}min
          </div>
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm font-medium">
          {interaction.model === 'deepseek' ? '🔥 DeepSeek' : '🤖 GPT-4o'}
        </div>
        <div className="text-xs text-gray-500">
          {formatTokens(interaction.tokens)} tokens • {formatCost(interaction.costCents)}
        </div>
      </div>
    </div>
  );
});

InteractionItem.displayName = 'InteractionItem';

const RecentInteractionsList = React.memo<RecentInteractionsListProps>(({ interactions }) => {
  const visibleInteractions = React.useMemo(() => {
    return interactions.slice(0, 10); // Limit to 10 most recent
  }, [interactions]);

  if (visibleInteractions.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-600" />
          Recent AI Interactions
        </CardTitle>
      </CardHeader>
      <CardContent className="max-h-96 overflow-y-auto">
        <div className="space-y-2">
          {visibleInteractions.map((interaction) => (
            <InteractionItem key={interaction.id} interaction={interaction} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
});

RecentInteractionsList.displayName = 'RecentInteractionsList';

export default RecentInteractionsList;