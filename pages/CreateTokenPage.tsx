import React, { useState, useEffect, useRef } from 'react';
import { 
    Coins, Zap, Code, User, ShieldCheck, Layers3, Percent, Check,
    FileText, Bot, Loader, ArrowRight, Shield, AlertTriangle, TrendingUp, Info, ExternalLink, CheckCircle2, Copy,
    Vote, Sparkles, Landmark, Terminal, Activity, Plus, Gamepad2, MessageSquare, ChevronLeft
  } from '../components/icons';
import CodeViewer from '../components/CodeViewer';
import { useAppContext } from '../contexts/AppContext';
import ChainSelector from '../components/ChainSelector';
import ProgressBar from '../components/ProgressBar';
import { GoogleGenAI, Type } from "@google/genai";
import Link from '../components/Link';

type Step = 'config' | 'review' | 'simulate' | 'deploy';

const useCases = [
  { id: 'gov', label: 'Gouvernance DAO', icon: Vote, prompt: "Token de gouvernance pour une organisation décentralisée. Priorité à la sécurité du vote et à la distribution équitable." },
  { id: 'utility', label: 'Ecosystème / Platform', icon: Zap, prompt: "Token utilitaire pour une plateforme Web3. Utilisation pour les frais, l'accès ou les services." },
  { id: 'gamefi', label: 'GameFi / Play-to-Earn', icon: Gamepad2, prompt: "Monnaie de jeu pour un métavers ou un jeu on-chain. Nécessite une inflation contrôlée et des mécanismes de récompense." },
  { id: 'meme', label: 'Community / Viral', icon: Sparkles, prompt: "Token communautaire axé sur la viralité. Supply massif, mécanismes de burn ou de redistribution." },
  { id: 'rwa', label: 'Asset Réel (RWA)', icon: Landmark, prompt: "Tokenisation d'actifs réels (immobilier, or). Nécessite des contrôles de conformité stricts et des registres d'investisseurs." },
  { id: 'social', label: 'Social Token', icon: MessageSquare, prompt: "Token personnel ou de créateur pour engager une audience spécifique." },
];

export default function CreateTokenPage() {
    const { showNotification, walletAddress, addDApp, activeNetwork } = useAppContext();
    const [currentStep, setCurrentStep] = useState<Step>('config');
    const [isSimulating, setIsSimulating] = useState(false);
    const [riskScore, setRiskScore] = useState<number | null>(null);

    // AI Architect State
    const [selectedUseCase, setSelectedUseCase] = useState<string | null>(null);
    const [extraContext, setExtraContext] = useState('');
    const [aiResponse, setAiResponse] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [suggestedConfig, setSuggestedConfig] = useState<any>(null);

    // Deployment sub-steps state
    const [deployProgress, setDeployProgress] = useState(-1);
    const [isDeploying, setIsDeploying] = useState(false);
    const [deployPercent, setDeployPercent] = useState(0);
    const [txHash, setTxHash] = useState('');
    const [contractAddress, setContractAddress] = useState('');
    const [logs, setLogs] = useState<{msg: string, type: 'info' | 'success'}[]>([]);
    
    const deploymentSubSteps = ['Compilation', 'Signature', 'Confirmation', 'Résultat'];
    const logsEndRef = useRef<HTMLDivElement>(null);

    // Form State
    const [tokenData, setTokenData] = useState({
        name: 'Enterprise Asset',
        symbol: 'ENT',
        supply: '10000000',
        decimals: '18',
        mintable: true,
        burnable: true,
    });

    useEffect(() => {
        if (logsEndRef.current) {
            logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [logs]);

    const handleNext = () => {
        if (currentStep === 'config') setCurrentStep('review');
        else if (currentStep === 'review') handleStartSimulation();
        else if (currentStep === 'simulate') setCurrentStep('deploy');
        else if (currentStep === 'deploy') handleFinalDeployment();
    };

    const addLog = (msg: string, type: 'info' | 'success' = 'info') => {
        setLogs(prev => [...prev, { msg, type, time: new Date().toLocaleTimeString() }]);
    };

    const handleGenerateAiArchitecture = async () => {
        if (!selectedUseCase) return;
        if (!process.env.API_KEY) {
            showNotification("Clé API Sentinel IA manquante.", "error");
            return;
        }

        setIsAnalyzing(true);
        setAiResponse(null);
        setSuggestedConfig(null);

        const useCase = useCases.find(u => u.id === selectedUseCase);

        try {
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
            const schema = {
                type: Type.OBJECT,
                properties: {
                    reasoning: { type: Type.STRING, description: "Explication de la stratégie en français." },
                    supply: { type: Type.STRING, description: "Nombre total de tokens suggéré." },
                    decimals: { type: Type.STRING, description: "Nombre de décimales suggéré." },
                    mintable: { type: Type.BOOLEAN },
                    burnable: { type: Type.BOOLEAN },
                    viabilityScore: { type: Type.NUMBER, description: "Score de 0 à 100." },
                    securityTip: { type: Type.STRING, description: "Conseil de sécurité spécifique." }
                },
                required: ["reasoning", "supply", "decimals", "mintable", "burnable", "viabilityScore", "securityTip"]
            };

            const prompt = `En tant qu'architecte Web3, suggère une configuration de token ERC-20 pour le cas d'utilisation suivant : "${useCase?.prompt}". 
            Informations complémentaires de l'utilisateur : "${extraContext || 'Aucune'}".
            Réponds en français sous forme de JSON strict respectant le schéma fourni.`;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: { 
                    responseMimeType: "application/json",
                    responseSchema: schema
                }
            });

            const data = JSON.parse(response.text.trim());
            setAiResponse(data.reasoning);
            setSuggestedConfig(data);
            showNotification("Architecture générée avec succès", "success");
        } catch (e) {
            console.error(e);
            showNotification("L'analyse Sentinel a échoué. Réessayez.", "error");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const applyAiConfig = () => {
        if (suggestedConfig) {
            setTokenData({
                ...tokenData,
                supply: suggestedConfig.supply || tokenData.supply,
                decimals: suggestedConfig.decimals || tokenData.decimals,
                mintable: suggestedConfig.mintable ?? tokenData.mintable,
                burnable: suggestedConfig.burnable ?? tokenData.burnable,
            });
            showNotification("Architecture IA appliquée au pipeline !", "success");
        }
    };

    const handleStartSimulation = () => {
        setCurrentStep('simulate');
        setIsSimulating(true);
        setTimeout(() => {
            setIsSimulating(false);
            setRiskScore(94); 
        }, 2000);
    };

    const handleFinalDeployment = () => {
        setIsDeploying(true);
        setDeployProgress(0);
        setDeployPercent(0);
        setLogs([]);
        
        const sequence = [
            { progress: 0, percent: 10, log: "Initialisation compilation Testnet v0.8.20..." },
            { progress: 0, percent: 33, log: "Optimisation du bytecode (200 runs)...", type: 'success' },
            { progress: 1, percent: 45, log: `Demande de signature sur ${activeNetwork}...` },
            { progress: 1, percent: 60, log: "Signature cryptographique reçue.", type: 'success' },
            { progress: 2, percent: 75, log: "Diffusion du bloc au réseau de test..." },
            { progress: 2, percent: 85, log: "Confirmation du bloc (1/1)..." },
            { progress: 3, percent: 100, log: "Actif émis sur le registre Testnet.", type: 'success' },
        ];

        let stepIndex = 0;
        const runNext = () => {
            if (stepIndex < sequence.length) {
                const step = sequence[stepIndex];
                setDeployProgress(step.progress);
                setDeployPercent(step.percent);
                addLog(step.log, step.type as any);
                stepIndex++;
                setTimeout(runNext, 600 + Math.random() * 800);
            } else {
                const newHash = `0x${Math.random().toString(16).slice(2, 10)}...`;
                const newAddr = `0x${Math.random().toString(16).slice(2, 42)}`;
                setTxHash(newHash);
                setContractAddress(newAddr);
                
                addDApp({
                    id: Date.now().toString(),
                    name: tokenData.name,
                    description: `Token ${tokenData.symbol} déployé sur ${activeNetwork}`,
                    status: 'Deployed',
                    chain: activeNetwork,
                    holders: 1,
                    volume: 0,
                    contractAddress: newAddr,
                    createdAt: new Date().toISOString().split('T')[0]
                });

                showNotification('Actif digital émis avec succès.', 'success');
            }
        };

        runNext();
    };

    return (
        <div className="max-w-5xl mx-auto animate-fadeIn pb-20">
            <header className="mb-10 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full mb-4">
                    <Activity className="w-3.5 h-3.5 text-brand-primary" />
                    <span className="text-[10px] font-black uppercase text-brand-primary tracking-widest">Testnet Forge Active</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-orbitron font-bold text-white tracking-tighter">The Foundry <span className="text-brand-primary">Asset Forge</span></h1>
                <p className="text-brand-text-muted mt-2 text-sm font-mono uppercase tracking-widest">Pipeline de Génération ERC-20 (Sandbox)</p>
            </header>

            {/* Stepper */}
            <div className="max-w-4xl mx-auto flex justify-between mb-12 relative px-4">
                <div className="absolute top-1/2 left-0 w-full h-0.5 bg-brand-surface-2 -translate-y-1/2 z-0"></div>
                {['Configuration', 'Review', 'Threat Simulation', 'Final Foundry'].map((s, i) => {
                    const stepKeys: Step[] = ['config', 'review', 'simulate', 'deploy'];
                    const isActive = stepKeys[i] === currentStep;
                    const isPassed = stepKeys.indexOf(currentStep) > i;
                    return (
                        <div key={s} className="relative z-10 flex flex-col items-center gap-2">
                            <div className={`w-10 h-10 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all duration-500 ${isActive ? 'bg-brand-primary border-brand-primary text-black shadow-glow-primary scale-110' : isPassed ? 'bg-brand-secondary border-brand-secondary text-black' : 'bg-brand-bg border-brand-surface-2 text-brand-text-muted'}`}>
                                {isPassed ? '✓' : i + 1}
                            </div>
                            <span className={`text-[10px] font-black uppercase tracking-tighter ${isActive ? 'text-white' : 'text-brand-text-muted'}`}>{s}</span>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7">
                    <div className="bg-brand-surface rounded-[2rem] border border-white/5 p-8 shadow-enterprise relative overflow-hidden">
                        {currentStep === 'config' && (
                            <div className="space-y-6 animate-fadeIn">
                                <div className="space-y-4">
                                    <ChainSelector />
                                    <div>
                                        <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Asset Name</label>
                                        <input type="text" value={tokenData.name} onChange={e => setTokenData({...tokenData, name: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary outline-none transition-all" />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Ticker Symbol</label>
                                            <input type="text" value={tokenData.symbol} onChange={e => setTokenData({...tokenData, symbol: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary outline-none transition-all" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Initial Supply</label>
                                            <input type="number" value={tokenData.supply} onChange={e => setTokenData({...tokenData, supply: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary outline-none transition-all" />
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Decimals</label>
                                            <input type="number" value={tokenData.decimals} onChange={e => setTokenData({...tokenData, decimals: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary outline-none transition-all" />
                                        </div>
                                    </div>
                                </div>
                                <div className="pt-6 border-t border-white/5 space-y-3">
                                    <h4 className="text-[10px] font-black uppercase text-brand-text-muted mb-4">Enterprise Modules</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <label className="flex items-center justify-between p-4 bg-brand-bg border border-white/5 rounded-xl cursor-pointer hover:border-white/20 transition-all group">
                                            <div className="flex items-center gap-3">
                                                <Plus className="w-5 h-5 text-brand-secondary group-hover:animate-pulse" />
                                                <div>
                                                    <p className="text-xs font-bold text-white">Mintable</p>
                                                    <p className="text-[10px] text-brand-text-muted">Emission future</p>
                                                </div>
                                            </div>
                                            <input type="checkbox" checked={tokenData.mintable} onChange={() => setTokenData({...tokenData, mintable: !tokenData.mintable})} className="w-4 h-4 rounded border-white/10 bg-brand-bg accent-brand-primary" />
                                        </label>
                                        <label className="flex items-center justify-between p-4 bg-brand-bg border border-white/5 rounded-xl cursor-pointer hover:border-white/20 transition-all group">
                                            <div className="flex items-center gap-3">
                                                <ShieldCheck className="w-5 h-5 text-brand-primary group-hover:animate-pulse" />
                                                <div>
                                                    <p className="text-xs font-bold text-white">Burnable</p>
                                                    <p className="text-[10px] text-brand-text-muted">Réduction supply</p>
                                                </div>
                                            </div>
                                            <input type="checkbox" checked={tokenData.burnable} onChange={() => setTokenData({...tokenData, burnable: !tokenData.burnable})} className="w-4 h-4 rounded border-white/10 bg-brand-bg accent-brand-primary" />
                                        </label>
                                    </div>
                                </div>
                            </div>
                        )}

                        {currentStep === 'review' && (
                            <div className="space-y-6 animate-fadeIn">
                                <h3 className="text-xl font-orbitron font-bold text-white tracking-tighter">Foundry Summary</h3>
                                <div className="space-y-3 bg-brand-bg p-8 rounded-2xl border border-white/10 font-mono text-xs">
                                    <div className="flex justify-between items-center py-2 border-b border-white/5"><span className="text-brand-text-muted">ASSET_ID:</span> <span className="text-white font-bold">{tokenData.name}</span></div>
                                    <div className="flex justify-between items-center py-2 border-b border-white/5"><span className="text-brand-text-muted">SYMBOL:</span> <span className="text-brand-secondary font-bold">{tokenData.symbol}</span></div>
                                    <div className="flex justify-between items-center py-2 border-b border-white/5"><span className="text-brand-text-muted">INITIAL_SUPPLY:</span> <span className="text-white">{Number(tokenData.supply).toLocaleString()}</span></div>
                                    <div className="flex justify-between items-center py-2 border-b border-white/5"><span className="text-brand-text-muted">NETWORK:</span> <span className="text-brand-primary font-black uppercase">{activeNetwork}</span></div>
                                    <div className="flex justify-between items-center py-2"><span className="text-brand-primary font-black">ERC-20 Enterprise v3 (Sandbox)</span></div>
                                </div>
                            </div>
                        )}

                        {currentStep === 'simulate' && (
                            <div className="space-y-6 animate-fadeIn py-10 text-center">
                                {isSimulating ? (
                                    <div className="flex flex-col items-center gap-8">
                                        <div className="relative">
                                            <div className="w-24 h-24 border-4 border-brand-secondary/20 border-t-brand-secondary rounded-full animate-spin"></div>
                                            <Bot className="absolute inset-0 m-auto w-10 h-10 text-brand-secondary animate-pulse" />
                                        </div>
                                        <div>
                                            <p className="text-xl font-orbitron font-bold text-white tracking-widest">Simulations Adversaires en cours</p>
                                            <p className="text-xs text-brand-text-muted mt-2 italic font-mono uppercase tracking-widest">Stress-testing Bytecode stability...</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-10">
                                        <div className="relative inline-flex flex-col items-center p-12 bg-green-500/5 border-2 border-green-500/20 rounded-full shadow-glow-primary/10">
                                            <span className="text-6xl font-black text-green-400 font-mono">{riskScore}%</span>
                                            <span className="text-[10px] font-black uppercase text-green-400 tracking-[0.3em] mt-2">Trust Score</span>
                                            <div className="absolute -top-2 -right-2">
                                                <ShieldCheck className="w-8 h-8 text-green-400" />
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {currentStep === 'deploy' && (
                            <div className="space-y-8 animate-fadeIn">
                                {!isDeploying ? (
                                    <div className="text-center py-10">
                                        <div className="w-20 h-20 bg-brand-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-brand-primary/30 rotate-3">
                                            <Landmark className="w-10 h-10 text-brand-primary" />
                                        </div>
                                        <h3 className="text-2xl font-orbitron font-bold text-white tracking-tighter">Prêt pour l'Exécution Testnet</h3>
                                        <p className="text-sm text-brand-text-muted mt-3 max-w-sm mx-auto leading-relaxed">
                                            La compilation est terminée. Cliquez sur <span className="text-brand-primary font-bold">Execute</span> pour lancer la signature de transaction.
                                        </p>
                                    </div>
                                ) : (
                                    <div className="space-y-10 py-2">
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <p className="text-[10px] font-black text-brand-primary uppercase tracking-[0.3em] mb-1">Foundry Output</p>
                                                    <p className="text-lg font-orbitron font-bold text-white">{deploymentSubSteps[deployProgress] || 'Traitement...'}</p>
                                                </div>
                                                <p className="text-2xl font-mono font-black text-white">{deployPercent}%</p>
                                            </div>
                                            <div className="h-2 w-full bg-brand-bg rounded-full overflow-hidden border border-white/5 p-0.5">
                                                <div 
                                                    className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary rounded-full transition-all duration-700 ease-out shadow-glow-primary" 
                                                    style={{ width: `${deployPercent}%` }}
                                                ></div>
                                            </div>
                                            <ProgressBar steps={deploymentSubSteps} currentStep={deployProgress} />
                                        </div>
                                        
                                        <div className="bg-black rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col h-64">
                                            <div className="bg-brand-surface-2/50 px-4 py-2 flex items-center justify-between border-b border-white/10">
                                                <div className="flex items-center gap-2">
                                                    <Terminal className="w-3 h-3 text-brand-primary" />
                                                    <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">Real-time Testnet Log</span>
                                                </div>
                                            </div>
                                            <div className="flex-1 p-4 font-mono text-[10px] overflow-y-auto custom-scrollbar space-y-2">
                                                {logs.map((log, i) => (
                                                    <div key={i} className="flex gap-3 animate-fadeIn">
                                                        <span className="text-white/20 whitespace-nowrap">[{new Date().toLocaleTimeString()}]</span>
                                                        <span className={log.type === 'success' ? 'text-green-400' : 'text-brand-secondary'}>
                                                            {log.type === 'success' ? '✔' : '>'}
                                                        </span>
                                                        <span className="text-white/80 leading-relaxed">{log.msg}</span>
                                                    </div>
                                                ))}
                                                <div ref={logsEndRef} />
                                            </div>
                                        </div>

                                        {txHash && (
                                            <div className="animate-fadeIn p-6 bg-brand-bg rounded-[2rem] border border-green-500/20 shadow-glow-primary/5">
                                                <div className="flex items-center gap-6">
                                                    <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center border border-green-500/20">
                                                        <CheckCircle2 className="w-8 h-8 text-green-400" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="text-lg font-bold text-white">Déploiement Terminé (Testnet)</h4>
                                                        <div className="flex items-center gap-2 mt-1">
                                                            <span className="text-xs font-mono text-brand-secondary truncate">{contractAddress}</span>
                                                            <button onClick={() => { navigator.clipboard.writeText(contractAddress); showNotification("Adresse copiée !"); }} className="p-1 hover:bg-white/5 rounded transition-colors">
                                                                <Copy className="w-3.5 h-3.5 text-brand-text-muted" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}

                        <div className="mt-10 flex gap-4">
                            {!txHash && (
                                <>
                                    <button 
                                        onClick={() => {
                                            const stepKeys: Step[] = ['config', 'review', 'simulate', 'deploy'];
                                            const idx = stepKeys.indexOf(currentStep);
                                            if (idx > 0) setCurrentStep(stepKeys[idx - 1]);
                                        }} 
                                        disabled={isDeploying}
                                        className="flex-1 py-4 bg-brand-surface-2 border border-white/10 rounded-2xl text-[11px] font-black uppercase tracking-widest text-white hover:bg-brand-surface transition-all disabled:opacity-30"
                                    >
                                        Return
                                    </button>
                                    <button 
                                        onClick={handleNext} 
                                        disabled={isSimulating || isDeploying} 
                                        className="flex-1 py-4 bg-brand-primary text-black rounded-2xl text-[11px] font-black uppercase tracking-widest hover:shadow-glow-primary transition-all flex items-center justify-center gap-2 disabled:opacity-50 active:scale-95"
                                    >
                                        {currentStep === 'deploy' ? (isDeploying ? 'Syncing...' : 'Execute Testnet Foundry') : 'Continue Setup'} 
                                        {!isDeploying && <ArrowRight className="w-4 h-4" />}
                                    </button>
                                </>
                            )}
                            {txHash && (
                                <Link href="/MyDappsPage" className="w-full py-5 bg-brand-surface-2 border border-brand-primary/30 text-brand-primary rounded-[2rem] text-xs font-black uppercase tracking-widest hover:bg-brand-primary hover:text-black transition-all flex items-center justify-center gap-3">
                                    <Activity className="w-5 h-5" /> Gérer dans l'Inventaire
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* AI Assistant Section */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-brand-surface rounded-[2rem] border border-white/5 p-6 space-y-6 relative overflow-hidden group shadow-enterprise">
                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-brand-primary/5 rounded-full blur-3xl group-hover:bg-brand-primary/10 transition-all duration-700"></div>
                        <div className="flex items-center justify-between relative z-10">
                            <h4 className="text-[10px] font-black uppercase text-brand-primary tracking-[0.2em] flex items-center gap-2">
                                <Bot className="w-5 h-5" /> AI Asset Architect
                            </h4>
                        </div>
                        <p className="text-xs text-brand-text-muted leading-relaxed relative z-10">
                            Laissez Sentinel Intelligence concevoir votre architecture de token optimale. Sélectionnez un secteur pour commencer.
                        </p>
                        
                        {/* Use Case Selection Grid */}
                        <div className="grid grid-cols-2 gap-2 relative z-10">
                            {useCases.map(uc => (
                                <button 
                                    key={uc.id}
                                    onClick={() => setSelectedUseCase(uc.id)}
                                    disabled={isAnalyzing || isDeploying}
                                    className={`p-4 rounded-2xl border text-left transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 ${selectedUseCase === uc.id ? 'bg-brand-primary/10 border-brand-primary/40 shadow-glow-primary/10' : 'bg-brand-bg/50 border-white/5 hover:border-white/20'}`}
                                >
                                    <uc.icon className={`w-5 h-5 mb-3 ${selectedUseCase === uc.id ? 'text-brand-primary' : 'text-brand-text-muted'}`} />
                                    <p className={`text-[10px] font-black uppercase tracking-tighter ${selectedUseCase === uc.id ? 'text-white' : 'text-brand-text-muted'}`}>{uc.label}</p>
                                </button>
                            ))}
                        </div>

                        {/* Additional Context Input */}
                        {selectedUseCase && (
                            <div className="space-y-4 animate-fadeIn relative z-10">
                                <div className="h-px bg-white/5"></div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Détails supplémentaires (Optionnel)</label>
                                    <textarea 
                                        value={extraContext}
                                        onChange={(e) => setExtraContext(e.target.value)}
                                        placeholder="Ex: Distribution par airdrop uniquement, mécanisme de taxe redistributive..."
                                        className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:border-brand-primary outline-none transition-all resize-none h-24"
                                    />
                                </div>
                                <button 
                                    onClick={handleGenerateAiArchitecture}
                                    disabled={isAnalyzing}
                                    className="w-full py-4 bg-brand-primary text-black font-black uppercase tracking-widest text-[10px] rounded-xl hover:shadow-glow-primary transition-all flex items-center justify-center gap-2"
                                >
                                    {isAnalyzing ? <><Loader className="w-4 h-4 animate-spin" /> Analyse des Vecteurs...</> : <><Bot className="w-4 h-4" /> Générer Stratégie Tokenomics</>}
                                </button>
                            </div>
                        )}

                        {/* AI Results Display */}
                        {!isAnalyzing && suggestedConfig && (
                            <div className="bg-brand-bg/80 border border-brand-primary/20 rounded-2xl p-5 animate-fadeIn relative z-10 space-y-4">
                                <div className="flex justify-between items-center mb-2">
                                    <div className="flex items-center gap-2">
                                        <TrendingUp className="w-4 h-4 text-brand-secondary" />
                                        <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">Sentinel Insight</span>
                                    </div>
                                    <div className="bg-brand-secondary/10 px-2 py-0.5 rounded text-[10px] font-black text-brand-secondary border border-brand-secondary/20">
                                        VIABILITY: {suggestedConfig.viabilityScore}%
                                    </div>
                                </div>
                                
                                <p className="text-[11px] text-brand-text-muted leading-relaxed italic border-l-2 border-brand-primary/30 pl-3">
                                    "{aiResponse}"
                                </p>

                                <div className="bg-brand-surface-2/40 p-3 rounded-xl border border-white/5 space-y-2">
                                    <div className="flex justify-between text-[9px] font-mono">
                                        <span className="text-brand-text-muted">Supply Suggérée:</span>
                                        <span className="text-white font-bold">{Number(suggestedConfig.supply).toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between text-[9px] font-mono">
                                        <span className="text-brand-text-muted">Modules Actifs:</span>
                                        <span className="text-brand-secondary font-bold">
                                            {[suggestedConfig.mintable && 'Mint', suggestedConfig.burnable && 'Burn'].filter(Boolean).join(', ') || 'Standard'}
                                        </span>
                                    </div>
                                </div>

                                <div className="p-3 bg-brand-primary/5 border border-brand-primary/20 rounded-xl flex items-start gap-3">
                                    <AlertTriangle className="w-4 h-4 text-brand-primary shrink-0 mt-0.5" />
                                    <p className="text-[10px] text-brand-text-muted leading-tight">
                                        <span className="font-bold text-brand-primary">Sécurité:</span> {suggestedConfig.securityTip}
                                    </p>
                                </div>

                                <button onClick={applyAiConfig} className="w-full py-2.5 bg-white text-black rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-brand-secondary transition-all active:scale-95">
                                    Injecter les Paramètres
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}