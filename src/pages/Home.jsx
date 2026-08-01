import { useState } from 'react';
import { Search, ArrowRight, Gauge, ShieldCheck, Activity } from 'lucide-react';

export default function Home({ onAnalyze, isLoading, error }) {
  const [url, setUrl] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (url) {
      let finalUrl = url;
      if (!/^https?:\/\//i.test(url)) {
        finalUrl = `https://${url}`;
      }
      onAnalyze(finalUrl);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center pt-24 md:pt-32 lg:pt-40 p-4">
      <div className="max-w-[1400px] w-full text-center space-y-6 z-10 fade-in slide-in-from-bottom-4 animate-in duration-700">
        <h2 className="text-5xl md:text-6xl lg:text-7xl font-semibold tracking-tight text-foreground">
          Analyze APIs. Simply.
        </h2>
        <p className="text-xl md:text-2xl text-muted max-w-5xl mx-auto font-medium">
          Performance, reliability, and security insights for any public REST API endpoint.
        </p>

        <form onSubmit={handleSubmit} className="relative max-w-3xl mx-auto mt-20 transition-all">
          <div className="relative group flex items-center shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.08)] transition-shadow duration-300">
            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
              <Search strokeWidth={1.5} className="h-6 w-6 text-muted group-focus-within:text-primary transition-colors" />
            </div>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="block w-full pl-16 pr-40 py-6 bg-panel border border-border rounded-2xl text-xl focus:ring-4 focus:ring-primary/5 focus:border-primary/20 transition-all outline-none placeholder:text-muted/40 font-medium"
              placeholder="api.example.com/v1/users"
              required
            />
            <div className="absolute inset-y-2 right-2">
              <button
                type="submit"
                disabled={isLoading || !url}
                className="h-full px-8 bg-primary hover:opacity-80 text-background rounded-xl font-medium transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group/btn text-base"
              >
                {isLoading ? (
                  <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    Analyze
                    <ArrowRight strokeWidth={2} className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>
          </div>
          {error && (
            <p className="mt-6 text-danger text-sm bg-danger/5 border border-danger/10 p-4 rounded-xl text-left font-medium">
              {error}
            </p>
          )}
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-24 mt-20 text-center px-4 md:px-12">
          <FeatureCard 
            icon={Gauge}
            title="Performance Metrics" 
            description="Measure connection time and total latency to optimize your backend." 
          />
          <FeatureCard 
            icon={ShieldCheck}
            title="Security Checks" 
            description="Verify critical HTTP security headers like CORS and X-Frame-Options." 
          />
          <FeatureCard 
            icon={Activity}
            title="Load Testing" 
            description="Run concurrent benchmark requests to measure average latency." 
          />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ title, description, icon: Icon }) {
  return (
    <div className="flex flex-col items-center p-8 transition-all duration-300 rounded-2xl group hover:bg-black/[0.02] dark:hover:bg-white/[0.02]">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-primary/5 text-primary mb-6 group-hover:scale-110 transition-transform duration-300">
        <Icon className="w-8 h-8" strokeWidth={1.5} />
      </div>
      <h3 className="text-xl font-semibold mb-3 tracking-tight text-foreground">{title}</h3>
      <p className="text-muted text-base font-medium leading-relaxed max-w-[250px]">{description}</p>
    </div>
  );
}
