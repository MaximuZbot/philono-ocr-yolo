import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorInfo: any | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    try {
      // Try to parse the error message as JSON (from handleFirestoreError)
      const parsedError = JSON.parse(error.message);
      return { hasError: true, errorInfo: parsedError };
    } catch (e) {
      return { hasError: true, errorInfo: { error: error.message } };
    }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleGlobalError = (event: ErrorEvent | PromiseRejectionEvent) => {
    event.preventDefault();
    const error = 'error' in event ? event.error : event.reason;
    
    if (error instanceof Error) {
      try {
        const parsedError = JSON.parse(error.message);
        if (parsedError && parsedError.error && parsedError.operationType) {
          this.setState({ hasError: true, errorInfo: parsedError });
        }
      } catch (e) {
        // Not a JSON error, ignore or handle differently
      }
    }
  };

  public componentDidMount() {
    window.addEventListener('error', this.handleGlobalError);
    window.addEventListener('unhandledrejection', this.handleGlobalError);
  }

  public componentWillUnmount() {
    window.removeEventListener('error', this.handleGlobalError);
    window.removeEventListener('unhandledrejection', this.handleGlobalError);
  }

  public render() {
    if (this.state.hasError) {
      const { errorInfo } = this.state;
      
      return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#0a0a0a] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-white/10 p-8 max-w-md w-full">
            <div className="w-12 h-12 bg-red-100 dark:bg-red-500/20 text-red-600 dark:text-red-400 rounded-full flex items-center justify-center mb-6">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            
            <h1 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
              Database Permission Error
            </h1>
            
            <div className="text-sm text-slate-600 dark:text-slate-400 mb-6 space-y-4">
              <p>
                The application encountered a permission error while trying to access the database.
              </p>
              
              {errorInfo && (
                <div className="bg-slate-100 dark:bg-slate-800 p-4 rounded-xl font-mono text-xs overflow-auto">
                  <p className="font-semibold text-slate-900 dark:text-white mb-1">Details:</p>
                  <p><span className="text-slate-500">Operation:</span> {errorInfo.operationType}</p>
                  <p><span className="text-slate-500">Path:</span> {errorInfo.path}</p>
                  <p className="mt-2 text-red-500">{errorInfo.error}</p>
                </div>
              )}
              
              <p>
                If you are the developer, please check your Firebase Firestore Security Rules in the Firebase Console.
              </p>
            </div>
            
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-medium py-2.5 px-4 rounded-xl transition-colors"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
