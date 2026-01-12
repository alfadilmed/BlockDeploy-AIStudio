
import React, { useState, useMemo, useEffect } from 'react';
import {
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Line, ComposedChart, Legend, Cell
} from 'recharts';
import { DUMMY_DAPPS, DUMMY_PROJECTS } from '../constants';
import { Shield, ShieldCheck, Activity, Zap, ChevronRight, Terminal, Cpu, Database, TrendingUp, Clock, AlertTriangle, Network, Briefcase, Folder, BarChart as BarChartIcon, Search, Droplets, Info } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Link from '../components/Link';

// Générateur de données simulées pour les graphiques
const generateTimeSeries = (timeframe: string) => {
    const points = timeframe === '24h' ? 24 : timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 12;
    const labels = timeframe === '24h' 
        ? Array.from({length: points}, (_, i) => `${i}h`) 
        : timeframe === '7d' 
            ? ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
            : timeframe === '30d'
                ? Array.from({length: points}, (_, i) => `J${i+1}`)
                : ['Jan', 'Fev', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aout', 'Sep', 'Oct', 'Nov', 'Dec'];

    return labels.map(label => ({
        name: label,
        tvl: Math.floor(Math.random() * 5000) + 3000 + (Math.random() > 0.5 ? 2000 : 0),
        volume: Math.floor(Math.random() * 2000) + 500,
        txs: Math.floor(Math.random() * 300) + 20,
    }));
};

const CustomTooltip = ({ active, payload, label, unit = "" }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-brand-bg/90 backdrop-blur-xl border border-white/10 p-3 rounded-xl shadow-2xl">
                <p className="text-[10px] font-black uppercase text-brand-text-muted mb-2 tracking-widest border-b border-white/5 pb-1">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center justify-between gap-4 py-1">
                        <span className="text-[11px] font-bold" style={{ color: entry.color }}>{entry.name}:</span>
                        <span className="text-xs font-mono font-black text-white">
                            {entry.value.toLocaleString()}{unit}
                        </span>
                    </div>
                ))}
            </div>
        );
    }
    return null;
};

const OperationMetric: React.FC<{ label: string; value: string; subValue?: string; status: 'healthy' | 'warning' | 'alert' }> = ({ label, value, subValue, status }) => (
    <div className="bg-brand-surface p-5 rounded-2xl border border-white/5 group hover:border-brand-primary/30 transition-all shadow-lg hover:shadow-glow-primary/5">
        <div className="flex justify-between items-start mb-3">
            <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest opacity-60">{label}</span>
            <div className={`w-2 h-2 rounded-full animate-pulse ${status === 'healthy' ? 'bg-green-400 shadow-[0_0_8px_#4ade80]' : status === 'warning' ? 'bg-orange-400 shadow-[0_0_8px_#fb923c]' : 'bg-red-500 shadow-[0_0_8px_#ef4444]'}`}></div>
        </div>
        <div className="flex flex-col">
            <span className="text-2xl font-mono font-bold text-white tracking-tighter">{value}</span>
            {subValue && <span className="text-[10px] text-brand-text-muted font-mono mt-1 italic">{subValue}</span>}
        </div>
    </div>
);

const HomePage: React.FC = () => {
    const [timeframe, setTimeframe] = useState('7d');
    const [isRefreshing, setIsRefreshing] = useState(false);
    
    const chartData = useMemo(() => generateTimeSeries(timeframe), [timeframe]);

    const handleRefresh = () => {
        setIsRefreshing(true);
        setTimeout(() => setIsRefreshing(false), 800);
    };

    return (
        <div className="max-w-screen-2xl mx-auto space-y-8 animate-fadeIn pb-20">
            {/* Enterprise Header with Controls */}
            <section className="flex flex-col md:flex-row justify-between items-end gap-6 bg-brand-surface p-8 rounded-3xl border border-white/5 enterprise-gradient shadow-enterprise relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-secondary to-transparent opacity-20"></div>
                <div className="space-y-2 relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-brand-secondary/10 rounded-2xl flex items-center justify-center border border-brand-secondary/20 shadow-glow-secondary/10">
                            <ShieldCheck className="w-8 h-8 text-brand-secondary" />
                        </div>
                        <div>
                            <h1 className="text-3xl md:text-4xl font-orbitron font-bold text-white tracking-tight leading-none uppercase">Sentinel <span className="text-brand-secondary">Operations</span></h1>
                            <p className="text-[10px] text-brand-text-muted font-mono uppercase tracking-[0.3em] mt-2 opacity-60">Unified Testnet Controller • Monitoring Alpha</p>
                        </div>
                    </div>
                </div>
                <div className="flex flex-wrap gap-3 relative z-10 w-full md:w-auto">
                    <div className="flex bg-brand-bg/50 backdrop-blur-md p-1 rounded-xl border border-white/10 flex-1 md:flex-none">
                        {['24h', '7d', '30d', '1y'].map((t) => (
                            <button 
                                key={t}
                                onClick={() => setTimeframe(t)}
                                className={`flex-1 md:px-6 py-2 text-[10px] font-black uppercase rounded-lg transition-all ${timeframe === t ? 'bg-brand-secondary text-black shadow-glow-secondary' : 'text-brand-text-muted hover:text-white'}`}
                            >
                                {t}
                            </button>
                        ))}
                    </div>
                    <button 
                        onClick={handleRefresh}
                        className="px-6 py-2 bg-brand-surface-2 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-white hover:bg-brand-surface hover:border-brand-primary transition-all flex items-center gap-2"
                    >
                        {isRefreshing ? <Clock className="w-4 h-4 animate-spin" /> : <Terminal className="w-4 h-4" />} 
                        {isRefreshing ? 'SYNCHRONISATION...' : 'REFRESH DATA'}
                    </button>
                </div>
            </section>
            
            {/* Real-time Health Dashboard */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <OperationMetric label="Sentinel Health" value="98.2%" subValue="Encryption level 4" status="healthy" />
                    <OperationMetric label="Testnet Gas Avg" value="12 gwei" subValue="Stable range detected" status="healthy" />
                    <OperationMetric label="Active Nodes" value="1,024" subValue="Cluster 7 active" status="healthy" />
                    <OperationMetric label="Anomaly Detection" value="03" subValue="Non-critical RPC warnings" status="warning" />
                </div>
                
                <div className="bg-brand-surface p-5 rounded-2xl border border-white/5 flex flex-col justify-between shadow-lg">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">Network Pulse</span>
                        <Activity className="w-3 h-3 text-brand-secondary animate-pulse" />
                    </div>
                    <div className="space-y-2">
                        <PulseLine label="Sepolia" status="up" latency="14ms" />
                        <PulseLine label="Amoy" status="up" latency="28ms" />
                        <PulseLine label="Fuji" status="warning" latency="412ms" />
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Main TVL Chart */}
                <div className="lg:col-span-8">
                    <div className="bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 relative overflow-hidden group h-full shadow-xl">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                            <TrendingUp className="w-48 h-48 text-brand-secondary" />
                        </div>
                        
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10 relative z-10">
                            <div>
                                <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
                                    <Activity className="w-4 h-4 text-brand-secondary" /> Total Value Managed (TVM)
                                </h3>
                                <p className="text-[10px] text-brand-text-muted mt-1 uppercase tracking-widest font-mono">Aggregation Multi-Infrastructures</p>
                            </div>
                            <div className="text-left sm:text-right bg-brand-bg/50 px-5 py-3 rounded-2xl border border-white/10 shadow-inner">
                                <p className="text-[9px] text-brand-text-muted uppercase font-black opacity-50 mb-1">Snapshot Actuel</p>
                                <p className="text-3xl font-mono font-bold text-brand-secondary tracking-tighter">$24,842,105</p>
                            </div>
                        </div>

                        <div className="h-[400px] relative z-10">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorTvl" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#00F0FF" stopOpacity={0.4}/>
                                            <stop offset="95%" stopColor="#00F0FF" stopOpacity={0}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} opacity={0.2} />
                                    <XAxis dataKey="name" stroke="#64748B" fontSize={10} axisLine={false} tickLine={false} tick={{fill: '#94A3B8'}} />
                                    <YAxis stroke="#64748B" fontSize={10} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}k`} tick={{fill: '#94A3B8'}} />
                                    <Tooltip content={<CustomTooltip unit="$" />} />
                                    <Area 
                                        type="monotone" 
                                        dataKey="tvl" 
                                        name="TVM (USD)" 
                                        stroke="#00F0FF" 
                                        fillOpacity={1} 
                                        fill="url(#colorTvl)" 
                                        strokeWidth={4} 
                                        animationDuration={1500} 
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* Activity Pulse Chart */}
                <div className="lg:col-span-4">
                    <div className="bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 relative overflow-hidden group h-full shadow-xl">
                        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                            <BarChartIcon className="w-48 h-48 text-brand-primary" />
                        </div>
                        
                        <div className="mb-10 relative z-10">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
                                <Zap className="w-4 h-4 text-brand-primary" /> Activity Pulse
                            </h3>
                            <p className="text-[10px] text-brand-text-muted mt-1 uppercase tracking-widest font-mono">Volume vs Transactions</p>
                        </div>
                        
                        <div className="h-[400px] relative z-10">
                            <ResponsiveContainer width="100%" height="100%">
                                <ComposedChart data={chartData} margin={{ top: 10, right: -10, left: -20, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="colorVol" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#ED4747" stopOpacity={0.5}/>
                                            <stop offset="95%" stopColor="#ED4747" stopOpacity={0.05}/>
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} opacity={0.2} />
                                    <XAxis dataKey="name" stroke="#64748B" fontSize={10} axisLine={false} tickLine={false} />
                                    <YAxis yAxisId="left" stroke="#64748B" fontSize={10} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}`} />
                                    <YAxis yAxisId="right" orientation="right" stroke="#64748B" fontSize={10} axisLine={false} tickLine={false} tickFormatter={(v) => `$${v}k`} />
                                    <Tooltip content={<CustomTooltip />} />
                                    <Bar yAxisId="right" dataKey="volume" name="Volume" fill="url(#colorVol)" radius={[6, 6, 0, 0]} />
                                    <Line yAxisId="left" type="monotone" dataKey="txs" name="Tx Count" stroke="#ED4747" strokeWidth={3} dot={{ r: 4, fill: '#ED4747', stroke: '#0F172A', strokeWidth: 2 }} />
                                </ComposedChart>
                            </ResponsiveContainer>
                        </div>

                        <div className="mt-8 pt-8 border-t border-white/5 space-y-5 relative z-10">
                            <div className="flex justify-between items-center group/item">
                                <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest group-hover/item:text-white transition-colors">Vol. Quotidien Moyen</span>
                                <span className="text-sm font-mono font-bold text-white tracking-tighter">$1,420,500</span>
                            </div>
                            <div className="flex justify-between items-center group/item">
                                <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest group-hover/item:text-white transition-colors">Pic d'Intensité (24h)</span>
                                <span className="text-sm font-mono font-bold text-brand-primary tracking-tighter">284 Tx/h</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Operational Dashboard - Bottom Grid */}
                <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Projects Overview */}
                    <div className="bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 flex flex-col h-full shadow-lg">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white flex items-center gap-2">
                                <Briefcase className="w-4 h-4 text-brand-primary" /> Active Folders
                            </h3>
                            <Link href="/MyProjectsPage" className="text-[9px] font-black text-brand-primary uppercase hover:underline tracking-widest">Inventory Management</Link>
                        </div>
                        <div className="space-y-4 flex-1">
                            {DUMMY_PROJECTS.slice(0, 3).map((project) => (
                                <Link key={project.id} href="/MyProjectsPage" className="p-4 bg-brand-bg/40 border border-white/5 rounded-2xl hover:border-brand-primary/30 transition-all group flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl flex items-center justify-center border border-white/5 bg-white/5 transition-transform group-hover:scale-110">
                                        <Folder className="w-5 h-5" style={{ color: project.color }} />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-xs font-bold text-white group-hover:text-brand-primary transition-colors truncate">{project.name}</p>
                                        <p className="text-[9px] text-brand-text-muted font-mono uppercase mt-1 tracking-tighter">{project.dappIds.length} Assets Registered</p>
                                    </div>
                                    <ChevronRight className="w-4 h-4 text-brand-text-muted opacity-30 group-hover:opacity-100 group-hover:text-brand-primary" />
                                </Link>
                            ))}
                        </div>
                        <button className="w-full mt-6 py-3 bg-brand-primary/10 text-brand-primary border border-brand-primary/20 rounded-xl text-[10px] font-black uppercase text-center tracking-widest hover:bg-brand-primary hover:text-black transition-all">Assign New Cluster</button>
                    </div>

                    {/* Threat Intelligence */}
                    <div className="bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 flex flex-col h-full shadow-lg">
                        <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white mb-8 flex items-center gap-2">
                            <Shield className="w-4 h-4 text-brand-primary" /> Intelligence Sentinel
                        </h3>
                        <div className="space-y-4 flex-1">
                            <div className="flex items-start gap-4 p-5 bg-brand-primary/10 border border-brand-primary/30 rounded-2xl animate-pulse-fast">
                                <AlertTriangle className="w-6 h-6 text-brand-primary shrink-0" />
                                <div>
                                    <p className="text-[10px] font-black text-white uppercase tracking-widest">Network Alert</p>
                                    <p className="text-[11px] text-brand-text-muted mt-2 leading-relaxed">Spike de latence sur le relais <span className="font-mono text-brand-primary">EVM-Sepolia</span>. Optimisation du routage en cours...</p>
                                </div>
                            </div>
                            
                            <div className="p-5 bg-brand-bg/40 rounded-2xl space-y-5 border border-white/5">
                                <div className="flex justify-between items-center">
                                    <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">Validation Registry</span>
                                    <span className="text-[9px] font-black text-green-400 px-2.5 py-1 bg-green-500/10 border border-green-500/20 rounded-lg uppercase">Authenticated</span>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-brand-surface rounded-2xl flex items-center justify-center border border-white/10">
                                        <Database className="w-6 h-6 text-brand-secondary" />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex justify-between mb-1.5">
                                            <p className="text-[10px] font-bold text-white uppercase tracking-tighter">ERC-20 Enterprise Cluster</p>
                                            <span className="text-[10px] font-mono text-brand-secondary">98%</span>
                                        </div>
                                        <div className="w-full bg-brand-surface h-1.5 rounded-full overflow-hidden border border-white/5">
                                            <div className="bg-gradient-to-r from-brand-secondary to-brand-primary h-full w-[98%] shadow-glow-secondary"></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Infra Resources */}
                    <div className="bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 flex flex-col h-full justify-between shadow-lg">
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-[0.2em] text-white mb-8 flex items-center gap-2">
                                <Cpu className="w-4 h-4 text-brand-secondary" /> Infrastructure Monitor
                            </h3>
                            <div className="space-y-6">
                                <ResourceTrack label="Pipeline CPU" value={42} />
                                <ResourceTrack label="RPC Payload" value={68} color="text-brand-secondary" />
                                <ResourceTrack label="Sentinel Storage" value={15} color="text-green-400" />
                                <ResourceTrack label="AI Context Load" value={84} />
                            </div>
                        </div>
                        <button className="w-full mt-8 py-3 bg-brand-surface-2 hover:bg-brand-surface transition-all border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-brand-text-muted hover:text-white">Expand Registry Capacity</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const PulseLine = ({ label, status, latency }: { label: string, status: 'up' | 'warning', latency: string }) => (
    <div className="flex items-center justify-between group">
        <div className="flex items-center gap-2">
            <div className={`w-1 h-1 rounded-full ${status === 'up' ? 'bg-green-400' : 'bg-orange-400'}`}></div>
            <span className="text-[9px] font-bold text-white uppercase tracking-tighter group-hover:text-brand-secondary transition-colors">{label}</span>
        </div>
        <span className="text-[9px] font-mono text-brand-text-muted opacity-60">{latency}</span>
    </div>
);

const ResourceTrack = ({ label, value, color = "text-brand-primary" }: { label: string, value: number, color?: string }) => (
    <div className="group">
        <div className="flex justify-between text-[10px] font-black uppercase text-brand-text-muted mb-2 tracking-tighter group-hover:text-white transition-colors">
            <span>{label}</span>
            <span className="font-mono">{value}%</span>
        </div>
        <div className="w-full bg-brand-bg h-2 rounded-full overflow-hidden border border-white/5 p-0.5 shadow-inner">
            <div className={`h-full ${color.replace('text-', 'bg-')} transition-all duration-[1.5s] ease-out rounded-full shadow-glow-primary`} style={{ width: `${value}%` }}></div>
        </div>
    </div>
);

export default HomePage;
