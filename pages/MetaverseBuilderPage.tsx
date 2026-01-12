import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Code, Play, Boxes, Image, Link as LinkIcon, Layers3, Mountain, Paintbrush, Sparkles, Users, Mic, GitBranch, Store,
  Filter, Award, Swords, Bot, Hammer, CloudSun, FileCode, Bridge, BrainCircuit, HeartHandshake, Clock, Landmark, Star,
  Trophy, Shield, Percent, HandCoins, Calendar, Ticket, Vr, Eye, Vibrate, Languages, SlidersHorizontal, Atom, ChevronDown, 
  CheckCircle2, X, TrendingUp, Coins, Plus, Activity, Rotate3d, Move, Monitor, Terminal, Loader, Zap, Info, ShieldCheck, 
  ChevronRight, LayoutGrid, Target, Download
} from '../components/icons';
import CodeViewer from '../components/CodeViewer';
import { useAppContext } from '../contexts/AppContext';
import { GoogleGenAI, Type } from "@google/genai";
import Modal from '../components/Modal';
/* Fix: Import Link component to resolve 'Cannot find name Link' error */
import Link from '../components/Link';

// --- TYPES ---
interface VirtualLand {
    id: string;
    name: string;
    rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
    isStaked: boolean;
    accumulatedRewards: number;
    lastUpdate: number;
    theme: string;
}

const RARITY_CONFIG = {
    Common: { color: 'text-brand-text-muted', bg: 'bg-brand-text-muted/10', multiplier: 1, baseYield: 0.0001, accent: '#94A3B8' },
    Rare: { color: 'text-brand-secondary', bg: 'bg-brand-secondary/10', multiplier: 2.5, baseYield: 0.0003, accent: '#00F0FF' },
    Epic: { color: 'text-purple-400', bg: 'bg-purple-400/10', multiplier: 6, baseYield: 0.0008, accent: '#A855F7' },
    Legendary: { color: 'text-brand-primary', bg: 'bg-brand-primary/10', multiplier: 15, baseYield: 0.0025, accent: '#ED4747' },
};

// --- SUB-COMPONENTS ---

const ViewportHUD: React.FC<{ activeTheme: string, isCompiling: boolean }> = ({ activeTheme, isCompiling }) => {
    const [renderLayer, setRenderLayer] = useState<'standard' | 'wireframe' | 'thermal'>('standard');
    
    return (
        <div className="relative aspect-video bg-black rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl group">
            {/* Scanlines Effect */}
            <div className="absolute inset-0 pointer-events-none z-20 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%]"></div>
            
            {/* Base Visuals based on Render Layer */}
            <div className={`absolute inset-0 transition-all duration-700 ${
                renderLayer === 'wireframe' ? 'opacity-20 grayscale brightness-200 blur-[1px]' : 
                renderLayer === 'thermal' ? 'hue-rotate-180 contrast-200' : 'opacity-100'
            }`}>
                <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/5 via-transparent to-brand-secondary/5"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                    <Atom className={`w-32 h-32 text-white/5 animate-spin-slow ${isCompiling ? 'text-brand-primary animate-pulse' : ''}`} />
                </div>
                {/* Simulated Grid */}
                <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px)', backgroundSize: '2rem 2rem' }}></div>
            </div>

            {/* HUD Overlays */}
            <div className="absolute top-6 left-6 z-30 flex flex-col gap-2">
                <div className="px-3 py-1.5 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_#22c55e]"></div>
                    <span className="text-[9px] font-black text-white uppercase tracking-widest font-mono">Engine: active_render_v4</span>
                </div>
                <div className="px-3 py-1.5 bg-black/60 backdrop-blur-md border border-white/10 rounded-lg flex items-center gap-3">
                    <Activity className="w-3.5 h-3.5 text-brand-secondary" />
                    <span className="text-[9px] font-black text-white uppercase tracking-widest font-mono">Current Theme: {activeTheme || 'Default_Void'}</span>
                </div>
            </div>

            <div className="absolute top-6 right-6 z-30 flex gap-2">
                {['standard', 'wireframe', 'thermal'].map((layer) => (
                    <button 
                        key={layer}
                        onClick={() => setRenderLayer(layer as any)}
                        className={`px-3 py-1 rounded-lg text-[8px] font-black uppercase border transition-all ${renderLayer === layer ? 'bg-brand-primary border-brand-primary text-black' : 'bg-black/40 border-white/10 text-white hover:border-brand-primary/50'}`}
                    >
                        {layer}
                    </button>
                ))}
            </div>

            {/* Interactive Object Marker */}
            <div className="absolute top-1/2 left-1/3 z-30 pointer-events-none group-hover:pointer-events-auto">
                <div className="relative group/marker">
                    <div className="w-8 h-8 border-t-2 border-l-2 border-brand-primary group-hover:w-12 group-hover:h-12 transition-all"></div>
                    <div className="absolute top-0 left-10 whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity">
                        <span className="bg-brand-primary text-black text-[8px] font-black uppercase px-2 py-0.5 rounded">Object: Virtual_Node_101</span>
                    </div>
                </div>
            </div>

            {/* Bottom Controls */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-3 p-2 bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10">
                <button className="p-3 bg-brand-surface border border-white/10 rounded-xl hover:text-brand-primary transition-all"><Vr className="w-5 h-5"/></button>
                <button className="p-3 bg-brand-surface border border-white/10 rounded-xl hover:text-brand-primary transition-all"><Rotate3d className="w-5 h-5"/></button>
                <button className="p-3 bg-brand-surface border border-white/10 rounded-xl hover:text-brand-primary transition-all"><Move className="w-5 h-5"/></button>
                <div className="h-6 w-px bg-white/10 mx-2"></div>
                <button className="px-6 py-3 bg-brand-primary text-black text-[10px] font-black uppercase tracking-widest rounded-xl hover:shadow-glow-primary active:scale-95 transition-all">Compile Scene</button>
            </div>

            {/* Latency / Performance Stats */}
            <div className="absolute bottom-6 right-8 z-30 text-right opacity-40 font-mono text-[8px] space-y-1">
                <p>FPS: 60.2</p>
                <p>LATENCY: 12ms</p>
                <p>UPLOADING_VRAM: 84%</p>
            </div>
        </div>
    );
};

export default function MetaverseBuilderPage() {
    const { showNotification, activeNetwork } = useAppContext();
    const [isAiLoading, setIsAiLoading] = useState(false);
    const [aiPrompt, setAiPrompt] = useState('');
    const [claimedSessionBalance, setClaimedSessionBalance] = useState(0);
    const [activeTheme, setActiveTheme] = useState('Cyber_Genesis');
    const [aiConfig, setAiConfig] = useState<any>(null);

    const [lands, setLands] = useState<VirtualLand[]>([
        { id: '101', name: 'Plage de Nacre', rarity: 'Rare', isStaked: false, accumulatedRewards: 0, lastUpdate: Date.now(), theme: 'Oceanic' },
        { id: '205', name: 'Sommet d\'Argent', rarity: 'Epic', isStaked: true, accumulatedRewards: 12.5401, lastUpdate: Date.now(), theme: 'Cyber_Genesis' },
        { id: '777', name: 'Cité du Néon', rarity: 'Legendary', isStaked: true, accumulatedRewards: 45.2105, lastUpdate: Date.now(), theme: 'Cyber_Genesis' },
    ]);

    // Precise Real-time Yield Accumulator
    useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now();
            setLands(prevLands => prevLands.map(land => {
                if (land.isStaked) {
                    const config = RARITY_CONFIG[land.rarity];
                    const elapsedSeconds = (now - land.lastUpdate) / 1000;
                    const yieldEarned = config.baseYield * config.multiplier * elapsedSeconds;
                    return { 
                        ...land, 
                        accumulatedRewards: land.accumulatedRewards + yieldEarned, 
                        lastUpdate: now 
                    };
                }
                return { ...land, lastUpdate: now };
            }));
        }, 1000);
        return () => clearInterval(interval);
    }, []);

    const handleArchitectAI = async () => {
        if (!aiPrompt.trim() || !process.env.API_KEY) {
            showNotification(aiPrompt.trim() ? "Sentinel API key missing." : "Entrez un concept de monde.", "error");
            return;
        }

        setIsAiLoading(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const schema = {
                type: Type.OBJECT,
                properties: {
                    themeName: { type: Type.STRING },
                    terrainStats: {
                        type: Type.OBJECT,
                        properties: { elevation: { type: Type.NUMBER }, moisture: { type: Type.NUMBER }, complexity: { type: Type.NUMBER } },
                        required: ["elevation", "moisture", "complexity"]
                    },
                    yieldForecast: { type: Type.NUMBER, description: "Projet de bonus de rendement (0.1 - 2.5)" },
                    narrative: { type: Type.STRING, description: "Une courte description technique du monde." }
                },
                required: ["themeName", "terrainStats", "yieldForecast", "narrative"]
            };

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: `En tant qu'Architecte Metaverse, génère les paramètres techniques pour ce concept de monde : "${aiPrompt}". Réponds en JSON uniquement.`,
                config: { responseMimeType: "application/json", responseSchema: schema }
            });

            const result = JSON.parse(response.text.trim());
            setAiConfig(result);
            setActiveTheme(result.themeName);
            showNotification(`Architecture "${result.themeName}" synchronisée avec le Viewport !`, "success");
        } catch (e) {
            showNotification("L'analyse Sentinel a échoué.", "error");
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleStake = (id: string) => {
        setLands(prev => prev.map(l => l.id === id ? { ...l, isStaked: true, lastUpdate: Date.now() } : l));
        showNotification("Parcelle activée comme noeud de calcul.", "success");
    };

    const handleClaim = (id: string | 'all') => {
        const toClaim = id === 'all' ? lands.reduce((acc, l) => acc + l.accumulatedRewards, 0) : lands.find(l => l.id === id)?.accumulatedRewards || 0;
        if (toClaim <= 0) return;

        setClaimedSessionBalance(prev => prev + toClaim);
        setLands(prev => prev.map(l => (id === 'all' || id === l.id) ? { ...l, accumulatedRewards: 0 } : l));
        showNotification(`${toClaim.toFixed(4)} $BDPY sécurisés dans votre Vault.`, "success");
    };

    const totalMultiplier = useMemo(() => 
        lands.filter(l => l.isStaked).reduce((acc, l) => acc + RARITY_CONFIG[l.rarity].multiplier, 0)
    , [lands]);

    return (
        <div className="animate-fadeIn max-w-screen-2xl mx-auto pb-20 px-4 md:px-6 space-y-10">
            <header className="flex flex-col lg:flex-row justify-between items-end gap-6 bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 enterprise-gradient shadow-enterprise">
                <div className="space-y-3">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full mb-1">
                        <Rotate3d className="w-3.5 h-3.5 text-brand-primary" />
                        <span className="text-[10px] font-black uppercase text-brand-primary tracking-widest">Spatial Assets Foundry v3</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-orbitron font-bold text-white tracking-tighter uppercase">Metaverse <span className="text-brand-primary">Architect</span></h1>
                    <p className="text-sm text-brand-text-muted font-mono uppercase tracking-widest opacity-60">Unified Virtual Estate Controller • Real-time Yield Monitoring</p>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full md:w-auto">
                    <div className="bg-brand-bg/60 p-4 rounded-2xl border border-white/10 shadow-inner">
                        <p className="text-[9px] font-black text-brand-text-muted uppercase mb-1">Total Staked</p>
                        <p className="text-xl font-mono font-bold text-brand-secondary">{lands.filter(l => l.isStaked).length} Parcels</p>
                    </div>
                    <div className="bg-brand-bg/60 p-4 rounded-2xl border border-white/10 shadow-inner">
                        <p className="text-[9px] font-black text-brand-text-muted uppercase mb-1">Global Multiplier</p>
                        <p className="text-xl font-mono font-bold text-brand-primary">x{totalMultiplier.toFixed(1)}</p>
                    </div>
                    <div className="hidden md:block bg-brand-bg/60 p-4 rounded-2xl border border-white/10 shadow-inner">
                        <p className="text-[9px] font-black text-brand-text-muted uppercase mb-1">Compute Health</p>
                        <p className="text-xl font-mono font-bold text-green-400">99.9%</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Viewport & AI Construction */}
                <div className="lg:col-span-8 space-y-8">
                    <ViewportHUD activeTheme={activeTheme} isCompiling={isAiLoading} />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* AI Architect Interface */}
                        <div className="bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 relative overflow-hidden group shadow-xl">
                            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                                <Bot className="w-20 h-20 text-brand-primary" />
                            </div>
                            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3">
                                <Sparkles className="w-5 h-5 text-brand-primary" /> Virtual Architect AI
                            </h3>
                            <textarea 
                                value={aiPrompt}
                                /* Fix: Removed redundant setAiPrompt call inside onChange on line 144 */
                                onChange={(e) => setAiPrompt(e.target.value)}
                                placeholder="Décrivez votre vision spatiale (ex: Un avant-poste sur Mars avec des domes en verre)..."
                                className="w-full bg-brand-bg border border-white/10 rounded-2xl p-5 text-xs text-white min-h-[120px] focus:border-brand-primary transition-all outline-none resize-none"
                            />
                            <button 
                                onClick={handleArchitectAI}
                                disabled={isAiLoading}
                                className="w-full mt-4 py-4 bg-brand-primary text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:shadow-glow-primary transition-all flex items-center justify-center gap-2"
                            >
                                {isAiLoading ? <><Loader className="w-4 h-4 animate-spin" /> Analyse des Vecteurs...</> : "Générer Spécifications Mondiales"}
                            </button>

                            {aiConfig && (
                                <div className="mt-6 animate-slideDown p-5 bg-brand-bg/50 rounded-2xl border border-brand-primary/20 space-y-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-[10px] font-black text-brand-secondary uppercase tracking-widest flex items-center gap-2"><Target className="w-3.5 h-3.5" /> Project Summary</span>
                                        <span className="text-xs font-bold text-white uppercase">{aiConfig.themeName}</span>
                                    </div>
                                    <p className="text-[10px] text-brand-text-muted leading-relaxed italic">"{aiConfig.narrative}"</p>
                                    <div className="grid grid-cols-3 gap-2">
                                        <AiStat label="Elev." val={aiConfig.terrainStats.elevation} />
                                        <AiStat label="Humid." val={aiConfig.terrainStats.moisture} />
                                        <AiStat label="Yield" val={aiConfig.yieldForecast} suffix="x" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Staking Fleet Management */}
                        <div className="bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 shadow-xl space-y-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-3">
                                    <HandCoins className="w-5 h-5 text-brand-secondary" /> Parcels Fleet
                                </h3>
                                <button onClick={() => handleClaim('all')} className="text-[10px] font-black text-brand-secondary uppercase hover:underline">Claim All</button>
                            </div>

                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                {lands.map((land) => (
                                    <div key={land.id} className={`p-4 rounded-2xl border transition-all ${land.isStaked ? 'bg-brand-secondary/5 border-brand-secondary/20' : 'bg-brand-bg border-white/5 opacity-60'}`}>
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold border ${RARITY_CONFIG[land.rarity].bg} ${RARITY_CONFIG[land.rarity].color} border-current/20`}>
                                                    {land.id.substring(0, 1)}
                                                </div>
                                                <div>
                                                    <p className="text-xs font-bold text-white">{land.name}</p>
                                                    <p className="text-[9px] font-mono text-brand-text-muted">Rarity: {land.rarity}</p>
                                                </div>
                                            </div>
                                            {land.isStaked ? (
                                                <div className="text-right">
                                                    <p className="text-[10px] font-mono font-bold text-brand-secondary">+{land.accumulatedRewards.toFixed(4)} $BDPY</p>
                                                    <span className="text-[8px] font-black text-green-400 uppercase">Yielding</span>
                                                </div>
                                            ) : (
                                                <button onClick={() => handleStake(land.id)} className="px-4 py-1.5 bg-white text-black text-[9px] font-black uppercase rounded-lg hover:bg-brand-primary transition-colors">Stake</button>
                                            )}
                                        </div>
                                        {land.isStaked && (
                                            <div className="w-full bg-brand-bg h-1 rounded-full overflow-hidden border border-white/5">
                                                <div className="bg-brand-secondary h-full animate-pulse" style={{ width: '100%' }}></div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Control Panel & Quick Actions */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Scene Registry */}
                    <div className="bg-brand-surface p-6 rounded-[2rem] border border-white/5 shadow-xl">
                        <h4 className="text-xs font-black uppercase text-brand-text-muted tracking-widest mb-6 flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-brand-primary" /> Global Scene Registry
                        </h4>
                        <div className="space-y-4">
                            <RegistryItem label="Total Polygons" value="4.2M" />
                            <RegistryItem label="Active Shaders" value="28" />
                            <RegistryItem label="Collision Mesh" value="Validated" status="success" />
                            <RegistryItem label="Network Sync" value="14ms" status="success" />
                            <div className="pt-4 border-t border-white/5">
                                <div className="flex justify-between text-[9px] font-black text-brand-text-muted uppercase mb-2">
                                    <span>VRAM Allocation</span>
                                    <span>72%</span>
                                </div>
                                <div className="w-full bg-brand-bg h-1.5 rounded-full overflow-hidden border border-white/5">
                                    <div className="bg-brand-primary h-full w-[72%] shadow-glow-primary"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Experimental Meta-Contracts */}
                    <div className="bg-brand-surface p-6 rounded-[2rem] border border-white/5 shadow-xl space-y-4">
                        <h4 className="text-xs font-black uppercase text-brand-text-muted tracking-widest mb-2 flex items-center gap-2">
                            <FileCode className="w-4 h-4 text-brand-secondary" /> Experimental Meta-Contracts
                        </h4>
                        <MetaContractCard 
                            title="Cross-Meta Portal" 
                            desc="Protocol de transfert spatial inter-chaînes."
                            code={`contract SpatialBridge is ReentrancyGuard {\n  event Teleport(address user, uint256 destId);\n}`}
                        />
                        <MetaContractCard 
                            title="Procedural Growth" 
                            desc="Logic d'évolution organique des assets."
                            code={`contract OrganicAsset is ERC721 {\n  mapping(uint256 => uint256) public maturity;\n}`}
                        />
                    </div>

                    {/* Quick Marketplace Assets */}
                    <div className="bg-brand-surface p-6 rounded-[2rem] border border-white/5 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h4 className="text-xs font-black uppercase text-brand-text-muted tracking-widest flex items-center gap-2">
                                <Store className="w-4 h-4 text-brand-primary" /> Store Spotlight
                            </h4>
                            <Link href="/NFTMarketplacePage" className="text-[10px] text-brand-primary font-black uppercase hover:underline">Full Store</Link>
                        </div>
                        <div className="space-y-3">
                            <MarketItem name="Holo-Statue v2" price="0.05 ETH" rarity="Epic" />
                            <MarketItem name="Cyber-Crate #42" price="0.02 ETH" rarity="Rare" />
                            <MarketItem name="Void-Lantern" price="0.15 ETH" rarity="Legendary" />
                        </div>
                        <button className="w-full mt-6 py-3 bg-brand-surface-2 border border-white/5 text-[10px] font-black uppercase tracking-widest text-white hover:bg-brand-surface transition-all rounded-xl">
                            Uploader mes Assets (FBX/GLB)
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

// --- STYLED SUB-COMPONENTS ---

const AiStat = ({ label, val, suffix = "" }: { label: string, val: number, suffix?: string }) => (
    <div className="text-center p-2 bg-black/40 rounded-xl border border-white/5">
        <p className="text-[8px] font-black text-brand-text-muted uppercase mb-0.5">{label}</p>
        <p className="text-xs font-mono font-bold text-white">{val}{suffix}</p>
    </div>
);

const RegistryItem = ({ label, value, status }: { label: string, value: string, status?: 'success' | 'warning' }) => (
    <div className="flex justify-between items-center group">
        <span className="text-[10px] font-bold text-brand-text-muted uppercase tracking-tighter group-hover:text-white transition-colors">{label}</span>
        <div className="flex items-center gap-2">
            {status === 'success' && <div className="w-1 h-1 rounded-full bg-green-500 shadow-[0_0_5px_#22c55e]"></div>}
            <span className={`text-[10px] font-mono font-bold ${status === 'success' ? 'text-green-400' : 'text-white'}`}>{value}</span>
        </div>
    </div>
);

const MetaContractCard = ({ title, desc, code }: { title: string, desc: string, code: string }) => (
    <div className="bg-brand-bg p-4 rounded-2xl border border-white/5 group hover:border-brand-secondary/30 transition-all">
        <div className="flex justify-between items-start mb-2">
            <h5 className="text-[11px] font-black text-white uppercase group-hover:text-brand-secondary transition-colors">{title}</h5>
            <button className="p-1 text-brand-secondary hover:text-white opacity-0 group-hover:opacity-100 transition-all"><Play className="w-3.5 h-3.5" /></button>
        </div>
        <p className="text-[9px] text-brand-text-muted leading-tight mb-3">{desc}</p>
        <div className="h-20 opacity-40 group-hover:opacity-100 transition-opacity">
            <CodeViewer code={code} language="solidity" fileName={title.replace(/\s+/g, '')} />
        </div>
    </div>
);

const MarketItem = ({ name, price, rarity }: { name: string, price: string, rarity: string }) => {
    const rColor = rarity === 'Legendary' ? 'text-brand-primary' : rarity === 'Epic' ? 'text-purple-400' : 'text-brand-secondary';
    return (
        <div className="flex items-center gap-3 p-2 bg-brand-bg/50 rounded-xl border border-white/5 hover:border-brand-primary/30 transition-all group">
            <div className="w-10 h-10 bg-brand-surface-2 rounded-lg flex items-center justify-center border border-white/5 text-[10px] font-black text-white/20">IMG</div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center">
                    <p className="text-[10px] font-bold text-white truncate">{name}</p>
                    <span className={`text-[7px] font-black uppercase px-1 rounded border border-current/20 ${rColor}`}>{rarity}</span>
                </div>
                <p className="text-[9px] text-brand-primary font-black font-mono mt-0.5">{price}</p>
            </div>
            <button className="p-2 bg-brand-surface-2 rounded-lg hover:bg-brand-primary hover:text-black transition-all">
                <Plus className="w-4 h-4" />
            </button>
        </div>
    );
};
