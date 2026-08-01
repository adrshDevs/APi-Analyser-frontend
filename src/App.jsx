import { useState, useEffect } from 'react';
import { Activity, Moon, Sun } from 'lucide-react';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';

function App() {
  const [reportData, setReportData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  const handleAnalyze = async (url) => {
    setIsLoading(true);
    setError(null);
    setReportData(null);
    
    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const response = await fetch(`${API_URL}/api/analyze`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to analyze API');
      }
      
      const data = await response.json();
      setReportData(data);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setReportData(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col font-sans selection:bg-primary selection:text-background">
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-xl border-b border-border">
        <div className="max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 h-14 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={handleReset}
          >
            <Activity strokeWidth={1.5} className="w-5 h-5 text-primary group-hover:scale-105 transition-transform" />
            <h1 className="text-lg font-semibold tracking-tight text-primary">
              PulseAPI
            </h1>
          </div>
          <nav className="flex items-center gap-6">
            <button
              onClick={() => setIsDark(!isDark)}
              className={`relative inline-flex h-8 w-14 items-center rounded-full transition-colors duration-300 focus:outline-none border border-black/10 dark:border-white/5 ${
                isDark ? 'bg-white/10' : 'bg-black/15'
              }`}
              aria-label="Toggle dark mode"
            >
              <span
                className={`inline-flex items-center justify-center h-6 w-6 transform rounded-full transition-transform duration-300 shadow-[0_2px_8px_rgba(0,0,0,0.15)] ${
                  isDark ? 'translate-x-7 bg-[#3a3a3c] border border-white/10' : 'translate-x-1 bg-white border border-black/5'
                }`}
              >
                {isDark ? (
                  <Moon className="w-3.5 h-3.5 text-white" strokeWidth={2.5} />
                ) : (
                  <Sun className="w-3.5 h-3.5 text-black" strokeWidth={2.5} />
                )}
              </span>
            </button>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-xs font-medium text-muted hover:text-primary transition-colors">
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <main className="flex-grow flex flex-col">
        {!reportData ? (
          <Home onAnalyze={handleAnalyze} isLoading={isLoading} error={error} />
        ) : (
          <Dashboard data={reportData} onBack={handleReset} />
        )}
      </main>
    </div>
  );
}

export default App;
