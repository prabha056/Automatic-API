import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Share } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';

interface ResultDisplayProps {
  result: {
    url: string;
    id: string;
  };
}

export const ResultDisplay: React.FC<ResultDisplayProps> = ({ result }) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({
        title: "Copied!",
        description: `${label} copied to clipboard`,
      });
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please copy manually",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="success-card animate-fade-in shadow-2xl border-success/30">
      <CardHeader className="pb-4">
        <div className="flex items-center space-x-3">
          <div className="h-4 w-4 bg-success rounded-full animate-pulse shadow-lg shadow-success/50" />
          <CardTitle className="text-success-foreground text-xl sm:text-2xl">JSON API Created!</CardTitle>
        </div>
        <CardDescription className="text-base sm:text-lg text-success-foreground/80">
          Your JSON is now accessible via a public API endpoint
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-6 sm:space-y-8">
        {/* Public URL */}
        <div className="space-y-3 sm:space-y-4">
          <label className="text-sm sm:text-base font-semibold text-foreground flex items-center space-x-2">
            <Share className="h-4 w-4 text-primary" />
            <span>Public URL</span>
          </label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
            <div className="flex-1 p-3 sm:p-4 bg-muted/60 rounded-xl border border-border/50 font-mono text-xs sm:text-sm break-all shadow-inner">
              {result.url}
            </div>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(result.url, "URL")}
                className="shrink-0 h-10 px-4 hover:bg-primary/10 hover:border-primary/50"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                <span className="ml-2 hidden sm:inline">Copy</span>
              </Button>
              <Button
                variant="outline"
                size="sm"
                asChild
                className="shrink-0 h-10 px-4 hover:bg-primary/10 hover:border-primary/50"
              >
                <a href={result.url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4" />
                  <span className="ml-2 hidden sm:inline">Open</span>
                </a>
              </Button>
            </div>
          </div>
        </div>

        {/* API ID */}
        <div className="space-y-3 sm:space-y-4">
          <label className="text-sm sm:text-base font-semibold text-foreground">API ID</label>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
            <div className="flex-1 p-3 sm:p-4 bg-muted/60 rounded-xl border border-border/50 font-mono text-xs sm:text-sm shadow-inner">
              {result.id}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => copyToClipboard(result.id, "API ID")}
              className="shrink-0 h-10 px-4 hover:bg-primary/10 hover:border-primary/50"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              <span className="ml-2 hidden sm:inline">Copy</span>
            </Button>
          </div>
        </div>

        {/* Usage Examples */}
        <div className="pt-4 sm:pt-6 border-t border-border/50">
          <h4 className="text-sm sm:text-base font-semibold mb-3 sm:mb-4 flex items-center space-x-2">
            <div className="h-2 w-2 bg-primary rounded-full"></div>
            <span>Usage Examples</span>
          </h4>
          <div className="space-y-3 sm:space-y-4 text-xs sm:text-sm text-muted-foreground">
            <div className="p-3 sm:p-4 bg-muted/30 rounded-lg border border-border/30">
              <p className="font-medium text-foreground mb-1">JavaScript/TypeScript:</p>
              <code className="bg-muted/50 px-2 py-1 rounded text-xs sm:text-sm">fetch('{result.url}')</code>
            </div>
            <div className="p-3 sm:p-4 bg-muted/30 rounded-lg border border-border/30">
              <p className="font-medium text-foreground mb-1">cURL:</p>
              <code className="bg-muted/50 px-2 py-1 rounded text-xs sm:text-sm">curl {result.url}</code>
            </div>
            <div className="p-3 sm:p-4 bg-muted/30 rounded-lg border border-border/30">
              <p className="font-medium text-foreground mb-1">Direct Access:</p>
              <p>Open the URL directly in your browser</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};