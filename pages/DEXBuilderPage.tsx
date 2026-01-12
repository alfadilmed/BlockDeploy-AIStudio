import React, { useState, useMemo, useEffect } from 'react';
/* Fix: Removed non-existent BarChart3 and added missing Cpu to imports from components/icons */
import { 
    Repeat, Play, Coins, Percent, ShieldCheck, Zap, Bot, Loader, 
    ArrowRight, Info, AlertTriangle, TrendingUp, Search, Database, 
    ChevronRight, ChevronLeft, Droplets, Terminal, CheckCircle2, Copy, BarChart, Cpu
} from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Modal from '../components/Modal';
import CodeViewer from '../components/CodeViewer';
import ProgressBar from '../components/ProgressBar';
import ChainSelector from '../components/ChainSelector';
import { GoogleGenAI, Type } from "@google/genai";
import Link from '../components/Link';

type Step = 'protocol' | 'tokens' | 'liquidity' | 'review' | 'deploy';

interface Pair {
    id: string;
    tokenA: string;
    tokenB: string;
    fee: string;
    tvl: string;
    volume24h: string;
    apr: string;
    chain: string;
}

const mockPairs: Pair[] = [
    { id: '1', tokenA: 'ETH', tokenB: 'USDC', fee: '0.3%', tvl: '$12.5M', volume24h: '$1.2M', apr: '12%', chain: 'Sepolia' },
    { id: '2', tokenA: 'WBTC', tokenB: 'USDT', fee: '0.05%', tvl: '$8.2M', volume24h: '$450k', apr: '8.5%', chain: 'Amoy' },
];

export default function DEXBuilderPage() {
    const { showNotification, activeNetwork, walletAddress } = useAppContext();
    const [currentStep, setCurrentStep] = useState<Step>('protocol');
    const [activeTab, setActiveTab] = useState<'factory' | 'registry'>('factory');
    
    // Config State
    const [config, setConfig] = useState({
        protocol: 'V2',
        tokenA: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', // Mock ETH
        tokenASymbol: 'tETH',
        tokenB: '',
        tokenBSymbol: '',
        feeTier: '0.3',
        initialAmountA: '10',
        initialAmountB: '20000',
    });

    // AI Analysis State
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiInsight, setAiInsight] = useState<{ fee: string; reasoning: string; risk: string } | null>(null);

    // Deployment State
    const [isDeploying, setIsDeploying] = useState(false);
    const [deployProgress, setDeployProgress] = useState(-1);
    const [logs, setLogs] = useState<string[]>([]);
    const [txHash, setTxHash] = useState('');

    const deploymentSteps = ['Compiler Factory', 'Init Router', 'Deploy Pair', 'Broadcast'];

    // Calculations
    const initialPrice = useMemo(() => {
        const a = parseFloat(config.initialAmountA);
        const b = parseFloat(config.initialAmountB);
        if (!a || !b) return 0;
        return b / a;
    }, [config.initialAmountA, config.initialAmountB]);

    const handleNext = () => {
        const steps: Step[] = ['protocol', 'tokens', 'liquidity', 'review', 'deploy'];
        const idx = steps.indexOf(currentStep);
        if (idx < steps.length - 1) setCurrentStep(steps[idx + 1]);
    };

    const handlePrev = () => {
        const steps: Step[] = ['protocol', 'tokens', 'liquidity', 'review', 'deploy'];
        const idx = steps.indexOf(currentStep);
        if (idx > 0) setCurrentStep(steps[idx - 1]);
    };

    const handleAiAnalyze = async () => {
        if (!config.tokenASymbol || !config.tokenBSymbol) {
            showNotification("Spécifiez les symboles des tokens pour l'analyse IA.", "error");
            return;
        }
        if (!process.env.API_KEY) {
            showNotification("Clé API Sentinel manquante.", "error");
            return;
        }

        setIsAnalyzing(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const schema = {
                type: Type.OBJECT,
                properties: {
                    fee: { type: Type.STRING, description: "Fee tier suggested (e.g. '0.05')" },
                    reasoning: { type: Type.STRING, description: "Technical reasoning in French" },
                    risk: { type: Type.STRING, description: "Risk level (Low, Medium, High)" }
                },
                required: ["fee", "reasoning", "risk"]
            };

            const prompt = `Analyse cette paire de trading DEX : ${config.tokenASymbol} / ${config.tokenBSymbol}. 
            Le protocole est ${config.protocol}. Suggère le frais (feeTier) optimal parmi 0.01, 0.05, 0.3, 1.0. 
            Réponds en JSON uniquement.`;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: { responseMimeType: "application/json", responseSchema: schema }
            });

            const data = JSON.parse(response.text.trim());
            setAiInsight(data);
            setConfig({ ...config, feeTier: data.fee });
            showNotification("Stratégie LP optimisée par l'IA !", "success");
        } catch (e) {
            showNotification("L'analyse IA a échoué.", "error");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const startDeployment = () => {
        setIsDeploying(true);
        setDeployProgress(0);
        setLogs(["Initialisation du pipeline...", `Target Chain: ${activeNetwork}`]);

        const interval = setInterval(() => {
            setDeployProgress(prev => {
                if (prev >= deploymentSteps.length - 1) {
                    clearInterval(interval);
                    setTxHash(`0x${Math.random().toString(16).slice(2, 12)}...`);
                    return prev;
                }
                const next = prev + 1;
                setLogs(l => [...l, `Execution de l'étape: ${deploymentSteps[next]}`]);
                return next;
            });
        }, 1500);
    };

    return (
        <div className="animate-fadeIn max-w-7xl mx-auto pb-20 px-4 md:px-0">
            <header className="mb-12 flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 enterprise-gradient shadow-enterprise">
                <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full mb-2">
                        <Droplets className="w-3.5 h-3.5 text-brand-primary" />
                        <span className="text-[10px] font-black uppercase text-brand-primary tracking-widest">Liquidity Factory Active</span>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-orbitron font-bold text-white tracking-tighter uppercase">DEX <span className="text-brand-primary">Architect</span></h1>
                    <p className="text-sm text-brand-text-muted font-mono uppercase tracking-widest opacity-60">Unified AMM Deployment Pipeline • Standard & Concentrated Liquidity</p>
                </div>
                <div className="flex bg-brand-bg/60 p-1 rounded-xl border border-white/10 w-full md:w-auto">
                    <button onClick={() => setActiveTab('factory')} className={`flex-1 md:flex-none px-6 py-2.5 text-[11px] font-black uppercase rounded-lg transition-all ${activeTab === 'factory' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:text-white'}`}>Builder</button>
                    <button onClick={() => setActiveTab('registry')} className={`flex-1 md:flex-none px-6 py-2.5 text-[11px] font-black uppercase rounded-lg transition-all ${activeTab === 'registry' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:text-white'}`}>Pair Registry</button>
                </div>
            </header>

            {activeTab === 'factory' ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    {/* Progress Sidebar */}
                    <div className="lg:col-span-3 space-y-2">
                        {['Architecture', 'Assets', 'Liquidity', 'Foundry Review', 'Forge'].map((s, i) => {
                            const stepKeys: Step[] = ['protocol', 'tokens', 'liquidity', 'review', 'deploy'];
                            const isActive = stepKeys[i] === currentStep;
                            const isPassed = stepKeys.indexOf(currentStep) > i;
                            return (
                                <div key={s} className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${isActive ? 'bg-brand-primary/10 border-brand-primary/40 text-white' : 'border-transparent text-brand-text-muted opacity-60'}`}>
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${isActive ? 'bg-brand-primary text-black shadow-glow-primary' : isPassed ? 'bg-green-500 text-black' : 'bg-brand-surface-2'}`}>
                                        {isPassed ? '✓' : i + 1}
                                    </div>
                                    <span className="text-[11px] font-black uppercase tracking-widest">{s}</span>
                                </div>
                            );
                        })}

                        {/* Price Preview Card */}
                        <div className="mt-10 bg-brand-surface p-6 rounded-3xl border border-white/5 space-y-6">
                            {/* Fix: Replaced non-existent BarChart3 icon with BarChart */}
                            <h4 className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest flex items-center gap-2"><BarChart className="w-4 h-4" /> Market Projection</h4>
                            <div>
                                <p className="text-[9px] text-brand-text-muted uppercase mb-1">Exchange Rate</p>
                                <p className="text-2xl font-mono font-black text-brand-secondary">
                                    {initialPrice > 0 ? `1 ${config.tokenASymbol || 'A'} = ${initialPrice.toFixed(4)} ${config.tokenBSymbol || 'B'}` : 'N/A'}
                                </p>
                            </div>
                            <div>
                                <p className="text-[9px] text-brand-text-muted uppercase mb-1">Liquidity Depth</p>
                                <div className="h-1.5 w-full bg-brand-bg rounded-full overflow-hidden">
                                    <div className="h-full bg-brand-secondary shadow-glow-secondary transition-all duration-1000" style={{ width: config.initialAmountA ? '75%' : '0%' }}></div>
                                </div>
                                <p className="text-[9px] text-right text-brand-secondary mt-1 font-bold uppercase">Optimal Depth Detected</p>
                            </div>
                        </div>
                    </div>

                    {/* Main Workspace */}
                    <div className="lg:col-span-9 space-y-8">
                        <div className="bg-brand-surface p-10 rounded-[3rem] border border-white/5 shadow-enterprise min-h-[550px] relative overflow-hidden">
                            
                            {currentStep === 'protocol' && (
                                <div className="space-y-8 animate-fadeIn">
                                    <div>
                                        <h3 className="text-2xl font-orbitron font-bold text-white mb-2">Select Architecture</h3>
                                        <p className="text-sm text-brand-text-muted">Choose the AMM engine for your automated market maker.</p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <button 
                                            onClick={() => setConfig({...config, protocol: 'V2'})}
                                            className={`p-8 rounded-3xl border-2 text-left transition-all ${config.protocol === 'V2' ? 'bg-brand-primary/5 border-brand-primary shadow-glow-primary/10' : 'bg-brand-bg/50 border-white/5 hover:border-white/20'}`}
                                        >
                                            <div className="w-12 h-12 bg-brand-bg rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                                                <Database className="w-6 h-6 text-brand-primary" />
                                            </div>
                                            <h4 className="text-xl font-bold text-white mb-2">V2 Standard</h4>
                                            <p className="text-xs text-brand-text-muted leading-relaxed">Full-range constant product liquidity. Ideal for high volatility or community assets.</p>
                                        </button>
                                        <button 
                                            onClick={() => setConfig({...config, protocol: 'V3'})}
                                            className={`p-8 rounded-3xl border-2 text-left transition-all ${config.protocol === 'V3' ? 'bg-brand-primary/5 border-brand-primary shadow-glow-primary/10' : 'bg-brand-bg/50 border-white/5 hover:border-white/20'}`}
                                        >
                                            <div className="w-12 h-12 bg-brand-bg rounded-2xl flex items-center justify-center mb-6 border border-white/10">
                                                <Cpu className="w-6 h-6 text-brand-secondary" />
                                            </div>
                                            <h4 className="text-xl font-bold text-white mb-2">V3 Concentrated</h4>
                                            <p className="text-xs text-brand-text-muted leading-relaxed">Maximum capital efficiency. Focus liquidity on custom price ranges for pro traders.</p>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {currentStep === 'tokens' && (
                                <div className="space-y-8 animate-fadeIn">
                                    <div>
                                        <h3 className="text-2xl font-orbitron font-bold text-white mb-2">Pair Components</h3>
                                        <p className="text-sm text-brand-text-muted">Bind the two underlying assets to create the market.</p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Primary Asset (Token A)</label>
                                                <input 
                                                    type="text" value={config.tokenA} onChange={e => setConfig({...config, tokenA: e.target.value})}
                                                    className="w-full bg-brand-bg border border-white/10 rounded-2xl px-5 py-4 text-xs font-mono text-white focus:border-brand-primary transition-all outline-none" 
                                                    placeholder="0x..."
                                                />
                                                <div className="flex gap-2">
                                                    <input 
                                                        type="text" value={config.tokenASymbol} onChange={e => setConfig({...config, tokenASymbol: e.target.value})}
                                                        className="w-24 bg-brand-surface-2 border border-white/5 rounded-xl px-4 py-2 text-[10px] font-black text-white" placeholder="SYMBOL"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Secondary Asset (Token B)</label>
                                                <input 
                                                    type="text" value={config.tokenB} onChange={e => setConfig({...config, tokenB: e.target.value})}
                                                    className="w-full bg-brand-bg border border-white/10 rounded-2xl px-5 py-4 text-xs font-mono text-white focus:border-brand-primary transition-all outline-none" 
                                                    placeholder="0x..."
                                                />
                                                <div className="flex gap-2">
                                                    <input 
                                                        type="text" value={config.tokenBSymbol} onChange={e => setConfig({...config, tokenBSymbol: e.target.value})}
                                                        className="w-24 bg-brand-surface-2 border border-white/5 rounded-xl px-4 py-2 text-[10px] font-black text-white" placeholder="SYMBOL"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-brand-bg/50 p-8 rounded-3xl border border-brand-primary/20 space-y-6 relative overflow-hidden">
                                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                                <Bot className="w-20 h-20 text-brand-primary" />
                                            </div>
                                            <h4 className="text-xs font-black uppercase text-brand-primary tracking-widest flex items-center gap-2">
                                                <Zap className="w-4 h-4" /> Sentinel AI Optimizer
                                            </h4>
                                            <p className="text-[11px] text-brand-text-muted leading-relaxed">
                                                Sentinel IA peut analyser la structure de votre paire pour suggérer le frais optimal et prévenir l'arbitrage.
                                            </p>
                                            <button 
                                                onClick={handleAiAnalyze}
                                                disabled={isAnalyzing}
                                                className="w-full py-3 bg-brand-primary text-black font-black uppercase text-[10px] rounded-xl hover:shadow-glow-primary transition-all flex items-center justify-center gap-2"
                                            >
                                                {isAnalyzing ? <><Loader className="w-4 h-4 animate-spin" /> Analyse...</> : "Analyser les Vecteurs"}
                                            </button>

                                            {aiInsight && (
                                                <div className="animate-slideDown p-4 bg-brand-surface rounded-2xl border border-brand-primary/30 space-y-3">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-[9px] font-black text-brand-text-muted uppercase">Suggested Fee</span>
                                                        <span className="text-sm font-black text-brand-secondary">{aiInsight.fee}%</span>
                                                    </div>
                                                    <p className="text-[10px] text-brand-text-muted italic leading-tight">"{aiInsight.reasoning}"</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 'liquidity' && (
                                <div className="space-y-8 animate-fadeIn">
                                    <div>
                                        <h3 className="text-2xl font-orbitron font-bold text-white mb-2">Initial Liquidity</h3>
                                        <p className="text-sm text-brand-text-muted">Define the genesis price by providing initial asset balances.</p>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-6">
                                            <div className="bg-brand-bg/50 p-6 rounded-2xl border border-white/5 space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[10px] font-black text-brand-text-muted uppercase">{config.tokenASymbol || 'Asset A'} Amount</span>
                                                    <span className="text-[10px] text-brand-primary font-mono">Bal: 15.24</span>
                                                </div>
                                                <input 
                                                    type="number" value={config.initialAmountA} onChange={e => setConfig({...config, initialAmountA: e.target.value})}
                                                    className="w-full bg-brand-surface border border-white/10 rounded-xl px-4 py-3 text-lg font-mono text-white focus:border-brand-primary outline-none" 
                                                />
                                            </div>
                                            <div className="bg-brand-bg/50 p-6 rounded-2xl border border-white/5 space-y-4">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-[10px] font-black text-brand-text-muted uppercase">{config.tokenBSymbol || 'Asset B'} Amount</span>
                                                    <span className="text-[10px] text-brand-primary font-mono">Bal: 25k</span>
                                                </div>
                                                <input 
                                                    type="number" value={config.initialAmountB} onChange={e => setConfig({...config, initialAmountB: e.target.value})}
                                                    className="w-full bg-brand-surface border border-white/10 rounded-xl px-4 py-3 text-lg font-mono text-white focus:border-brand-primary outline-none" 
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-6">
                                            <div className="bg-brand-surface-2/40 p-8 rounded-3xl border border-white/5 flex flex-col justify-center text-center">
                                                <p className="text-[10px] font-black text-brand-text-muted uppercase tracking-[0.2em] mb-4">Initial Ratio</p>
                                                <div className="text-4xl font-mono font-black text-white">1 : {initialPrice.toLocaleString()}</div>
                                                <p className="text-[10px] text-brand-secondary mt-2 font-mono uppercase tracking-widest">{config.tokenASymbol} / {config.tokenBSymbol}</p>
                                            </div>
                                            <div className="p-5 bg-brand-primary/5 border border-brand-primary/20 rounded-2xl flex items-start gap-4">
                                                <Info className="w-5 h-5 text-brand-primary shrink-0" />
                                                <p className="text-[11px] text-brand-text-muted leading-relaxed">
                                                    Le premier LP définit le prix. Assurez-vous que le ratio correspond à la valeur de marché pour éviter l'arbitrage immédiat.
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 'review' && (
                                <div className="space-y-8 animate-fadeIn">
                                    <div>
                                        <h3 className="text-2xl font-orbitron font-bold text-white mb-2">Foundry Review</h3>
                                        <p className="text-sm text-brand-text-muted">Validate the pair parameters before generating bytecode.</p>
                                    </div>
                                    <div className="bg-brand-bg rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
                                        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/5 bg-brand-surface-2/30">
                                            <div className="p-6 text-center">
                                                <p className="text-[9px] font-black text-brand-text-muted uppercase mb-1">Architecture</p>
                                                <p className="text-sm font-bold text-white uppercase">{config.protocol}</p>
                                            </div>
                                            <div className="p-6 text-center">
                                                <p className="text-[9px] font-black text-brand-text-muted uppercase mb-1">Fee Tier</p>
                                                <p className="text-sm font-bold text-brand-primary">{config.feeTier}%</p>
                                            </div>
                                            <div className="p-6 text-center">
                                                <p className="text-[9px] font-black text-brand-text-muted uppercase mb-1">Target Chain</p>
                                                <p className="text-sm font-bold text-white uppercase">{activeNetwork}</p>
                                            </div>
                                            <div className="p-6 text-center">
                                                <p className="text-[9px] font-black text-brand-text-muted uppercase mb-1">Health Score</p>
                                                <p className="text-sm font-bold text-green-400">99.2%</p>
                                            </div>
                                        </div>
                                        <div className="p-8 space-y-4">
                                            <div className="flex justify-between items-center py-3 border-b border-white/5">
                                                <span className="text-[10px] font-black text-brand-text-muted uppercase">Primary Asset</span>
                                                <span className="text-xs font-mono font-bold text-white truncate max-w-[200px]">{config.tokenA}</span>
                                            </div>
                                            <div className="flex justify-between items-center py-3 border-b border-white/5">
                                                <span className="text-[10px] font-black text-brand-text-muted uppercase">Secondary Asset</span>
                                                <span className="text-xs font-mono font-bold text-white truncate max-w-[200px]">{config.tokenB}</span>
                                            </div>
                                            <div className="flex justify-between items-center py-3">
                                                <span className="text-[10px] font-black text-brand-text-muted uppercase">Impermanent Loss Risk</span>
                                                <span className="text-xs font-black text-orange-400 uppercase tracking-tighter">Medium (Estimated)</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {currentStep === 'deploy' && (
                                <div className="space-y-10 animate-fadeIn flex flex-col items-center justify-center py-10">
                                    {!isDeploying ? (
                                        <div className="text-center space-y-8 max-w-md">
                                            <div className="w-24 h-24 bg-brand-primary/10 rounded-[2rem] border border-brand-primary/30 flex items-center justify-center mx-auto shadow-glow-primary/10 rotate-3">
                                                <Repeat className="w-12 h-12 text-brand-primary" />
                                            </div>
                                            <div>
                                                <h3 className="text-3xl font-orbitron font-bold text-white tracking-tighter">Forge Ready</h3>
                                                <p className="text-brand-text-muted mt-3 text-sm leading-relaxed italic">
                                                    Tous les vecteurs sont validés. L'initialisation déploiera la Factory, le Router et la Paire sur {activeNetwork}.
                                                </p>
                                            </div>
                                            <button 
                                                onClick={startDeployment}
                                                className="w-full py-5 bg-brand-primary text-black font-black uppercase tracking-[0.2em] text-xs rounded-2xl shadow-glow-primary transition-all hover:scale-[1.01] active:scale-95"
                                            >
                                                Initialize DEX Forge
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="w-full space-y-10">
                                            <div className="space-y-4">
                                                <div className="flex justify-between items-end">
                                                    <div>
                                                        <p className="text-[10px] font-black text-brand-primary uppercase tracking-[0.3em] mb-1">Foundry Pipeline</p>
                                                        <h4 className="text-2xl font-orbitron font-bold text-white">{deploymentSteps[deployProgress] || 'Traitement...'}</h4>
                                                    </div>
                                                    <span className="text-2xl font-mono font-black text-brand-secondary">{((deployProgress + 1) * 25)}%</span>
                                                </div>
                                                <ProgressBar steps={deploymentSteps} currentStep={deployProgress} />
                                            </div>

                                            <div className="bg-black rounded-3xl border border-white/10 h-64 flex flex-col shadow-2xl overflow-hidden">
                                                <div className="bg-brand-surface-2/50 px-5 py-2 border-b border-white/5 flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <Terminal className="w-3 h-3 text-brand-primary" />
                                                        <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">Real-time Compiler Output</span>
                                                    </div>
                                                </div>
                                                <div className="flex-1 p-6 font-mono text-[11px] overflow-y-auto custom-scrollbar space-y-2">
                                                    {logs.map((log, i) => (
                                                        <div key={i} className="flex gap-3 animate-fadeIn">
                                                            <span className="text-white/20">[{new Date().toLocaleTimeString()}]</span>
                                                            <span className="text-brand-secondary">{'>'}</span>
                                                            <span className="text-brand-text-muted">{log}</span>
                                                        </div>
                                                    ))}
                                                    <div className="animate-pulse">_</div>
                                                </div>
                                            </div>

                                            {txHash && (
                                                <div className="animate-slideUp p-6 bg-brand-bg rounded-[2.5rem] border border-green-500/20 shadow-glow-primary/5 flex items-center justify-between">
                                                    <div className="flex items-center gap-6">
                                                        <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center border border-green-500/20">
                                                            <CheckCircle2 className="w-8 h-8 text-green-400" />
                                                        </div>
                                                        <div>
                                                            <h4 className="text-lg font-bold text-white">Market Deployed Successfully</h4>
                                                            <div className="flex items-center gap-2 mt-1">
                                                                <span className="text-xs font-mono text-brand-secondary">{txHash}</span>
                                                                <button onClick={() => { navigator.clipboard.writeText(txHash); showNotification("Hash copié !"); }} className="p-1 hover:bg-white/5 rounded"><Copy className="w-3 h-3 text-brand-text-muted" /></button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <Link href="/MyDappsPage" className="px-8 py-4 bg-brand-surface-2 border border-brand-primary/30 text-brand-primary rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-primary hover:text-black transition-all">
                                                        View Inventory
                                                    </Link>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Stepper Navigation Buttons */}
                            {!isDeploying && (
                                <div className="absolute bottom-10 left-10 right-10 flex justify-between">
                                    <button 
                                        onClick={handlePrev} 
                                        disabled={currentStep === 'protocol'}
                                        className="flex items-center gap-2 px-6 py-3 text-[11px] font-black uppercase tracking-widest text-brand-text-muted hover:text-white transition-all disabled:opacity-0"
                                    >
                                        <ChevronLeft className="w-4 h-4" /> Go Back
                                    </button>
                                    <button 
                                        onClick={handleNext} 
                                        disabled={currentStep === 'deploy'}
                                        className="flex items-center gap-2 px-8 py-4 bg-white text-black font-black uppercase tracking-widest text-[11px] rounded-2xl shadow-xl hover:bg-brand-secondary transition-all active:scale-95 disabled:opacity-0"
                                    >
                                        Continue Phase <ArrowRight className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                <div className="space-y-6 animate-fadeIn">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {mockPairs.map(pair => (
                            <div key={pair.id} className="bg-brand-surface p-6 rounded-3xl border border-white/5 shadow-enterprise hover:border-brand-primary/30 transition-all group">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="flex -space-x-3">
                                            <div className="w-10 h-10 rounded-full bg-brand-bg border border-white/10 flex items-center justify-center font-bold text-brand-primary shadow-lg">{pair.tokenA.charAt(0)}</div>
                                            <div className="w-10 h-10 rounded-full bg-brand-bg border border-white/10 flex items-center justify-center font-bold text-brand-secondary shadow-lg">{pair.tokenB.charAt(0)}</div>
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-white text-lg">{pair.tokenA}/{pair.tokenB}</h4>
                                            <p className="text-[10px] font-mono text-brand-text-muted uppercase tracking-widest">{pair.chain} Infrastructure</p>
                                        </div>
                                    </div>
                                    <span className="px-2 py-0.5 bg-brand-primary/10 text-brand-primary text-[9px] font-black uppercase rounded border border-brand-primary/20">Fee: {pair.fee}</span>
                                </div>
                                <div className="grid grid-cols-3 gap-4 mb-6">
                                    <div className="text-center">
                                        <p className="text-[9px] text-brand-text-muted uppercase mb-1">TVL</p>
                                        <p className="text-sm font-bold text-white font-mono">{pair.tvl}</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[9px] text-brand-text-muted uppercase mb-1">Volume 24h</p>
                                        <p className="text-sm font-bold text-white font-mono">{pair.volume24h}</p>
                                    </div>
                                    <div className="text-center">
                                        <p className="text-[9px] text-brand-text-muted uppercase mb-1">Est. APR</p>
                                        <p className="text-sm font-bold text-green-400 font-mono">{pair.apr}</p>
                                    </div>
                                </div>
                                <div className="flex gap-3">
                                    <button className="flex-1 py-2.5 bg-brand-surface-2 border border-white/5 text-[10px] font-black uppercase tracking-widest text-white rounded-xl hover:bg-brand-surface transition-all">Analytics</button>
                                    <button className="flex-1 py-2.5 bg-brand-primary/10 border border-brand-primary/30 text-brand-primary text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-brand-primary hover:text-black transition-all">Add Liquidity</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// --- STYLED SUB-COMPONENTS ---
const InputGroup = ({ label, ...props }: any) => (
    <div className="space-y-2">
        <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">{label}</label>
        <input 
            className="w-full bg-brand-bg border border-white/10 rounded-2xl px-5 py-4 text-xs font-mono text-white focus:border-brand-primary transition-all outline-none" 
            {...props}
        />
    </div>
);
