"use client";

import { Component, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error boundary component that catches JavaScript errors in child components
 * and displays a fallback UI instead of crashing the whole app.
 */
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // You can log the error to an error reporting service here
    console.error("Error caught by boundary:", error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return <ErrorFallback error={this.state.error} onRetry={this.handleRetry} />;
    }

    return this.props.children;
  }
}

function ErrorFallback({ error, onRetry }: { error: Error | null; onRetry: () => void }) {
  const { messages: { errors } } = useLanguage();

  return (
    <div className="flex min-h-[400px] items-center justify-center p-4">
      <Card className="max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            {errors.title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{errors.description}</p>
          {error && (
            <details className="rounded-lg bg-muted p-3 text-xs">
              <summary className="cursor-pointer font-medium">{errors.details}</summary>
              <pre className="mt-2 overflow-auto whitespace-pre-wrap break-words">
                {error.message}
              </pre>
            </details>
          )}
          <Button onClick={onRetry} className="w-full">
            <RefreshCw className="mr-2 h-4 w-4" />
            {errors.tryAgain}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * A simpler error state component for use with React Query errors
 */
interface QueryErrorStateProps {
  error: Error | null;
  onRetry?: () => void;
  message?: string;
}

export function QueryErrorState({
  error,
  onRetry,
  message,
}: QueryErrorStateProps) {
  const { messages: { common, errors } } = useLanguage();

  return (
    <div className="flex flex-col items-center justify-center py-8 text-center">
      <AlertTriangle className="h-12 w-12 text-destructive/50" />
      <p className="mt-4 font-medium text-destructive">{message ?? errors.loadFailed}</p>
      {error && (
        <p className="mt-1 text-sm text-muted-foreground">
          {error.message || errors.unexpected}
        </p>
      )}
      {onRetry && (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          <RefreshCw className="mr-2 h-4 w-4" />
          {common.retry}
        </Button>
      )}
    </div>
  );
}
