
import React, { useState, useMemo } from 'react';
/* Fix: Added missing 'Search' icon to imports to resolve the error on line 281 */
import { 
    Users, Target, Calendar, BarChart, Clock, PlusCircle, Sparkles, 
    ShieldCheck, AlertTriangle, TrendingUp, Info, ArrowRight, Tag, 
    Zap, Rocket, MessageSquare, Loader, Bot, Filter, CheckCircle2, Search
} from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Modal from '../components/Modal';
import ProgressBar from '../components/ProgressBar';
import { GoogleGenAI, Type } from "@google/genai";

interface Tier {
    name: string;
    minAmount: string;
    perk: string;
}

interface Campaign {
    id: string;
    title: string;
    category: string;
    description: string;
    creator: string;
    goal: string;
    raised: number;
    daysLeft: number;
    aiScore?: number;
    aiInsight?: string;
    tiers: Tier[];
    network: string;
}

const CATEGORIES = ['DeFi', 'GameFi', 'Infrastructure', 'Social', 'RWA'];

const initialCampaigns: Campaign[] = [
    { 
        id: '1',
        title: "Nova Rift: Cross-Chain RPG", 
        category: 'GameFi',
        description: "A revolutionary RPG utilizing Layer Zero for seamless asset transfers between Sepolia and Amoy.",
        creator: "0xAb58...eC9B", 
        goal: "50", 
        raised: 35.7, 
        daysLeft: 12,
        aiScore: 92,
        network: 'Sepolia',
        tiers: [
            { name: 'Early Bird', minAmount: '0.1', perk: 'Founder Title + Rare Item' },
            { name: 'Supporter', minAmount: '0.5', perk: 'Access to Closed Beta' }
        ]
    },
    { 
        id: '2',
        title: "Liquidity Guard DAO", 
        category: 'DeFi',
        description: "Decentralized insurance protocol protecting users against stablecoin depegs on testnet environments.",
        creator: "0x1Db3...6E6", 
        goal: "100", 
        raised: 42.1, 
        daysLeft: 25,
        aiScore: 78,
        network: 'Amoy',
        tiers: [
            { name: 'Member', minAmount: '0.2', perk: 'Governance Tokens' },
            { name: 'Council', minAmount: '2', perk: 'Proposal Rights' }
        ]
    },
];

const CampaignCard: React.FC<{ campaign: Campaign, onContribute: (campaign: Campaign) => void }> = ({ campaign, onContribute }) => {
    const progress = Math.min(100, (campaign.raised / parseFloat(campaign.goal)) * 100);
    
    return (
        <div className="bg-brand-surface rounded-[2rem] border border-white/5 p-6 flex flex-col h-full transition-all duration-500 hover:border-brand-primary/40 hover:shadow-enterprise group relative overflow-hidden">
            {/* AI Score Badge */}
            {campaign.aiScore && (
                <div className="absolute top-4 right-4 z-10">
                    <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase flex items-center gap-1.5 border backdrop-blur-md ${campaign.aiScore > 85 ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-brand-secondary/10 border-brand-secondary/20 text-brand-secondary'}`}>
                        <Sparkles className="w-3 h-3" />
                        Sentinel: {campaign.aiScore}%
                    </div>
                </div>
            )}

            <div className="flex items-center gap-2 mb-4">
                <span className="px-2 py-1 bg-brand-bg rounded-lg text-[8px] font-black uppercase text-brand-text-muted border border-white/5 tracking-widest">{campaign.category}</span>
                <span className="px-2 py-1 bg-brand-primary/10 rounded-lg text-[8px] font-black uppercase text-brand-primary border border-brand-primary/10 tracking-widest">{campaign.network}</span>
            </div>

            <h3 className="text-xl font-bold text-white mb-2 group-hover:text-brand-primary transition-colors">{campaign.title}</h3>
            <p className="text-xs text-brand-text-muted mb-6 line-clamp-2 italic opacity-80 leading-relaxed">"{campaign.description}"</p>

            <div className="mt-auto space-y-4">
                <div className="space-y-2">
                    <div className="flex justify-between items-end mb-1">
                        <div>
                            <span className="text-xl font-mono font-bold text-white">{campaign.raised}</span>
                            <span className="text-xs text-brand-text-muted ml-1 uppercase">/ {campaign.goal} ETH</span>
                        </div>
                        <span className="text-xs font-black text-brand-primary">{progress.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-brand-bg rounded-full h-1.5 overflow-hidden border border-white/5">
                        <div 
                            className="bg-gradient-to-r from-brand-primary to-brand-secondary h-full transition-all duration-1000 shadow-glow-primary" 
                            style={{ width: `${progress}%` }}
                        ></div>
                    </div>
                </div>

                <div className="flex justify-between items-center text-[10px] font-bold text-brand-text-muted uppercase tracking-widest border-t border-white/5 pt-4">
                    <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-brand-secondary" />
                        <span>{Math.floor(campaign.raised * 4)} Bakcers</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-brand-primary" />
                        <span>{campaign.daysLeft}d Left</span>
                    </div>
                </div>

                <button 
                    onClick={() => onContribute(campaign)}
                    className="w-full py-4 bg-brand-surface-2 border border-white/5 text-[10px] font-black uppercase text-white rounded-2xl transition-all hover:bg-brand-primary hover:text-black hover:shadow-glow-primary flex items-center justify-center gap-2 group/btn"
                >
                    <Rocket className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                    Fuel this project
                </button>
            </div>
        </div>
    );
};

export default function CrowdfundingPage() {
    const { showNotification, activeNetwork } = useAppContext();
    const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns);
    const [selectedCategory, setSelectedCategory] = useState('all');
    
    // Modals
    const [isContributeModalOpen, setContributeModalOpen] = useState(false);
    const [isCreateModalOpen, setCreateModalOpen] = useState(false);
    const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

    // AI Creation State
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiReport, setAiReport] = useState<{ score: number; summary: string } | null>(null);

    // New Campaign Form
    const [newCampaign, setNewCampaign] = useState({
        title: '',
        category: 'DeFi',
        description: '',
        goal: '50',
        tiers: [{ name: 'Supporter', minAmount: '0.1', perk: 'Project Access' }]
    });

    const filteredCampaigns = useMemo(() => {
        return campaigns.filter(c => selectedCategory === 'all' || c.category === selectedCategory);
    }, [campaigns, selectedCategory]);

    const handleAuditDescription = async () => {
        if (!newCampaign.description.trim()) {
            showNotification("Please provide a project description.", "error");
            return;
        }
        if (!process.env.API_KEY) {
            showNotification("Sentinel API key missing.", "error");
            return;
        }

        setIsAnalyzing(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `Analyze this Web3 crowdfunding project: "${newCampaign.title}". 
            Description: "${newCampaign.description}". 
            Respond in JSON with: 
            1. score (0-100, viability score)
            2. summary (max 2 sentences technical insight in French)`;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: { responseMimeType: "application/json" }
            });

            const result = JSON.parse(response.text.trim());
            setAiReport(result);
            showNotification("AI Audit complete!", "success");
        } catch (e) {
            showNotification("Audit failed. Try again.", "error");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleCreateLaunch = (e: React.FormEvent) => {
        e.preventDefault();
        const campaign: Campaign = {
            ...newCampaign,
            id: Date.now().toString(),
            creator: "Me",
            raised: 0,
            daysLeft: 30,
            network: activeNetwork,
            aiScore: aiReport?.score,
            aiInsight: aiReport?.summary,
        };
        setCampaigns([campaign, ...campaigns]);
        setCreateModalOpen(false);
        setAiReport(null);
        showNotification("Campaign launched successfully!", "success");
    };

    const handleContribute = (amount: number) => {
        if (!selectedCampaign) return;
        
        setCampaigns(prev => prev.map(c => 
            c.id === selectedCampaign.id 
                ? { ...c, raised: Number((c.raised + amount).toFixed(2)) }
                : c
        ));
        
        showNotification(`Successfully contributed ${amount} ETH to ${selectedCampaign.title}!`, "success");
        setContributeModalOpen(false);
    };

    return (
        <div className="animate-fadeIn max-w-7xl mx-auto pb-20 px-4">
            <header className="mb-16 flex flex-col lg:flex-row justify-between items-end gap-8 bg-brand-surface p-10 rounded-[3rem] border border-white/5 relative overflow-hidden shadow-enterprise">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-primary opacity-30"></div>
                <div className="relative z-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full mb-4">
                        <TrendingUp className="w-3.5 h-3.5 text-brand-primary" />
                        <span className="text-[10px] font-black uppercase text-brand-primary tracking-widest">Growth Engine Active</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-bold font-orbitron text-white tracking-tighter uppercase">Foundry <span className="text-brand-primary">Crowd</span></h1>
                    <p className="text-lg text-brand-text-muted mt-2 max-w-xl">Liquid capital for future builders. Unified fundraising layer on Testnet infrastructures.</p>
                </div>
                <button 
                    onClick={() => setCreateModalOpen(true)} 
                    className="relative z-10 px-8 py-5 bg-brand-primary text-black font-black uppercase text-xs tracking-widest rounded-2xl shadow-glow-primary hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-3"
                >
                    <PlusCircle className="w-5 h-5" /> Start Fundraising
                </button>
            </header>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 mb-10 bg-brand-surface p-4 rounded-3xl border border-white/5">
                <div className="flex items-center gap-2 px-4 py-2 text-brand-text-muted">
                    <Filter className="w-4 h-4" />
                    <span className="text-[10px] font-black uppercase tracking-widest">Sectors:</span>
                </div>
                <button 
                    onClick={() => setSelectedCategory('all')}
                    className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${selectedCategory === 'all' ? 'bg-brand-primary text-black' : 'bg-brand-bg text-brand-text-muted hover:text-white'}`}
                >
                    All Access
                </button>
                {CATEGORIES.map(cat => (
                    <button 
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase transition-all ${selectedCategory === cat ? 'bg-brand-primary text-black' : 'bg-brand-bg text-brand-text-muted hover:text-white'}`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Campaign Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredCampaigns.map(campaign => (
                    <CampaignCard 
                        key={campaign.id} 
                        campaign={campaign} 
                        onContribute={(c) => { setSelectedCampaign(c); setContributeModalOpen(true); }} 
                    />
                ))}
                {filteredCampaigns.length === 0 && (
                    <div className="col-span-full py-32 text-center bg-brand-surface rounded-[3rem] border border-dashed border-white/10 opacity-40">
                         <Search className="w-16 h-16 text-brand-text-muted mx-auto mb-4" />
                         <p className="font-orbitron font-bold uppercase tracking-widest">No active launches found in this sector</p>
                    </div>
                )}
            </div>

            {/* Contribution Modal */}
            <Modal isOpen={isContributeModalOpen} onClose={() => setContributeModalOpen(false)} title="Select Reward Tier" icon={<ShieldCheck className="text-brand-primary" />}>
                {selectedCampaign && (
                    <div className="p-2 space-y-6">
                        <div className="bg-brand-bg p-5 rounded-2xl border border-white/10 flex gap-4 items-center">
                            <div className="w-12 h-12 bg-brand-primary/10 rounded-xl flex items-center justify-center text-brand-primary font-bold">
                                {selectedCampaign.title.charAt(0)}
                            </div>
                            <div>
                                <h4 className="font-bold text-white">{selectedCampaign.title}</h4>
                                <p className="text-[10px] text-brand-text-muted font-mono uppercase">Target Network: {selectedCampaign.network}</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <p className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest mb-4">Available Tiers</p>
                            {selectedCampaign.tiers.map((tier, idx) => (
                                <button 
                                    key={idx}
                                    onClick={() => handleContribute(parseFloat(tier.minAmount))}
                                    className="w-full p-5 bg-brand-surface-2 border border-white/5 rounded-2xl text-left transition-all hover:border-brand-primary hover:shadow-glow-primary group"
                                >
                                    <div className="flex justify-between items-center mb-2">
                                        <h5 className="font-bold text-white group-hover:text-brand-primary transition-colors">{tier.name}</h5>
                                        <span className="text-sm font-mono font-black text-brand-secondary">{tier.minAmount} ETH</span>
                                    </div>
                                    <p className="text-xs text-brand-text-muted leading-relaxed opacity-70 group-hover:opacity-100">{tier.perk}</p>
                                </button>
                            ))}
                            <button 
                                onClick={() => handleContribute(0.1)}
                                className="w-full p-4 bg-brand-bg border border-brand-primary/20 border-dashed rounded-2xl text-center text-[10px] font-black uppercase text-brand-primary hover:bg-brand-primary/5 transition-all"
                            >
                                Simple Donation (No Perks)
                            </button>
                        </div>
                    </div>
                )}
            </Modal>

            {/* Creation Modal */}
            <Modal isOpen={isCreateModalOpen} onClose={() => setCreateModalOpen(false)} title="Foundry Campaign Genesis" icon={<Rocket className="text-brand-primary" />}>
                 <form onSubmit={handleCreateLaunch} className="space-y-6 p-2">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Project Title</label>
                            <input 
                                required
                                value={newCampaign.title}
                                onChange={e => setNewCampaign({...newCampaign, title: e.target.value})}
                                className="w-full bg-brand-bg border border-white/10 rounded-2xl px-5 py-4 text-sm text-white focus:border-brand-primary outline-none transition-all" 
                                placeholder="Cybernetic Dreams"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Sector</label>
                            <select 
                                value={newCampaign.category}
                                onChange={e => setNewCampaign({...newCampaign, category: e.target.value})}
                                className="w-full bg-brand-bg border border-white/10 rounded-2xl px-5 py-4 text-sm text-white focus:border-brand-primary outline-none transition-all appearance-none"
                            >
                                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Manifesto (Description)</label>
                        <div className="relative">
                            <textarea 
                                required
                                value={newCampaign.description}
                                onChange={e => setNewCampaign({...newCampaign, description: e.target.value})}
                                className="w-full bg-brand-bg border border-white/10 rounded-2xl p-5 text-sm text-white min-h-[120px] focus:border-brand-primary outline-none transition-all resize-none" 
                                placeholder="Describe the utility and long-term vision..."
                            />
                            <button 
                                type="button"
                                onClick={handleAuditDescription}
                                disabled={isAnalyzing}
                                className="absolute bottom-4 right-4 px-4 py-2 bg-brand-surface border border-white/10 rounded-xl text-[10px] font-black uppercase text-brand-secondary hover:border-brand-secondary transition-all flex items-center gap-2"
                            >
                                {isAnalyzing ? <Loader className="w-3 h-3 animate-spin" /> : <Bot className="w-4 h-4" />}
                                AI Audit
                            </button>
                        </div>
                    </div>

                    {aiReport && (
                        <div className="bg-brand-secondary/5 border border-brand-secondary/20 p-5 rounded-2xl animate-slideDown">
                            <div className="flex justify-between items-center mb-3">
                                <span className="text-[10px] font-black text-brand-secondary uppercase tracking-widest flex items-center gap-2">
                                    <ShieldCheck className="w-4 h-4" /> Sentinel Insight
                                </span>
                                <span className="font-mono font-black text-brand-secondary">{aiReport.score}%</span>
                            </div>
                            <p className="text-xs text-brand-text-muted leading-relaxed italic">"{aiReport.summary}"</p>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Funding Goal (ETH)</label>
                            <input 
                                type="number"
                                required
                                value={newCampaign.goal}
                                onChange={e => setNewCampaign({...newCampaign, goal: e.target.value})}
                                className="w-full bg-brand-bg border border-white/10 rounded-2xl px-5 py-4 text-sm text-white focus:border-brand-primary outline-none transition-all" 
                            />
                        </div>
                         <div className="space-y-2">
                            <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Target Pipeline</label>
                            <div className="w-full bg-brand-surface-2 border border-white/5 rounded-2xl px-5 py-4 text-sm text-brand-text-muted font-bold">
                                {activeNetwork}
                            </div>
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        className="w-full py-5 bg-brand-primary text-black font-black uppercase text-xs tracking-[0.2em] rounded-2xl shadow-glow-primary hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-3"
                    >
                        Sign & Broadcast Campaign
                    </button>
                </form>
            </Modal>
        </div>
    );
}
