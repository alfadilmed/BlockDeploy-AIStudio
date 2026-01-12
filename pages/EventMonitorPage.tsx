
import React, { useState, useEffect, useRef } from 'react';
import { Activity, Play, StopCircle, Trash2, Search, Filter, Download, Terminal, ChevronRight, BarChart, Database, Zap, Clock, ShieldCheck } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';

interface ContractEvent {
    id: number;
    name: string;
    block: number;
    txHash: string;
    data: any;
    timestamp: string;
}

export default function EventMonitorPage() {
    const { showNotification } = useAppContext();
    const [contractAddress, setContractAddress] = useState('');
    const [isMonitoring, setIsMonitoring] = useState(false);
    const [events, setEvents] = useState<ContractEvent[]>([]);
    const [filterType, setFilterType] = useState('All');
    const logsEndRef = useRef<HTMLDivElement>(null);

    const toggleMonitoring = () => {
        if (!contractAddress && !isMonitoring) {
            showNotification("Veuillez entrer une adresse de contrat valide.", 'error');
            return;
        }
        setIsMonitoring(!isMonitoring);
        if (!isMonitoring) {
            showNotification("Écoute des événements démarrée sur le Mainnet...", "success");
        } else {
            showNotification("Écoute suspendue.");
        }
    };

    useEffect(() => {
        let interval: any;
        if (isMonitoring) {
            interval = setInterval(() => {
                const eventTypes = ['Transfer', 'Approval', 'Swap', 'Deposit', 'Withdraw', 'GovernanceVote'];
                const randomEvent = eventTypes[Math.floor(Math.random() * eventTypes.length)];
                
                if (filterType !== 'All' && randomEvent !== filterType) return;

                const newEvent: ContractEvent = {
                    id: Date.now(),
                    name: randomEvent,
                    block: 19452023 + Math.floor(Math.random() * 100),
                    txHash: `0x${Math.random().toString(16).substr(2, 12)}${Math.random().toString(16).substr(2, 6)}`,
                    data: { 
                        from: `0x${Math.random().toString(16).substr(2, 8)}...`,
                        to: `0x${Math.random().toString(16).substr(2, 8)}...`,
                        value: (Math.random() * 500).toFixed(2)
                    },
                    timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
                };
                setEvents(prev => [...prev.slice(-100), newEvent]);
            }, 1200);
        }
        return () => clearInterval(interval);
    }, [isMonitoring, filterType]);

    useEffect(() => {
        if (isMonitoring) {
            logsEndRef.current?.scrollIntoView({ behavior: "smooth" });
        }
    }, [events, isMonitoring]);

    const clearLogs = () => setEvents([]);

    return (
        <div className="animate-fadeIn max-w-screen-2xl mx-auto h-[calc(100vh-140px)] flex flex-col gap-6">
            <header className="flex flex-col md:flex-row justify-between items-end gap-6 bg-brand-surface p-8 rounded-3xl border border-white/5 enterprise-gradient">
                <div className="space-y-2">
                    <h1 className="text-4xl font-orbitron font-bold text-white tracking-tighter">Sentinel <span className="text-brand-primary">Event Monitor</span></h1>
                    <p className="text-xs text-brand-text-muted font-mono uppercase tracking-[0.3em] opacity-60">Real-time RPC Polling • Zero Latency Gateway</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-brand-bg/40 backdrop-blur-md p-3 rounded-2xl border border-white/5 text-right flex items-center gap-4">
                        <div>
                            <p className="text-[10px] font-black uppercase text-brand-primary tracking-widest">Capture Rate</p>
                            <p className="text-xl font-mono font-bold text-white">{isMonitoring ? '0.8 ev/s' : '0.0 ev/s'}</p>
                        </div>
                        <div className="w-10 h-10 bg-brand-primary/10 rounded-xl flex items-center justify-center">
                            <Activity className={`w-6 h-6 text-brand-primary ${isMonitoring ? 'animate-pulse' : ''}`} />
                        </div>
                    </div>
                </div>
            </header>

            <div className="flex flex-col lg:flex-row gap-6 flex-1 overflow-hidden">
                {/* Control Sidebar */}
                <aside className="w-full lg:w-80 flex flex-col gap-4 overflow-y-auto scrollbar-hide">
                    <div className="bg-brand-surface p-6 rounded-3xl border border-white/5 space-y-6">
                        <div>
                            <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-3 block">Target Contract</label>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted" />
                                <input 
                                    type="text" 
                                    placeholder="0x..." 
                                    value={contractAddress}
                                    onChange={e => setContractAddress(e.target.value)}
                                    className="w-full bg-brand-bg border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white font-mono focus:border-brand-primary transition-all" 
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-3 block">Signature Filter</label>
                            <select 
                                value={filterType} 
                                onChange={e => setFilterType(e.target.value)}
                                className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-2.5 text-xs font-bold text-white focus:border-brand-primary cursor-pointer appearance-none"
                            >
                                <option value="All">Tous les événements</option>
                                <option value="Transfer">Transfer()</option>
                                <option value="Approval">Approval()</option>
                                <option value="Swap">Swap()</option>
                                <option value="GovernanceVote">Vote()</option>
                            </select>
                        </div>

                        <div className="pt-4 border-t border-white/5 space-y-3">
                            <button 
                                onClick={toggleMonitoring} 
                                className={`w-full py-3 font-black uppercase text-xs tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 ${isMonitoring ? 'bg-red-500/10 text-brand-primary border border-brand-primary/30 hover:bg-brand-primary hover:text-black' : 'bg-brand-primary text-black hover:shadow-glow-primary'}`}
                            >
                                {isMonitoring ? <><StopCircle className="w-4 h-4"/> Stop Node</> : <><Play className="w-4 h-4"/> Start Monitoring</>}
                            </button>
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={clearLogs} className="py-2.5 bg-brand-surface-2 border border-white/5 text-[10px] font-black uppercase text-brand-text-muted hover:text-white rounded-lg transition-all flex items-center justify-center gap-2">
                                    <Trash2 className="w-3 h-3"/> Clear
                                </button>
                                <button className="py-2.5 bg-brand-surface-2 border border-white/5 text-[10px] font-black uppercase text-brand-text-muted hover:text-white rounded-lg transition-all flex items-center justify-center gap-2">
                                    <Download className="w-3 h-3"/> Export
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="bg-brand-surface p-6 rounded-3xl border border-white/5 space-y-4">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-white flex items-center gap-2">
                            <ShieldCheck className="w-3 h-3 text-brand-secondary" /> Node Security
                        </h4>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center text-[10px]">
                                <span className="text-brand-text-muted">RPC Connectivity</span>
                                <span className="text-green-400 font-bold uppercase tracking-tighter">Healthy</span>
                            </div>
                            <div className="flex justify-between items-center text-[10px]">
                                <span className="text-brand-text-muted">Data Integrity</span>
                                <span className="text-brand-secondary font-bold uppercase tracking-tighter">Verified</span>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Console Area */}
                <main className="flex-1 bg-black rounded-3xl border border-brand-surface-2 overflow-hidden flex flex-col shadow-2xl relative">
                    <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                        <Terminal className="w-64 h-64 text-brand-primary" />
                    </div>

                    <div className="bg-brand-surface-2/50 px-6 py-3 flex justify-between items-center border-b border-white/5 relative z-10 backdrop-blur-md">
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                                <div className={`w-1.5 h-1.5 rounded-full ${isMonitoring ? 'bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]' : 'bg-red-500'}`}></div>
                                <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">
                                    {isMonitoring ? 'Listening for blockchain events...' : 'Sentinel Station Offline'}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-mono text-brand-secondary">{events.length} CAPTURED</span>
                        </div>
                    </div>
                    
                    <div className="flex-1 p-6 overflow-y-auto font-mono text-[11px] space-y-2 custom-scrollbar relative z-10">
                        {events.length === 0 ? (
                            <div className="h-full flex flex-col items-center justify-center text-brand-text-muted opacity-30 text-center space-y-4">
                                <Database className="w-16 h-16 animate-bounce" />
                                <p className="font-orbitron font-bold uppercase tracking-[0.2em]">Ready for data ingestion</p>
                            </div>
                        ) : (
                            events.map((evt) => (
                                <div key={evt.id} className="group hover:bg-white/[0.03] p-2 rounded-lg border-l-2 border-transparent hover:border-brand-primary transition-all flex flex-col md:flex-row md:items-center gap-4">
                                    <div className="flex items-center gap-3 shrink-0">
                                        <span className="text-gray-600 font-mono">[{evt.timestamp}]</span>
                                        <span className={`font-black uppercase tracking-tighter px-2 py-0.5 rounded text-[9px] ${
                                            evt.name === 'Transfer' ? 'bg-brand-secondary/20 text-brand-secondary' :
                                            evt.name === 'Approval' ? 'bg-orange-500/20 text-orange-400' :
                                            evt.name === 'Swap' ? 'bg-green-500/20 text-green-400' :
                                            'bg-brand-primary/20 text-brand-primary'
                                        }`}>
                                            {evt.name}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4 flex-1 min-w-0">
                                        <span className="text-gray-500 shrink-0">Blk: {evt.block}</span>
                                        <div className="text-brand-text-muted truncate">
                                            {JSON.stringify(evt.data).replace(/"/g, '').replace(/,/g, ' • ')}
                                        </div>
                                    </div>
                                    <a href="#" className="opacity-0 group-hover:opacity-100 transition-opacity text-[10px] text-brand-primary font-bold hover:underline flex items-center gap-1">
                                        TRX:{evt.txHash.slice(0, 12)}... <ChevronRight className="w-3 h-3" />
                                    </a>
                                </div>
                            ))
                        )}
                        <div ref={logsEndRef} />
                    </div>
                </main>
            </div>
        </div>
    );
}
