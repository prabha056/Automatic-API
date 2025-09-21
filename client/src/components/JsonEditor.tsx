import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface JsonEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

export const JsonEditor: React.FC<JsonEditorProps> = ({ 
  value, 
  onChange, 
  placeholder = '{"example": "value"}', 
  className,
  error = false 
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [lineNumbers, setLineNumbers] = useState<number[]>([1]);

  useEffect(() => {
    const lines = value.split('\n').length;
    setLineNumbers(Array.from({ length: lines }, (_, i) => i + 1));
  }, [value]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onChange(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.currentTarget.selectionStart;
      const end = e.currentTarget.selectionEnd;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newValue);
      
      // Restore cursor position
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  };

  return (
    <div className={cn(
      "json-editor relative overflow-hidden rounded-xl border-2 transition-all duration-300",
      error 
        ? "border-destructive/50 ring-2 ring-destructive/20 bg-destructive/5" 
        : "border-border/50 hover:border-primary/30 focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20",
      className
    )}>
      {/* Line numbers */}
      <div className="absolute left-0 top-0 w-12 sm:w-14 h-full bg-muted/30 border-r border-border/50 flex flex-col items-center pt-4 text-xs sm:text-sm text-muted-foreground/70 font-mono select-none">
        {lineNumbers.map(num => (
          <div key={num} className="h-[1.5em] flex items-center">
            {num}
          </div>
        ))}
      </div>
      
      {/* JSON Input */}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={handleInput}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        className="w-full h-48 sm:h-56 lg:h-64 pl-14 sm:pl-16 pr-4 py-4 bg-transparent text-foreground resize-none focus:outline-none font-mono text-sm sm:text-base leading-6 sm:leading-7 placeholder:text-muted-foreground/50"
        spellCheck={false}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
      />
      
      {/* Bottom border accent */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 rounded-b-xl"></div>
    </div>
  );
};