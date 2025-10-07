import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FileText, Sparkles } from 'lucide-react';

interface SummaryTabProps {
  summary?: string;
}

const SummaryTab = ({ summary }: SummaryTabProps) => {
  if (!summary) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No Summary Available</h3>
          <p className="text-muted-foreground">
            Summary will be generated automatically when the video is processed.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">AI-Generated Summary</h3>
      </div>
      
      <ScrollArea className="h-[320px] pr-4">
        <Card className="border-border bg-muted/30">
          <CardContent className="p-4">
            <div className="prose prose-sm max-w-none">
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                {summary}
              </p>
            </div>
          </CardContent>
        </Card>
      </ScrollArea>
    </div>
  );
};

export default SummaryTab;