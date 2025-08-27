import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface Child {
  id: string;
  name: string;
  age: number;
  ageGroup: string;
  enrolledAt: string;
  avatar?: string;
}

interface ChildSelectorProps {
  children: Child[];
  selectedChild: string;
  onChildSelect: (childId: string) => void;
}

const ChildSelector = React.memo<ChildSelectorProps>(({ children, selectedChild, onChildSelect }) => {
  const handleChildSelect = React.useCallback((childId: string) => {
    onChildSelect(childId);
  }, [onChildSelect]);

  if (children.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center gap-4 flex-wrap">
          <span className="font-medium text-gray-700">Viewing data for:</span>
          <div className="flex gap-2">
            {children.map((child) => (
              <Button
                key={child.id}
                variant={selectedChild === child.id ? 'default' : 'outline'}
                onClick={() => handleChildSelect(child.id)}
                className="flex items-center gap-2"
                data-testid={`button-child-${child.name.toLowerCase()}`}
              >
                {child.avatar && (
                  <img
                    src={child.avatar}
                    alt={child.name}
                    className="w-6 h-6 rounded-full"
                  />
                )}
                {child.name} ({child.age})
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
});

ChildSelector.displayName = 'ChildSelector';

export default ChildSelector;