import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CheckSquare, ListTodo, Target } from 'lucide-react';

interface ActionItemsTabProps {
  actionItems?: string[];
}

const ActionItemsTab = ({ actionItems }: ActionItemsTabProps) => {
  if (!actionItems || actionItems.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <ListTodo className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Action Items Found</h3>
          <p className="text-muted-foreground">
            Action items will be extracted automatically when the video is processed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Target className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Action Items</h3>
        <Badge variant="secondary" className="ml-2">
          {actionItems.length} {actionItems.length === 1 ? 'item' : 'items'}
        </Badge>
      </div>
      
      <ScrollArea className="h-[320px] pr-4">
        <div className="space-y-3">
          {actionItems.map((item, index) => (
            <Card
              key={index}
              className="border-border bg-muted/30 hover:bg-muted/50 transition-colors"
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    <CheckSquare className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-foreground leading-relaxed">
                      {item}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
};

export default ActionItemsTab;