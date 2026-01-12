import React, { useState, useMemo, useEffect } from 'react';
import Link from '../../components/Link';
import { Plus, Search, ExternalLink, Star, Shield, Flame, Gift, CirclePause, BarChart as BarChartIcon, CheckCircle2 as CheckCircle, Bot, Loader, Terminal, TrendingUp, AlertTriangle, Zap } from '../../components/icons';
import { BLOCKCHAINS } from '../../constants';
import Modal from '../../components/Modal';
import { LineChart, Line, ResponsiveContainer, YAxis, Tooltip, XAxis, AreaChart, Area } from 'recharts';
import { useAppContext } from '../../contexts/AppContext';
import { GoogleGenAI } from '@google/genai';

// --- MOCK DATA ---
const userTokens = [
    { name: 'Token Alpha', ticker: 'ALPHA', type: 'Sécurisé', status: 'Deployed', chain: 'Ethereum', contract: '0xabc...', totalSupply: '1,000,000', holders: 1250, marketCap: '$1.5M' },
    { name: 'Omega Governance', ticker: 'OMEGA', type: 'Avancé', status: 'Draft', chain: 'Polygon', contract: '0xdef...', totalSupply: '100,000,000', holders: 0, marketCap: '$0' },
    { name: 'Project Gamma NFT Pass', ticker: 'GAMMA', type: 'ERC-721', status: 'In Test', chain: 'BNB Chain', contract: '0xghi...', totalSupply: '1,000', holders: 50, marketCap: '$250k' },
];

const publicTokens = [
    { name: 'CyberChain', ticker: 'CYC', type: 'Avancé', chain: 'Ethereum', holders: 15200, marketCap: 25000000, volume: 1200000, verified: true, popular: true, contract: '0x123...', description: "Infrastructure décentralisée pour les applications de gaming Web3, offrant des transactions rapides et des frais réduits." },
    { name: 'NovaCoin', ticker: 'NVC', type: 'Standard', chain: 'Polygon', holders: 8500, marketCap: 12000000, volume: 450000, verified: true, popular: false, contract: '0x456...', description: "Token utilitaire d'un écosystème DeFi émergent axé sur le yield farming et le lending." },
    { name: 'Quantum Protocol', ticker: 'QPT', type: 'Sécurisé', chain: 'Avalanche', holders: 22100, marketCap: 50000000, volume: 3500000, verified: true, popular: true, contract: '0x789...', description: "Sécurise les transactions cross-chain via un système de consensus innovant." },
    { name: 'DeFiYield', ticker: 'DFY', type: 'Standard', chain: 'BNB Chain', holders: 5600, marketCap: 8000000, volume: 200000, verified: false, popular: false, contract: '0xabc...', description: "Agrégateur de rendement qui optimise automatiquement les stratégies de farming." },
    { name: 'Stellar Ledger', ticker: 'SLG', type: 'Sécurisé', chain: 'Ethereum', holders: 35000, marketCap: 80000000, volume: 5000000, verified: true, popular: true, contract: '0xghi...', description: "Protocole de finance décentralisée pour les actifs synthétiques." },
    { name: 'Pixel Gaming Guild', ticker: 'PGG', type: 'Avancé', chain: 'Polygon', holders: 12000, marketCap: 15000000, volume: 800000, verified: true, popular: false, contract: '0xjkl...', description: "Token de gouvernance pour une guilde de joueurs Web3." },
    { name: 'AetherLink Oracle', ticker: 'AET', type: 'Sécurisé', chain: 'Avalanche', holders: 18000, marketCap: 30000000, volume: 2100000, verified: true, popular: true, contract: '0xmno...', description: "Réseau d'oracles décentralisé pour données fiables." },
];

const mockChartData = [
  { name: '7d', price: 1.2 }, { name: '6d', price: 1.25 }, { name: '5d', price: 1.4 },
  { name: '4d', price: 1.35 }, { name: '3d', price: 1.5 }, { name: '2d', price: 1.6 }, { name: '1d', price: 1.55 },
];

// --- COMPONENTS ---
const TabButton: React.FC<{ label: string; active: boolean; onClick: () => void }> = ({ label, active, onClick }) => (
    <button onClick={onClick} className={`px-4 py-2 font-semibold rounded-t-lg border-b-2 transition-colors ${active ? 'border-brand-primary text-white' : 'border-transparent text-brand-text-muted hover:text-white'}`}>
        {label}
    </button>
);

const UserTokenCard: React.FC<{ token: typeof userTokens[0] }> = ({ token }) => {
    const { showNotification } = useAppContext();
    const { name, ticker, type, status, chain, totalSupply, holders, marketCap } = token;
    const [checkingHealth, setCheckingHealth] = useState(false);
    const [healthScore, setHealthScore] = useState<number | null>(null);

    const handleAction = (action: string) => showNotification(`${action} pour ${name} simulé !`, 'success');
    
    const handleHealthCheck = () => {
        setCheckingHealth(true);
        setHealthScore(null);
        setTimeout(() => {
            setHealthScore(Math.floor(Math.random() * (98 - 75 + 1) + 75));
            setCheckingHealth(false);
        }, 1500);
    };

    return (
        <div className="bg-brand-surface p-4 rounded-xl border border-white/5 space-y-4 shadow-enterprise">
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-bg rounded-lg flex items-center justify-center border border-white/10 font-bold text-brand-primary">
                        {ticker.charAt(0)}
                    </div>
                    <div>
                        <p className="font-bold text-white text-lg leading-tight">{name} ({ticker})</p>
                        <p className="text-[10px] font-mono text-brand-text-muted uppercase tracking-widest">{type} • {chain}</p>
                    </div>
                </div>
                <span className={`px-2.5 py-0.5 text-[10px] font-black uppercase rounded-full ${status === 'Deployed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'}`}>{status}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-sm bg-brand-bg/50 p-3 rounded-xl border border-white/5 font-mono">
                <div><p className="text-[9px] text-brand-text-muted uppercase mb-1">Supply</p><p className="font-bold text-white text-xs">{totalSupply}</p></div>
                <div><p className="text-[9px] text-brand-text-muted uppercase mb-1">Holders</p><p className="font-bold text-white text-xs">{holders.toLocaleString()}</p></div>
                <div><p className="text-[9px] text-brand-text-muted uppercase mb-1">Valuation</p><p className="font-bold text-white text-xs">{marketCap}</p></div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
                <button onClick={() => handleAction('Mint')} className="flex-1 py-2 bg-brand-surface-2 hover:bg-brand-primary hover:text-black rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-1"><Plus className="w-3 h-3" /> Mint</button>
                <button onClick={() => handleAction('Burn')} className="flex-1 py-2 bg-brand-surface-2 hover:bg-brand-primary hover:text-black rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-1"><Flame className="w-3 h-3" /> Burn</button>
                <button onClick={() => handleAction('Airdrop')} className="flex-1 py-2 bg-brand-surface-2 hover:bg-brand-primary hover:text-black rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-1"><Gift className="w-3 h-3" /> Airdrop</button>
                <button onClick={() => handleAction('Pause')} className="flex-1 py-2 bg-brand-surface-2 hover:bg-brand-primary hover:text-black rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-1"><CirclePause className="w-3 h-3" /> Pause</button>
                <button onClick={handleHealthCheck} disabled={checkingHealth} className="flex-[2] py-2 bg-brand-secondary/10 text-brand-secondary border border-brand-secondary/20 rounded-lg hover:bg-brand-secondary hover:text-black text-[10px] font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-1">
                    {checkingHealth ? <Loader className="w-3 h-3 animate-spin" /> : <Shield className="w-3 h-3" />}
                    {healthScore ? `Health: ${healthScore}%` : 'Audit Sentinel'}
                </button>
            </div>
        </div>
    );
};

const PublicTokenCard: React.FC<{ token: typeof publicTokens[0], onQuickView: () => void, onWatchlistToggle: () => void, inWatchlist: boolean }> = ({ token, onQuickView, onWatchlistToggle, inWatchlist }) => {
    const { name, ticker, chain, holders, marketCap, verified, popular } = token;
    return (
        <div className="bg-brand-surface p-5 rounded-2xl border border-white/5 space-y-4 transition-all duration-500 hover:border-brand-primary/30 hover:shadow-glow-primary group">
            <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-brand-bg rounded-xl flex items-center justify-center border border-white/5 font-orbitron font-bold text-brand-secondary text-lg group-hover:scale-110 transition-transform">
                        {ticker.charAt(0)}
                    </div>
                    <div>
                        <p className="font-bold text-white text-lg leading-none">{name}</p>
                        <p className="text-[10px] font-mono text-brand-text-muted mt-1 uppercase tracking-widest">{chain}</p>
                    </div>
                </div>
                <div className="flex gap-1.5">
                    {/* Fix: Wrapped Lucide icons in span for tooltips as 'title' prop is not directly supported in LucideProps */}
                    {verified && <span title="Contrat Vérifié"><CheckCircle className="w-4 h-4 text-green-400" /></span>}
                    {/* Fix: Wrapped Lucide icons in span for tooltips as 'title' prop is not directly supported in LucideProps */}
                    {popular && <span title="Volume Élevé"><Star className="w-4 h-4 text-yellow-400 fill-current" /></span>}
                    <button onClick={(e) => { e.stopPropagation(); onWatchlistToggle(); }} className="p-1 rounded hover:bg-white/5 transition-colors">
                        <Star className={`w-4 h-4 ${inWatchlist ? 'text-brand-primary fill-current' : 'text-brand-text-muted'}`} />
                    </button>
                </div>
            </div>
            
            <div className="space-y-2">
                <div className="flex justify-between items-center text-[11px] bg-brand-bg/50 p-2 rounded-lg border border-white/5">
                    <span className="text-brand-text-muted font-bold uppercase tracking-tighter">Market Cap</span>
                    <span className="font-mono font-bold text-white">${(marketCap / 1_000_000).toFixed(1)}M</span>
                </div>
                <div className="flex justify-between items-center text-[11px] bg-brand-bg/50 p-2 rounded-lg border border-white/5">
                    <span className="text-brand-text-muted font-bold uppercase tracking-tighter">Détenteurs</span>
                    <span className="font-mono font-bold text-white">{holders.toLocaleString()}</span>
                </div>
            </div>

            <div className="pt-2 flex items-center gap-2">
                 <button 
                    onClick={onQuickView} 
                    className="flex-1 py-2.5 bg-brand-primary/10 text-brand-primary border border-brand-primary/30 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-primary hover:text-black transition-all flex items-center justify-center gap-2"
                >
                    <Bot className="w-4 h-4" /> Analyse Intelligence
                </button>
            </div>
        </div>
    );
};

const TokenQuickViewModal: React.FC<{ token: any, onClose: () => void }> = ({ token, onClose }) => {
    const [report, setReport] = useState<{ summary: string; score: number; risk: 'LOW' | 'MEDIUM' | 'HIGH'; targets: string[] } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalysis = async () => {
            if (!process.env.API_KEY) {
                setLoading(false);
                return;
            }
            setLoading(true);
            try {
                const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
                const prompt = `Génère un rapport Sentinel Intelligence pour le token suivant :
                Nom: ${token.name} (${token.ticker})
                Secteur: ${token.description}
                Market Cap: $${token.marketCap}
                Holders: ${token.holders}
                Chain: ${token.chain}

                Fournis un JSON structuré avec :
                1. summary: Un résumé technique de 3 phrases maximum en français.
                2. score: Un score de confiance de 0 à 100.
                3. risk: "LOW", "MEDIUM" ou "HIGH".
                4. targets: 3 points clés de croissance ou d'alerte.

                Reste professionnel, concis et analytique.`;

                const response = await ai.models.generateContent({
                    model: 'gemini-3-flash-preview',
                    contents: prompt,
                    config: { responseMimeType: "application/json" }
                });

                const data = JSON.parse(response.text.trim());
                setReport(data);
            } catch (error) {
                console.error("Sentinel Analysis Error:", error);
            } finally {
                setLoading(false);
            }
        };

        if (token) fetchAnalysis();
    }, [token]);

    return (
        <div className="space-y-6 animate-fadeIn">
            <div className="flex items-center gap-4 p-4 bg-brand-surface-2/30 rounded-2xl border border-white/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <Terminal className="w-24 h-24 text-brand-primary" />
                </div>
                <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl flex items-center justify-center border border-brand-primary/20 text-brand-primary text-3xl font-orbitron font-bold">
                    {token.ticker.charAt(0)}
                </div>
                <div>
                    <h3 className="text-2xl font-orbitron font-bold text-white">{token.name} <span className="text-brand-text-muted text-sm ml-2 font-mono">[{token.ticker}]</span></h3>
                    <p className="text-xs text-brand-text-muted font-mono uppercase tracking-widest">{token.chain} Infrastructure • Verified Contract</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <div className="md:col-span-8 bg-brand-bg rounded-2xl border border-white/5 p-4">
                    <h4 className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-4 flex items-center gap-2">
                        <TrendingUp className="w-3 h-3 text-brand-secondary" /> Historical Trajectory (7d)
                    </h4>
                    <div className="h-[200px]">
                         <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={mockChartData}>
                                <defs>
                                    <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#ED4747" stopOpacity={0.2}/>
                                        <stop offset="95%" stopColor="#ED4747" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="name" stroke="#64748B" fontSize={10} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#020617', border: '1px solid #1E293B', borderRadius: '12px' }} />
                                <Area type="monotone" dataKey="price" stroke="#ED4747" strokeWidth={3} fillOpacity={1} fill="url(#colorPrice)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                
                <div className="md:col-span-4 space-y-3">
                    <div className="bg-brand-surface-2/40 p-3 rounded-xl border border-white/5">
                        <p className="text-[9px] font-black text-brand-text-muted uppercase tracking-widest">Market Cap</p>
                        <p className="text-xl font-mono font-bold text-white">${(token.marketCap / 1_000_000).toFixed(1)}M</p>
                    </div>
                    <div className="bg-brand-surface-2/40 p-3 rounded-xl border border-white/5">
                        <p className="text-[9px] font-black text-brand-text-muted uppercase tracking-widest">Détenteurs</p>
                        <p className="text-xl font-mono font-bold text-white">{token.holders.toLocaleString()}</p>
                    </div>
                    <div className="bg-brand-surface-2/40 p-3 rounded-xl border border-white/5">
                        <p className="text-[9px] font-black text-brand-text-muted uppercase tracking-widest">Volume (24h)</p>
                        <p className="text-xl font-mono font-bold text-brand-secondary">${(token.volume / 1_000_000).toFixed(2)}M</p>
                    </div>
                </div>
            </div>

            <div className="bg-brand-surface p-6 rounded-3xl border border-brand-primary/20 relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 left-0 w-full h-1 bg-brand-primary opacity-30"></div>
                <div className="flex items-center justify-between mb-6">
                    <h4 className="text-xs font-black text-white uppercase tracking-widest flex items-center gap-2">
                        <Bot className="w-5 h-5 text-brand-primary animate-pulse" /> Sentinel Intelligence Report
                    </h4>
                    {!loading && report && (
                        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${
                            report.risk === 'LOW' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 
                            report.risk === 'MEDIUM' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' : 
                            'bg-red-500/10 text-brand-primary border-brand-primary/20'
                        }`}>
                            Risque: {report.risk}
                        </div>
                    )}
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-10 gap-4">
                        <Loader className="w-10 h-10 text-brand-primary animate-spin" />
                        <p className="text-xs text-brand-text-muted font-mono animate-pulse uppercase tracking-[0.2em]">Séquençage du génome financier...</p>
                    </div>
                ) : report ? (
                    <div className="space-y-6">
                        <div className="flex gap-6 items-center border-b border-white/5 pb-6">
                            <div className="flex-1">
                                <p className="text-sm text-white leading-relaxed italic">"{report.summary}"</p>
                            </div>
                            <div className="text-center bg-brand-bg p-4 rounded-2xl border border-white/10 w-32 shadow-inner">
                                <p className="text-[10px] font-black text-brand-text-muted uppercase mb-1">Score Trust</p>
                                <p className="text-3xl font-orbitron font-bold text-brand-secondary">{report.score}</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {report.targets.map((target, idx) => (
                                <div key={idx} className="bg-brand-bg/50 p-3 rounded-xl border border-white/5 flex gap-3 items-start">
                                    <Zap className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                                    <p className="text-[11px] text-brand-text-muted leading-tight">{target}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-brand-primary" />
                        <p className="text-xs text-brand-primary font-bold">Impossible de générer l'intelligence IA pour ce token. Vérifiez votre connectivité.</p>
                    </div>
                )}
            </div>

            <div className="flex gap-4">
                <button onClick={onClose} className="flex-1 py-3 bg-brand-surface-2 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-brand-text-muted hover:text-white transition-all">Fermer Rapport</button>
                <a href={`https://etherscan.io/address/${token.contract}`} target="_blank" className="flex-[2] py-3 bg-brand-primary text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:shadow-glow-primary transition-all text-center flex items-center justify-center gap-2">
                    Opérer sur DEX <ExternalLink className="w-3 h-3" />
                </a>
            </div>
        </div>
    );
};


// --- MAIN PAGE ---
export default function TokensDashboardPage() {
    const [activeTab, setActiveTab] = useState('user');
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({ chain: 'all', sort: 'marketCap' });
    const [watchlist, setWatchlist] = useState<string[]>(['CYC']);
    const [selectedToken, setSelectedToken] = useState<any | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const toggleWatchlist = (ticker: string) => {
        setWatchlist(prev => prev.includes(ticker) ? prev.filter(t => t !== ticker) : [...prev, ticker]);
    };

    const openQuickView = (token: any) => {
        setSelectedToken(token);
        setIsModalOpen(true);
    };

    const filteredPublicTokens = useMemo(() => {
        const lowerSearchTerm = searchTerm.toLowerCase();
        return publicTokens.filter(token => {
            const matchesSearch = 
                token.name.toLowerCase().includes(lowerSearchTerm) ||
                token.ticker.toLowerCase().includes(lowerSearchTerm) ||
                token.type.toLowerCase().includes(lowerSearchTerm);
            const matchesChain = filters.chain === 'all' || token.chain === filters.chain;
            const inWatchlist = filters.sort === 'watchlist' ? watchlist.includes(token.ticker) : true;
            return matchesSearch && matchesChain && inWatchlist;
        }).sort((a, b) => {
            if (filters.sort === 'marketCap') return b.marketCap - a.marketCap;
            if (filters.sort === 'holders') return b.holders - a.holders;
            if (filters.sort === 'volume') return b.volume - a.volume;
            return 0;
        });
    }, [searchTerm, filters, watchlist]);

    return (
        <div className="animate-fadeIn max-w-screen-2xl mx-auto space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-end gap-6 bg-brand-surface p-8 rounded-3xl border border-white/5 enterprise-gradient shadow-enterprise">
                <div>
                    <h1 className="text-4xl font-orbitron font-bold text-white tracking-tighter">Unified <span className="text-brand-primary">Asset Registry</span></h1>
                    <p className="text-sm text-brand-text-muted mt-2 font-mono uppercase tracking-[0.3em] opacity-60">Global Monitoring • Liquidity Analysis • IA Intelligence</p>
                </div>
                <Link href="/CreateTokenPage" className="px-6 py-2.5 bg-brand-primary text-black font-black uppercase text-xs tracking-widest rounded-xl shadow-glow-primary transition-all active:scale-95 flex items-center gap-2 group">
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform" /> Nouveau Déploiement
                </Link>
            </header>

            <div className="flex bg-brand-surface-2/20 p-1.5 rounded-2xl border border-white/5 w-fit">
                <button 
                    onClick={() => setActiveTab('user')}
                    className={`flex items-center gap-3 px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'user' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:text-white'}`}
                >
                    <Shield className="w-4 h-4" /> Mes Déploiements
                </button>
                <button 
                    onClick={() => setActiveTab('public')}
                    className={`flex items-center gap-3 px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${activeTab === 'public' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:text-white'}`}
                >
                    <Bot className="w-4 h-4" /> Explorer l'Écosystème
                </button>
            </div>

            {/* Content Area */}
            {activeTab === 'user' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fadeIn">
                    {userTokens.map(token => <UserTokenCard key={token.name} token={token} />)}
                    {userTokens.length === 0 && (
                        <div className="col-span-full py-20 text-center bg-brand-surface rounded-3xl border border-dashed border-white/10">
                            <Plus className="w-12 h-12 text-brand-text-muted mx-auto mb-4 opacity-20" />
                            <p className="text-brand-text-muted font-orbitron uppercase tracking-widest">Aucun token déployé</p>
                        </div>
                    )}
                </div>
            )}
            
            {activeTab === 'public' && (
                 <div className="animate-fadeIn space-y-8">
                    <div className="bg-brand-surface p-6 rounded-3xl border border-white/5 shadow-xl grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="relative md:col-span-2">
                             <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-muted" />
                             <input 
                                type="text" 
                                placeholder="Rechercher par nom, ticker ou infrastructure..." 
                                value={searchTerm} 
                                onChange={e => setSearchTerm(e.target.value)} 
                                className="w-full bg-brand-bg border border-white/10 rounded-xl pl-12 pr-4 py-3 text-xs text-white focus:outline-none focus:border-brand-primary/50" 
                            />
                        </div>
                        <select name="chain" value={filters.chain} onChange={handleFilterChange} className="bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-brand-text-muted focus:outline-none cursor-pointer">
                            <option value="all">Toutes les Infrastructures</option>
                            {BLOCKCHAINS.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
                        </select>
                        <select name="sort" value={filters.sort} onChange={handleFilterChange} className="bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-brand-text-muted focus:outline-none cursor-pointer">
                            <option value="marketCap">Volume: Décroissant</option>
                            <option value="holders">Détenteurs: Top List</option>
                            <option value="volume">Activité: 24h</option>
                            <option value="watchlist">Ma Watchlist</option>
                        </select>
                    </div>
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredPublicTokens.map(token => (
                            <PublicTokenCard 
                                key={token.name} 
                                token={token} 
                                onQuickView={() => openQuickView(token)}
                                onWatchlistToggle={() => toggleWatchlist(token.ticker)}
                                inWatchlist={watchlist.includes(token.ticker)}
                            />
                        ))}
                     </div>
                 </div>
            )}
            
            {selectedToken && (
                <Modal 
                    isOpen={isModalOpen} 
                    onClose={() => setIsModalOpen(false)} 
                    title={`Sentinel Analysis: ${selectedToken.ticker}`} 
                    icon={<Bot className="text-brand-primary" />}
                    size="xl"
                >
                    <TokenQuickViewModal token={selectedToken} onClose={() => setIsModalOpen(false)} />
                </Modal>
            )}

        </div>
    );
}
