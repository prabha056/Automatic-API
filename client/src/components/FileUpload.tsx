import React, { useState, useCallback } from 'react';
import { Upload, File, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface FileUploadProps {
  onFileUpload: (file: File) => void;
  onError: (error: string) => void;
  loading?: boolean;
  className?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({ 
  onFileUpload, 
  onError, 
  loading = false,
  className 
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragOver(true);
    }
  }, []);

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleFile(file);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      handleFile(file);
    }
  };

  const handleFile = (file: File) => {
    if (!file.name.endsWith('.json') && file.type !== 'application/json') {
      onError('Please select a valid JSON file.');
      return;
    }
    
    setSelectedFile(file);
    onFileUpload(file);
  };

  const clearFile = () => {
    setSelectedFile(null);
  };

  return (
    <div className={cn("space-y-4 sm:space-y-6", className)}>
      {/* Drag & Drop Zone */}
      <div
        className={cn(
          "drop-zone cursor-pointer relative rounded-xl border-2 border-dashed transition-all duration-300 hover:scale-[1.01]",
          isDragOver 
            ? "border-primary bg-primary/5 shadow-lg scale-[1.02]" 
            : "border-muted-foreground/30 hover:border-primary/50",
          loading && "pointer-events-none opacity-50"
        )}
        onDragEnter={handleDragIn}
        onDragLeave={handleDragOut}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept=".json,application/json"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={loading}
        />
        
        <div className="text-center p-6 sm:p-8">
          <div className="relative">
            <Upload className={cn(
              "mx-auto h-12 w-12 sm:h-16 sm:w-16 mb-4 sm:mb-6 transition-all duration-300",
              isDragOver ? "text-primary scale-110" : "text-muted-foreground"
            )} />
            {isDragOver && (
              <div className="absolute inset-0 mx-auto h-12 w-12 sm:h-16 sm:w-16 bg-primary/20 rounded-full animate-pulse"></div>
            )}
          </div>
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-lg sm:text-xl font-semibold text-foreground">
              {isDragOver ? 'Drop your JSON file here' : 'Drag & drop JSON file'}
            </h3>
            <p className="text-sm sm:text-base text-muted-foreground">
              or <Button variant="link" className="p-0 h-auto font-medium text-primary hover:text-primary/80">browse files</Button>
            </p>
            <div className="text-xs sm:text-sm text-muted-foreground/70">
              Supports .json files up to 10MB
            </div>
          </div>
        </div>
      </div>

      {/* Selected File Display */}
      {selectedFile && (
        <div className="flex items-center justify-between p-4 sm:p-5 bg-muted/40 rounded-xl border border-border/50 shadow-lg animate-fade-in">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="p-2 bg-primary/20 rounded-lg">
              <File className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm sm:text-base font-medium text-foreground">{selectedFile.name}</p>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearFile}
            className="h-8 w-8 sm:h-10 sm:w-10 p-0 hover:bg-destructive/10 hover:text-destructive"
          >
            <X className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
      )}
    </div>
  );
};