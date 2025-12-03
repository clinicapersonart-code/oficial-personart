import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { generateChartData } from '../services/geminiService';
import { ChartData } from '../types';

export const DataView: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [data, setData] = useState<ChartData | null>(null);
  const [loading, setLoading] = useState(false);

  const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#10b981', '#f59e0b', '#ef4444'];

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setData(null);

    try {
      const result = await generateChartData(prompt);
      setData(result);
    } catch (err) {
      console.error(err);
      alert("Could not generate valid data. Try a simpler request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full bg-slate-950 p-6 flex flex-col space-y-6 overflow-y-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
             <div>
                <h2 className="text-2xl font-bold text-slate-100">Data Visualizer</h2>
                <p className="text-slate-400 text-sm">Convert natural language to structured data</p>
             </div>
        </div>

        <div className="bg-slate-900 p-4 rounded-xl border border-slate-800">
             <form onSubmit={handleAnalyze} className="flex gap-2">
                 <input 
                     type="text"
                     value={prompt}
                     onChange={(e) => setPrompt(e.target.value)}
                     placeholder="E.g., 'Top 5 programming languages by popularity in 2024'"
                     className="flex-1 bg-slate-800 text-slate-200 px-4 py-2 rounded-lg border border-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                 />
                 <button 
                     type="submit"
                     disabled={loading}
                     className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-lg font-medium disabled:opacity-50"
                 >
                     {loading ? 'Analyzing...' : 'Visualize'}
                 </button>
             </form>
        </div>

        <div className="flex-1 min-h-[400px] bg-slate-900 rounded-xl border border-slate-800 p-6 flex flex-col">
            {data ? (
                <div className="flex-1 w-full h-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                            <XAxis 
                                dataKey="name" 
                                stroke="#94a3b8" 
                                tick={{ fill: '#94a3b8' }} 
                                axisLine={{ stroke: '#475569' }}
                            />
                            <YAxis 
                                stroke="#94a3b8" 
                                tick={{ fill: '#94a3b8' }} 
                                axisLine={{ stroke: '#475569' }}
                            />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
                                itemStyle={{ color: '#f8fafc' }}
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    <div className="mt-4 overflow-x-auto">
                        <table className="w-full text-sm text-left text-slate-400">
                            <thead className="text-xs uppercase bg-slate-800 text-slate-300">
                                <tr>
                                    <th className="px-4 py-2 rounded-tl-lg">Label</th>
                                    <th className="px-4 py-2 rounded-tr-lg">Value</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((row, i) => (
                                    <tr key={i} className="border-b border-slate-800 last:border-0 hover:bg-slate-800/50">
                                        <td className="px-4 py-2 font-medium text-slate-200">{row.name}</td>
                                        <td className="px-4 py-2 font-mono text-emerald-400">{row.value}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                <div className="h-full flex flex-col items-center justify-center text-slate-600">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    <p>Enter a query to generate a chart</p>
                </div>
            )}
        </div>
    </div>
  );
};
