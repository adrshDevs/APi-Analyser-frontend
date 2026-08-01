import { useState, useEffect } from 'react';
import { ArrowLeft, Check, X, Info, Loader2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard({ data, onBack }) {
  if (!data) return null;
  const [chartData, setChartData] = useState([]);
  const [isBenchmarking, setIsBenchmarking] = useState(true);

  useEffect(() => {
    if (!data) return;
    
    let isMounted = true;
    
    const fetchBenchmark = async () => {
      setIsBenchmarking(true);
      try {
        // Grab the dynamic URL from Vercel, falling back to localhost for local testing
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";
        
        const response = await fetch(`${API_URL}/api/benchmark`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: data.url, requests: 20 })
        });
        
        if (response.ok) {
          const result = await response.json();
          if (isMounted && result.latencies && result.latencies.length > 0) {
            const newChartData = result.latencies.map((latency, i) => ({
              name: `Req ${i + 1}`,
              latency: latency
            }));
            setChartData(newChartData);
          } else if (isMounted) {
            setChartData(Array.from({ length: 20 }).map((_, i) => ({
              name: `Req ${i + 1}`,
              latency: data.performance.total_time_ms
            })));
          }
        }
      } catch (err) {
        console.error("Benchmark failed", err);
      } finally {
        if (isMounted) setIsBenchmarking(false);
      }
    };
    
    fetchBenchmark();
    
    return () => { isMounted = false; };
  }, [data]);

  const getHealthColor = (score) => {
    if (score < 5) return "text-danger";
    if (score < 8) return "text-warning";
    return "text-success";
  };

  const getMetricColor = (val, isDanger, isWarning) => {
    if (isDanger) return "text-danger";
    if (isWarning) return "text-warning";
    return "text-success";
  }

  return (
    <div className="flex-1 w-full max-w-[1600px] mx-auto px-6 sm:px-8 lg:px-12 py-8 md:py-12 space-y-10 md:space-y-12 fade-in animate-in duration-700">
      
      {/* Header & Hero Metrics */}
      <div className="space-y-8 md:space-y-10">
        <button 
          onClick={onBack}
          className="flex items-center w-fit text-xs font-semibold text-muted hover:text-primary transition-colors group tracking-widest uppercase"
        >
          <ArrowLeft strokeWidth={2} className="w-3 h-3 mr-2 group-hover:-translate-x-1 transition-transform" />
          New Analysis
        </button>
        
        <div>
          <h2 className="text-4xl md:text-5xl font-semibold tracking-tight break-all text-foreground leading-tight">
            {data.url}
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 border-t border-border">
          <HeroMetric 
            label="Response Time"
            value={data.performance.total_time_ms}
            suffix="ms"
            color={getMetricColor(
              data.performance.total_time_ms, 
              data.performance.total_time_ms >= 1000, 
              data.performance.total_time_ms >= 500 && data.performance.total_time_ms < 1000
            )}
          />
          <HeroMetric 
            label="Status Code"
            value={data.http_info.status_code}
            color={getMetricColor(
              data.http_info.status_code, 
              data.http_info.status_code >= 400, 
              false
            )}
            info="Indicates whether the specific API request was successfully completed."
          />
          <HeroMetric 
            label="Response Size"
            value={(data.response_size_bytes / 1024).toFixed(2)}
            suffix="KB"
            color="text-foreground"
          />
          <HeroMetric 
            label="API Rating"
            value={`${data.health_score}`}
            suffix="/10"
            color={getHealthColor(data.health_score)}
          />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-20 pt-8 border-t border-border">
        
        {/* Column 1: Response Details */}
        <div className="lg:col-span-3 space-y-6">
          <h3 className="text-xl font-semibold tracking-tight">Response Details</h3>
          <div className="flex flex-col">
            <DetailRow label="Server" value={data.http_info.server} />
            <DetailRow label="Content-Type" value={data.http_info.content_type} />
            <DetailRow label="Content-Length" value={data.http_info.content_length} />
            <DetailRow label="Valid JSON" value={data.is_valid_json ? "Yes" : "No"} />
          </div>
        </div>

        {/* Column 2: Security Checklist */}
        <div className="lg:col-span-4 space-y-6">
          <h3 className="text-xl font-semibold tracking-tight flex items-center justify-between">
            Security Profile
            <span className={`text-sm font-semibold ${getHealthColor(data.security.score)}`}>
              {data.security.score}/{data.security.max_score}
            </span>
          </h3>
          <div className="flex flex-col">
            <SecurityItem 
              label="HTTPS Enabled" 
              passed={data.security.https_enabled} 
              info="Ensures the connection is encrypted."
            />
            <SecurityItem 
              label="CORS Configured" 
              passed={data.security.cors_enabled} 
              info="Allows or restricts resources to be requested from another domain."
            />
            <SecurityItem 
              label="Strict-Transport-Security" 
              passed={data.security.hsts_enabled} 
              info="Forces browsers to only connect via HTTPS."
            />
            <SecurityItem 
              label="X-Content-Type-Options" 
              passed={data.security.x_content_type_options} 
              info="Prevents browsers from MIME-sniffing a response away from the declared content type."
            />
            <SecurityItem 
              label="X-Frame-Options" 
              passed={data.security.x_frame_options} 
              info="Prevents the site from being framed, protecting against clickjacking."
            />
          </div>
        </div>

        {/* Column 3: Latency Chart */}
        <div className="md:col-span-2 lg:col-span-5 space-y-6">
          <h3 className="text-xl font-semibold tracking-tight">Latency Over Time</h3>
          <div className="h-[320px] lg:h-full lg:min-h-[350px] w-full">
            {isBenchmarking ? (
              <div className="w-full h-full min-h-[320px] flex flex-col items-center justify-center space-y-4 border border-border/50 rounded-xl bg-panel/30">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
                <p className="text-sm font-medium text-muted">Running concurrent load test...</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 20 }}>
                <defs>
                  <linearGradient id="colorLatency" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.08}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(150,150,150,0.15)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--muted)" tick={{fill: 'var(--muted)', fontSize: 11}} axisLine={false} tickLine={false} dy={15} />
                <YAxis stroke="var(--muted)" tick={{fill: 'var(--muted)', fontSize: 11}} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', borderRadius: '8px', padding: '12px', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                  itemStyle={{ color: 'var(--foreground)', fontWeight: 600 }}
                  labelStyle={{ color: 'var(--muted)', fontSize: '12px', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}
                />
                <Area type="monotone" dataKey="latency" stroke="var(--primary)" strokeWidth={2.5} fillOpacity={1} fill="url(#colorLatency)" activeDot={{ r: 5, fill: 'var(--bg)', stroke: 'var(--primary)', strokeWidth: 2 }} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HeroMetric({ label, value, suffix, color, info }) {
  return (
    <div className="flex flex-col space-y-3">
      <div className="flex items-center gap-1.5">
        <span className="text-sm font-bold tracking-widest text-foreground/90 uppercase">{label}</span>
        {info && (
          <div className="relative flex items-center group/tooltip">
            <Info className="w-3.5 h-3.5 text-muted hover:text-primary cursor-help transition-colors" />
            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 hidden group-hover/tooltip:block w-48 p-2 bg-panel border border-border text-foreground text-xs rounded-lg shadow-lg z-10 text-center font-normal tracking-normal normal-case">
              {info}
              <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-border"></div>
            </div>
          </div>
        )}
      </div>
      <div className={`text-4xl md:text-5xl font-semibold tracking-tighter ${color}`}>
        {value}
        {suffix && <span className="text-xl md:text-2xl text-muted font-normal tracking-tight ml-1">{suffix}</span>}
      </div>
    </div>
  );
}

function SecurityItem({ label, passed, info }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-border last:border-0 group">
      <div className="flex items-center gap-2">
        <span className="text-sm font-medium text-foreground">{label}</span>
        {info && (
          <div className="relative flex items-center group/tooltip">
            <Info className="w-3.5 h-3.5 text-muted/50 group-hover:text-muted cursor-help transition-colors" />
            <div className="absolute bottom-full mb-2 left-0 hidden group-hover/tooltip:block w-48 p-2 bg-panel border border-border text-foreground text-xs rounded-lg shadow-lg z-10 font-normal tracking-normal normal-case">
              {info}
              <div className="absolute top-full left-2 border-4 border-transparent border-t-border"></div>
            </div>
          </div>
        )}
      </div>
      {passed ? (
        <Check strokeWidth={2.5} className="w-4 h-4 text-success" />
      ) : (
        <X strokeWidth={2.5} className="w-4 h-4 text-muted/50" />
      )}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-border last:border-0">
      <span className="text-sm font-medium text-muted">{label}</span>
      <span className="text-sm font-medium text-foreground truncate max-w-[60%] text-right">{value || "N/A"}</span>
    </div>
  );
}
