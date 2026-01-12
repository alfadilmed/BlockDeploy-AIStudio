
import React, { useState, useMemo, useEffect } from 'react';
import { LayoutGrid, Plus, Search, ChevronLeft, ChevronRight, CheckCircle2, XCircle, Loader, Layers3, Terminal, Cpu, Database, Activity, ShieldCheck, AlertTriangle, Move, ChevronRight as ChevronRightIcon, FileCode } from '../components/icons';
import DAppCard from '../components/DAppCard';
import { BLOCKCHAINS, DAPP_TRANSACTIONS_HISTORY } from '../constants';
import Link from '../components/Link';
import Modal from '../components/Modal';
import type { DApp } from '../types';
import { useAppContext } from '../contexts/AppContext';
/* Fix: Import useRouter to resolve 'navigate' not found error */
import { useRouter } from '../routing';

const statusStyles = {
    Deployed: { icon: CheckCircle2, color: 'text-green-400', text: 'OPÉRATIONNEL', bg: 'bg-green-500/5' },
    'In Test': { icon: Loader, color: 'text-yellow-400', text: 'EN TEST', bg: 'bg-yellow-500/5' },
    Error: { icon: XCircle, color: 'text-brand-primary', text: 'ERREUR', bg: 'bg-brand-primary/5' },
    Draft: { icon: Layers3, color: 'text-brand-text-muted', text: 'BROUILLON', bg: 'bg-white/5' },
};

export default function MyDappsPage() {
    const { showNotification, dapps } = useAppContext();
    /* Fix: Extract navigate from useRouter hook to resolve reference error on line 101 */
    const { navigate } = useRouter();
    const [viewMode, setViewMode] = useState<'list' | 'board'>('list');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedChain, setSelectedChain] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const filteredDapps = useMemo(() => dapps.filter(dapp => {
        const matchesSearch = dapp.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesChain = selectedChain === 'all' || dapp.chain === selectedChain;
        return matchesSearch && matchesChain;
    }), [dapps, searchTerm, selectedChain]);

    const paginatedDapps = filteredDapps.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    const totalPages = Math.ceil(filteredDapps.length / itemsPerPage);

    return (
        <div className="animate-fadeIn max-w-screen-2xl mx-auto space-y-6">
            <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
                <div>
                    <h1 className="text-2xl md:text-3xl lg:text-4xl font-orbitron font-bold text-white tracking-tighter flex items-center gap-3">
                        <div className="w-8 h-8 md:w-10 md:h-10 bg-brand-primary rounded-xl flex items-center justify-center rotate-3 shadow-glow-primary"><Database className="w-5 h-5 md:w-6 md:h-6 text-black"/></div>
                        Inventory <span className="text-brand-primary">Control</span>
                    </h1>
                    <p className="text-[8px] md:text-[10px] text-brand-text-muted mt-2 font-mono uppercase tracking-[0.2em] md:tracking-[0.3em] opacity-60">Unified Testnet Registry • Real-time Monitoring</p>
                </div>
                <div className="flex flex-wrap gap-3 w-full sm:w-auto">
                    <div className="bg-brand-surface p-1 rounded-xl border border-white/10 flex items-center shadow-inner">
                        <button onClick={() => setViewMode('list')} className={`px-4 md:px-6 py-1.5 md:py-2 text-[9px] md:text-[10px] font-black uppercase rounded-lg transition-all ${viewMode === 'list' ? 'bg-white text-black' : 'text-brand-text-muted'}`}>List</button>
                        <button onClick={() => setViewMode('board')} className={`px-4 md:px-6 py-1.5 md:py-2 text-[9px] md:text-[10px] font-black uppercase rounded-lg transition-all ${viewMode === 'board' ? 'bg-white text-black' : 'text-brand-text-muted'}`}>Board</button>
                    </div>
                    <Link href="/CreateTokenPage" className="flex-1 sm:flex-none px-6 py-2.5 md:py-3 bg-brand-primary text-black font-black uppercase text-[10px] md:text-[11px] rounded-xl shadow-glow-primary transition-all active:scale-95 flex items-center justify-center gap-2">
                        <Plus className="w-3.5 h-3.5 md:w-4 md:h-4" /> <span className="hidden xs:inline">Nouveau</span> Déploiement
                    </Link>
                </div>
            </header>

            <div className="bg-brand-surface p-3 md:p-4 rounded-3xl border border-white/5 shadow-xl flex flex-col md:flex-row gap-3">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-text-muted" />
                    <input type="text" placeholder="Rechercher par nom..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-brand-bg border border-white/10 rounded-xl pl-10 pr-4 py-2.5 md:py-3 text-[11px] md:text-xs text-white focus:border-brand-primary/50 outline-none transition-all" />
                </div>
                <select value={selectedChain} onChange={e => setSelectedChain(e.target.value)} className="bg-brand-bg border border-white/10 rounded-xl px-4 py-2.5 md:py-3 text-[9px] md:text-[10px] font-black uppercase text-brand-text-muted outline-none cursor-pointer hover:border-brand-primary/30 transition-all">
                    <option value="all">Toutes les Infrastructures</option>
                    {BLOCKCHAINS.map(chain => <option key={chain.name} value={chain.name}>{chain.name}</option>)}
                </select>
            </div>

            {viewMode === 'list' ? (
                <div className="space-y-4">
                    {paginatedDapps.map(dapp => (
                        <DAppCard key={dapp.id} dapp={dapp} onViewDetails={(d) => showNotification(`Ouverture du terminal pour ${d.name}`)} />
                    ))}
                    {filteredDapps.length === 0 && (
                        <div className="text-center py-24 bg-brand-surface rounded-[40px] border border-dashed border-white/10 opacity-40">
                             <Search className="w-12 h-12 text-brand-text-muted mx-auto mb-4" />
                             <p className="font-orbitron font-bold uppercase tracking-widest text-sm md:text-base">Aucun actif trouvé</p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-5">
                    {(['Draft', 'In Test', 'Deployed', 'Error'] as const).map(status => (
                        <div key={status} className="bg-brand-surface/30 p-4 rounded-3xl border border-white/5 min-h-[300px] md:min-h-[400px]">
                            <div className="flex items-center gap-2 mb-4 px-2">
                                {React.createElement(statusStyles[status].icon, { className: `w-3.5 h-3.5 md:w-4 md:h-4 ${statusStyles[status].color}` })}
                                <span className="text-[10px] md:text-[11px] font-black uppercase text-white tracking-widest">{status}</span>
                            </div>
                            <div className="space-y-4">
                                {filteredDapps.filter(d => d.status === status).map(dapp => (
                                    <div key={dapp.id} className="bg-brand-surface border border-white/5 p-4 md:p-5 rounded-2xl shadow-lg hover:border-brand-primary/40 transition-all group/card">
                                        <h4 className="text-[12px] md:text-[13px] font-orbitron font-bold text-white truncate group-hover/card:text-brand-primary transition-colors">{dapp.name}</h4>
                                        <p className="text-[9px] md:text-[10px] text-brand-text-muted mt-2 font-mono uppercase tracking-tighter">{dapp.chain}</p>
                                        
                                        {dapp.contractAddress && (
                                            <div className="mt-3 pt-3 border-t border-white/5 flex items-center gap-2">
                                                <FileCode className="w-3 h-3 text-brand-primary opacity-50" />
                                                <span className="text-[8px] md:text-[9px] font-mono text-brand-primary truncate">{dapp.contractAddress.slice(0, 6)}...{dapp.contractAddress.slice(-4)}</span>
                                            </div>
                                        )}
                                        
                                        <button 
                                            onClick={() => navigate(`/dapps/${dapp.id}`)}
                                            className="w-full mt-4 py-2 bg-white/5 hover:bg-brand-primary hover:text-black rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                                        >
                                            Ouvrir Terminal
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
