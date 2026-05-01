import { useState, useEffect } from 'react';
import { FormConfig, Submission } from '../../types';
import { api } from '../../api';
import { ChevronLeft, Download, MessageSquare, Users, Star, ArrowUpRight, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { toast } from 'sonner';

interface AnalyticsProps {
  form: FormConfig;
  onBack: () => void;
}

export function Analytics({ form, onBack }: AnalyticsProps) {
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.getSubmissions(form.id);
        setSubmissions(data);
      } catch (err) {
        toast.error('Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [form.id]);

  const stats = {
    total: submissions.length,
    avgRating: submissions.reduce((acc, s) => {
      const rating = Object.values(s.data).find(v => typeof v === 'number');
      return acc + (rating || 0);
    }, 0) / (submissions.length || 1),
    lastWeek: submissions.filter(s => new Date(s.submittedAt) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length
  };

  // Group by date for chart
  const chartData = submissions.reduce((acc: any[], s) => {
    const date = new Date(s.submittedAt).toLocaleDateString();
    const existing = acc.find(item => item.date === date);
    if (existing) {
      existing.count += 1;
    } else {
      acc.push({ date, count: 1 });
    }
    return acc;
  }, []).slice(-7);

  const exportCSV = () => {
    if (submissions.length === 0) return toast.error('No data to export');
    
    // improvement 2: Export to CSV
    const headers = ['ID', 'Submitted At', ...Object.keys(submissions[0].data)];
    const csvContent = [
      headers.join(','),
      ...submissions.map(s => [
        s.id,
        s.submittedAt,
        ...Object.values(s.data).map(v => `"${v}"`)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${form.title}_results.csv`;
    link.click();
    toast.success('CSV Exported!');
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
    </div>
  );

  return (
    <div className="space-y-10 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <button onClick={onBack} className="flex items-center text-text-muted hover:text-text-main mb-2 transition-colors text-xs font-bold uppercase tracking-widest">
            <ChevronLeft className="w-3 h-3 mr-1" />
            Dashboard
          </button>
          <h2 className="text-3xl font-black text-text-main">
            {form.title}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={exportCSV}
            className="btn-minimal bg-surface text-text-main border border-border-subtle hover:bg-bg px-5 py-2.5 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="card-minimal border-none p-8 flex flex-col justify-center gap-1 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform">
            <Users className="w-32 h-32" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-text-muted opacity-50">Submissions</p>
          <div className="flex items-baseline gap-3">
            <h3 className="text-4xl font-black text-text-main">{stats.total}</h3>
            <div className="flex items-center text-green-500 text-[10px] font-black">
              <TrendingUp className="w-3 h-3 mr-1" />
              <span>+{stats.lastWeek} this week</span>
            </div>
          </div>
        </div>

        <div className="card-minimal border-none p-8 flex flex-col justify-center gap-1 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform">
            <Star className="w-32 h-32" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-text-muted opacity-50">Avg Score</p>
          <div className="flex items-baseline gap-3">
            <h3 className="text-4xl font-black text-text-main">{stats.avgRating.toFixed(1)}</h3>
            <div className="flex items-center text-yellow-500 space-x-0.5">
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} className={`w-3.5 h-3.5 ${i <= Math.round(stats.avgRating) ? 'fill-current' : 'text-slate-200'}`} />
              ))}
            </div>
          </div>
        </div>

        <div className="card-minimal border-none p-8 flex flex-col justify-center gap-1 relative overflow-hidden group">
          <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:scale-110 transition-transform">
            <MessageSquare className="w-32 h-32" />
          </div>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-text-muted opacity-50">Freshness</p>
          <h3 className="text-2xl font-black text-text-main">
            {submissions.length > 0 
              ? new Date(submissions[submissions.length - 1].submittedAt).toLocaleDateString() 
              : 'N/A'
            }
          </h3>
          <p className="text-[9px] font-bold text-text-muted opacity-50 uppercase">Last updated today</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-8 card-minimal border-none p-10 flex flex-col">
          <div className="flex justify-between items-center mb-10">
            <h3 className="font-black text-text-main text-sm uppercase tracking-widest flex items-center gap-3">
              <TrendingUp className="w-4 h-4 text-brand-primary" />
              Volume Trend
            </h3>
            <div className="flex gap-1">
              <div className="h-2 w-12 bg-accent-soft rounded-full"></div>
              <div className="h-2 w-4 bg-brand-primary rounded-full"></div>
            </div>
          </div>
          <div className="h-[340px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fill: '#64748B', fontWeight: 700 }} 
                  dy={15}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 9, fill: '#64748B', fontWeight: 700 }}
                />
                <Tooltip 
                  contentStyle={{ 
                    borderRadius: '16px', 
                    border: 'none', 
                    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)',
                    fontSize: '11px',
                    fontWeight: 700
                  }} 
                />
                <Line 
                  type="step" 
                  dataKey="count" 
                  stroke="#2563EB" 
                  strokeWidth={4} 
                  dot={{ r: 5, fill: '#2563EB', strokeWidth: 3, stroke: '#fff' }}
                  activeDot={{ r: 7, fill: '#2563EB', strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 card-minimal border-none flex flex-col overflow-hidden">
          <div className="p-8 border-b border-border-subtle bg-bg/30">
            <h3 className="font-black text-text-main uppercase tracking-widest text-xs flex items-center justify-between">
              Activity Wall
              <span className="px-2 py-0.5 bg-text-main text-surface text-[9px] rounded-full">{submissions.length}</span>
            </h3>
          </div>
          <div className="flex-1 overflow-y-auto max-h-[460px] p-6 space-y-4">
            {submissions.slice().reverse().map((sub: any) => (
              <div key={sub.id} className="p-4 bg-bg/50 rounded-2xl border border-border-subtle/50 hover:bg-surface hover:shadow-sm transition-all group">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-[9px] font-black text-text-muted opacity-50 uppercase tracking-tighter">{new Date(sub.submittedAt).toLocaleTimeString()}</span>
                    {sub.sentiment && (
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                        sub.sentiment.includes('positive') ? 'bg-green-100 text-green-700' :
                        sub.sentiment.includes('negative') ? 'bg-red-100 text-red-700' : 'bg-slate-200 text-slate-600'
                      }`}>
                        {sub.sentiment}
                      </span>
                    )}
                  </div>
                  <div className="w-1.5 h-1.5 rounded-full bg-brand-primary opacity-0 group-hover:opacity-100 transition-opacity"></div>
                </div>
                <div className="space-y-2">
                  {Object.entries(sub.data).slice(0, 2).map(([key, value]: [string, any]) => (
                    <div key={key} className="text-xs leading-relaxed">
                      <p className="text-[9px] font-black text-text-muted uppercase tracking-widest opacity-40 mb-0.5">{key}</p>
                      <p className="text-text-main font-medium">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
            {submissions.length === 0 && (
              <div className="h-full flex items-center justify-center text-text-muted/40 text-xs font-bold uppercase tracking-widest italic pt-20">
                Silence is golden...
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="card-minimal border-none overflow-hidden">
        <div className="p-8 border-b border-border-subtle bg-bg/30 flex justify-between items-center">
          <h3 className="font-black text-xs uppercase tracking-widest text-text-main flex items-center gap-2">
            <Users className="w-4 h-4" />
            Raw Submissions
          </h3>
          <span className="text-[10px] font-bold text-text-muted">{submissions.length} total entries</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-bg/50 border-b border-border-subtle">
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Date</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Sentiment</th>
                <th className="px-6 py-4 text-[10px] font-black uppercase tracking-widest text-text-muted">Data</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {submissions.slice().reverse().map((sub: any) => (
                <tr key={sub.id} className="hover:bg-bg/30 transition-colors">
                  <td className="px-6 py-4 text-[10px] font-bold text-text-main whitespace-nowrap">
                    {new Date(sub.submittedAt).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">
                    {sub.sentiment && (
                      <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                        sub.sentiment.includes('positive') ? 'bg-green-100 text-green-700' :
                        sub.sentiment.includes('negative') ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {sub.sentiment}
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(sub.data).map(([k, v]: [string, any]) => (
                        <div key={k} className="text-[10px] bg-bg px-2 py-1 rounded border border-border-subtle max-w-xs truncate" title={`${k}: ${v}`}>
                          <span className="font-black opacity-50">{k}:</span> {String(v)}
                        </div>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {submissions.length === 0 && (
            <div className="p-20 text-center text-text-muted/30 text-xs font-bold uppercase tracking-widest bg-bg/10">
              No data collected yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
