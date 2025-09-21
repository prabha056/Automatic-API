import React, { useState } from 'react';
import { JsonEditor } from '@/components/JsonEditor';
import { FileUpload } from '@/components/FileUpload';
import { ResultDisplay } from '@/components/ResultDisplay';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Loader2, Zap, Code2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ApiResult {
  url: string;
  id: string;
}

export default function JsonApiTool() {
  const [jsonText, setJsonText] = useState('');
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { toast } = useToast();

  async function sendJson(jsonObj: Record<string, unknown>) {
    setLoading(true);
    setError('');
    setResult(null);
    
    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jsonObj),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');
      setResult(data);
      toast({
        title: "Success!",
        description: "Your JSON API is now live",
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error occurred';
      setError(errorMessage);
      toast({
        title: "Upload failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  function handlePasteSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!jsonText.trim()) {
      setError('Please enter some JSON data');
      return;
    }
    
    try {
      const parsed = JSON.parse(jsonText);
      sendJson(parsed);
    } catch (err) {
      setError('Invalid JSON. Please fix syntax errors and try again.');
    }
  }

  function handleFileUpload(file: File) {
    setError('');
    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        try {
          const parsed = JSON.parse(result);
          setJsonText(result); // Show the content in the editor
          sendJson(parsed);
        } catch (err) {
          setError('Invalid JSON file. Please check the file format.');
        }
      }
    };
    reader.readAsText(file);
  }

  function handleError(errorMessage: string) {
    setError(errorMessage);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="max-w-7xl mx-auto space-y-8 sm:space-y-12">
          {/* Header */}
          <div className="text-center space-y-6 sm:space-y-8">
            <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
              <div className="p-4 sm:p-6 bg-primary/10 rounded-2xl shadow-lg">
                <Code2 className="h-10 w-10 sm:h-12 sm:w-12 text-primary" />
              </div>
              <div className="text-center sm:text-left">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-primary via-primary-glow to-primary bg-clip-text text-transparent leading-tight">
                  JSON → Public API
                </h1>
                <div className="mt-2 flex items-center justify-center sm:justify-start space-x-2">
                  <div className="h-1 w-8 bg-gradient-to-r from-primary to-primary-glow rounded-full"></div>
                  <div className="h-1 w-4 bg-gradient-to-r from-primary-glow to-primary rounded-full"></div>
                </div>
              </div>
            </div>
            <p className="text-lg sm:text-xl lg:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Transform your JSON data into a public API endpoint instantly. 
              <br className="hidden sm:block" />
              <span className="text-primary font-medium">Paste your data</span> or <span className="text-primary font-medium">upload a file</span> to get a shareable URL in seconds.
            </p>
          </div>

          {/* Main Content */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8 lg:gap-12">
            {/* JSON Input Section */}
          <Card className="bg-card/60 backdrop-blur-md border-border/50 shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-[1.01]">
            <CardHeader className="pb-6">
              <CardTitle className="flex items-center space-x-3 text-xl sm:text-2xl">
                <div className="p-2 bg-primary/20 rounded-lg">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <span>Input JSON Data</span>
              </CardTitle>
              <CardDescription className="text-base sm:text-lg text-muted-foreground/80">
                Paste your JSON or upload a file to create an API endpoint
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 sm:space-y-8">
              {/* JSON Editor */}
              <form onSubmit={handlePasteSubmit} className="space-y-4">
                <JsonEditor
                  value={jsonText}
                  onChange={setJsonText}
                  error={!!error && !loading}
                  placeholder='{\n  "message": "Hello World",\n  "data": [\n    {"id": 1, "name": "Alice"},\n    {"id": 2, "name": "Bob"}\n  ]\n}'
                />
                
                <Button 
                  type="submit" 
                  disabled={loading || !jsonText.trim()}
                  className="btn-primary w-full h-12 sm:h-14 text-base sm:text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-3 h-5 w-5 animate-spin" />
                      <span className="loading-dots text-base sm:text-lg">Creating API</span>
                    </>
                  ) : (
                    <>
                      <Zap className="mr-2 h-5 w-5" />
                      Create Public API
                    </>
                  )}
                </Button>
              </form>

              <Separator />

              {/* File Upload */}
              <FileUpload
                onFileUpload={handleFileUpload}
                onError={handleError}
                loading={loading}
              />
            </CardContent>
          </Card>

          {/* Results Section */}
          <div className="space-y-6 sm:space-y-8">
            {/* Error Display */}
            {error && !loading && (
              <Card className="error-card animate-fade-in shadow-lg border-destructive/30">
                <CardContent className="pt-6">
                  <div className="flex items-center space-x-3">
                    <div className="h-4 w-4 bg-destructive rounded-full animate-pulse" />
                    <p className="text-base sm:text-lg font-semibold">Error</p>
                  </div>
                  <p className="mt-3 text-sm sm:text-base text-destructive-foreground leading-relaxed">{error}</p>
                </CardContent>
              </Card>
            )}

            {/* Loading State */}
            {loading && (
              <Card className="bg-card/60 backdrop-blur-md border-border/50 shadow-xl animate-fade-in">
                <CardContent className="pt-8 pb-8">
                  <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <div className="text-center sm:text-left">
                      <p className="text-lg sm:text-xl font-semibold">Processing JSON...</p>
                      <p className="text-sm sm:text-base text-muted-foreground mt-1">Creating your public API endpoint</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Success Result */}
            {result && <ResultDisplay result={result} />}

            {/* Instructions */}
            {!result && !loading && (
              <Card className="bg-card/40 backdrop-blur-sm border-dashed border-border/50 shadow-lg hover:shadow-xl transition-all duration-300">
                <CardHeader className="pb-4">
                  <CardTitle className="text-xl sm:text-2xl flex items-center space-x-3">
                    <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                      <Code2 className="h-4 w-4 text-primary" />
                    </div>
                    <span>How it works</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 sm:space-y-6">
                  <div className="flex items-start space-x-4">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground flex items-center justify-center text-sm font-bold shadow-lg">1</div>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed pt-1">Enter your JSON data in the editor or upload a .json file</p>
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground flex items-center justify-center text-sm font-bold shadow-lg">2</div>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed pt-1">Click "Create Public API" to generate your endpoint</p>
                  </div>
                  <div className="flex items-start space-x-4">
                    <div className="h-8 w-8 rounded-full bg-gradient-to-r from-primary to-primary-glow text-primary-foreground flex items-center justify-center text-sm font-bold shadow-lg">3</div>
                    <p className="text-sm sm:text-base text-muted-foreground leading-relaxed pt-1">Get a public URL that serves your JSON data instantly</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
