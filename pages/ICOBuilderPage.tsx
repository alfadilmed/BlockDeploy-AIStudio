import React, { useState, useMemo, useEffect } from 'react';
import { 
    Coins, Users, Lock, Eye, CheckCircle2, ExternalLink, Bot, Zap, 
    TrendingUp, ShieldCheck, AlertTriangle, Info, ArrowRight, ChevronLeft,
    Plus, Trash2, PieChartIcon, Target, Clock, Loader, Terminal, Fingerprint, Shield
} from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Modal from '../components/Modal';
import ProgressBar from '../components/ProgressBar';
import ChainSelector from '../components/ChainSelector';
import Link from '../components/Link';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip } from 'recharts';
import { GoogleGenAI, Type } from "@google/genai";

type ICOStep = 'tokenomics' | 'sale' | 'security' | 'review';

const COLORS = ['#ED4747', '#00F0FF', '#9b59b6', '#2c2c2c'];

export default function ICOBuilderPage() {
    const { showNotification, activeNetwork } = useAppContext();
    const [currentStep, setCurrentStep] = useState<ICOStep>('tokenomics');
    const [isConfirmModalOpen, setConfirmModalOpen] = useState(false);
    const [isDeploying, setIsDeploying] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [deploymentProgress, setDeploymentProgress] = useState(-1);
    const [deployedTx, setDeployedTx] = useState('');
    const [logs, setLogs] = useState<string[]>([]);

    // State principal de l'ICO
    const [icoData, setIcoData] = useState({
        tokenAddress: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984',
        projectName: 'Nova Protocol',
        tokenSymbol: 'NOVA',
        totalTokenSupply: '100000000',
        allocation: '40000000',
        price: '0.0005', // ETH per Token
        softCap: '50',
        hardCap: '150',
        minBuy: '0.1',
        maxBuy: '5',
        whitelistEnabled: false,
        vestingEnabled: true,
        vestingCliff: '30', // Days
        vestingDuration: '180', // Days
        listingRate: '0.0007', // Price after ICO
    });

    const steps = [
        { id: 'tokenomics', title: 'Tokenomics', icon: Coins },
        { id: 'sale', title: 'Vente', icon: Target },
        { id: 'security', title: 'Sécurité', icon: ShieldCheck },
        { id: 'review', title: 'Foundry', icon: Eye },
    ];

    const deploymentSteps = ['Validation du Contrat', 'Mise en Séquestre', 'Initialisation Pool', 'Succès'];

    // Calculs dynamiques
    const valuationMetrics = useMemo(() => {
        const supply = parseFloat(icoData.totalTokenSupply) || 0;
        const price = parseFloat(icoData.price) || 0;
        const fdvEth = supply * price;
        const raisedPct = (parseFloat(icoData.allocation) / supply) * 100;
        return { fdvEth, raisedPct };
    }, [icoData]);

    const chartData = useMemo(() => [
        { name: 'Public Sale', value: parseFloat(icoData.allocation) },
        { name: 'Reserve', value: parseFloat(icoData.totalTokenSupply) - parseFloat(icoData.allocation) }
    ], [icoData]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target as any;
        setIcoData(prev => ({ 
            ...prev, 
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value 
        }));
    };

    const handleAiSuggest = async () => {
        if (!process.env.API_KEY) {
            showNotification("Clé API Sentinel manquante.", "error");
            return;
        }
        setIsAnalyzing(true);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `En tant qu'expert en Launchpads Crypto, suggère les paramètres d'ICO optimaux pour un projet nommé "${icoData.projectName}". 
            Supply totale: ${icoData.totalTokenSupply}. Réseau: ${activeNetwork}.
            Réponds en JSON uniquement avec ces clés: price (ETH), hardCap (ETH), allocation (amount), vestingCliff (days).`;

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt,
                config: { responseMimeType: "application/json" }
            });

            const suggestions = JSON.parse(response.text.trim());
            setIcoData(prev => ({
                ...prev,
                price: suggestions.price.toString(),
                hardCap: suggestions.hardCap.toString(),
                allocation: suggestions.allocation.toString(),
                vestingCliff: suggestions.vestingCliff.toString()
            }));
            showNotification("Stratégie optimisée par Sentinel IA !", "success");
        } catch (e) {
            showNotification("Erreur lors de l'analyse IA.", "error");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const confirmDeploy = () => {
        setConfirmModalOpen(false);
        setIsDeploying(true);
        setDeploymentProgress(0);
        setLogs(["Initialisation du pipeline...", "Vérification de la liquidité sur " + activeNetwork]);

        const interval = setInterval(() => {
            setDeploymentProgress(prev => {
                if (prev >= deploymentSteps.length - 1) {
                    clearInterval(interval);
                    setDeployedTx(`0x${Math.random().toString(16).slice(2, 12)}...`);
                    return prev;
                }
                const next = prev + 1;
                setLogs(l => [...l, `Étape ${next}: ${deploymentSteps[next]} en cours...`]);
                return next;
            });
        }, 1500);
    };

    const nextStep = () => {
        const idx = steps.findIndex(s => s.id === currentStep);
        if (idx < steps.length - 1) setCurrentStep(steps[idx + 1].id as ICOStep);
    };

    const prevStep = () => {
        const idx = steps.findIndex(s => s.id === currentStep);
        if (idx > 0) setCurrentStep(steps[idx - 1].id as ICOStep);
    };

    return (
        <div className="animate-fadeIn max-w-6xl mx-auto pb-20">
            <header className="mb-12 flex flex-col md:flex-row justify-between items-end gap-6 bg-brand-surface p-8 rounded-3xl border border-white/5 shadow-enterprise relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-primary to-brand-secondary opacity-30"></div>
                <div className="relative z-10">
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white tracking-tighter uppercase">ICO <span className="text-brand-primary">Architect</span></h1>
                    <p className="text-sm text-brand-text-muted mt-2 font-mono uppercase tracking-widest opacity-60">Unified Token Sale Foundry • Standard ERC-20 & Cross-Chain</p>
                </div>
                <div className="flex gap-4 relative z-10">
                    <button 
                        onClick={handleAiSuggest}
                        disabled={isAnalyzing}
                        className="px-6 py-3 bg-brand-bg border border-white/10 rounded-2xl text-[10px] font-black uppercase text-brand-secondary hover:border-brand-secondary transition-all flex items-center gap-2"
                    >
                        {isAnalyzing ? <Loader className="w-4 h-4 animate-spin" /> : <Bot className="w-5 h-5" />}
                        Stratégie IA
                    </button>
                    <div className="px-6 py-3 bg-brand-primary/10 border border-brand-primary/20 rounded-2xl">
                        <p className="text-[10px] font-black uppercase text-brand-primary tracking-widest">Active Tunnel</p>
                        <p className="text-xs font-bold text-white mt-1 uppercase">{activeNetwork}</p>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Stepper Navigation */}
                <div className="lg:col-span-3 space-y-2">
                    {steps.map((step, idx) => (
                        <button
                            key={step.id}
                            onClick={() => setCurrentStep(step.id as ICOStep)}
                            className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all border ${currentStep === step.id ? 'bg-brand-primary text-black border-brand-primary shadow-glow-primary' : 'bg-brand-surface border-white/5 text-brand-text-muted hover:border-white/20'}`}
                        >
                            <step.icon className={`w-5 h-5 ${currentStep === step.id ? 'text-black' : 'text-brand-primary'}`} />
                            <div className="text-left">
                                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Étape 0{idx + 1}</p>
                                <p className="text-sm font-bold">{step.title}</p>
                            </div>
                            {currentStep === step.id && <ArrowRight className="ml-auto w-4 h-4" />}
                        </button>
                    ))}

                    <div className="mt-8 bg-brand-surface p-6 rounded-3xl border border-white/5 space-y-4">
                        <h4 className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-4">Aperçu Valuation</h4>
                        <div className="space-y-4">
                            <div>
                                <p className="text-[9px] text-brand-text-muted uppercase">FDV (Projeté)</p>
                                <p className="text-xl font-mono font-bold text-brand-secondary">{valuationMetrics.fdvEth.toFixed(2)} ETH</p>
                            </div>
                            <div>
                                <p className="text-[9px] text-brand-text-muted uppercase">Circulation après vente</p>
                                <p className="text-xl font-mono font-bold text-white">{valuationMetrics.raisedPct.toFixed(1)}%</p>
                            </div>
                            <div className="h-40 -mx-4">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={chartData} dataKey="value" innerRadius={45} outerRadius={65} paddingAngle={5} stroke="none">
                                            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                                        </Pie>
                                        <RechartsTooltip contentStyle={{ backgroundColor: '#020617', border: 'none', borderRadius: '12px', fontSize: '10px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Form Content */}
                <div className="lg:col-span-9 space-y-8">
                    <div className="bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 shadow-xl min-h-[500px]">
                        {currentStep === 'tokenomics' && (
                            <div className="animate-fadeIn space-y-8">
                                <div className="flex items-center gap-3 border-b border-white/5 pb-6">
                                    <Coins className="w-8 h-8 text-brand-primary" />
                                    <div>
                                        <h3 className="text-2xl font-orbitron font-bold text-white">Identité & Distribution</h3>
                                        <p className="text-sm text-brand-text-muted">Définissez les fondations de votre actif et la part allouée à la communauté.</p>
                                    </div>
                                </div>
                                <div className="mb-6">
                                    <ChainSelector />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Nom du Projet" name="projectName" value={icoData.projectName} onChange={handleInputChange} placeholder="Ex: Jupiter DAO" />
                                    <InputGroup label="Ticker Symbole" name="tokenSymbol" value={icoData.tokenSymbol} onChange={handleInputChange} placeholder="Ex: JUP" />
                                    <InputGroup label="Supply Totale" name="totalTokenSupply" value={icoData.totalTokenSupply} onChange={handleInputChange} type="number" />
                                    <InputGroup label="Allocation Vente" name="allocation" value={icoData.allocation} onChange={handleInputChange} type="number" subLabel={`Part de la supply: ${valuationMetrics.raisedPct.toFixed(1)}%`} />
                                </div>
                                <div className="p-5 bg-brand-primary/5 border border-brand-primary/20 rounded-2xl flex items-start gap-4">
                                    <Info className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
                                    <p className="text-xs text-brand-text-muted leading-relaxed">
                                        BlockDeploy recommande d'allouer au moins <span className="text-white font-bold">20%</span> de la supply à la vente publique pour garantir une liquidité saine lors du listing.
                                    </p>
                                </div>
                            </div>
                        )}

                        {currentStep === 'sale' && (
                            <div className="animate-fadeIn space-y-8">
                                <div className="flex items-center gap-3 border-b border-white/5 pb-6">
                                    <Target className="w-8 h-8 text-brand-secondary" />
                                    <div>
                                        <h3 className="text-2xl font-orbitron font-bold text-white">Paramètres de Vente</h3>
                                        <p className="text-sm text-brand-text-muted">Fixez les prix et les limites de participation pour vos investisseurs.</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <InputGroup label="Prix par Token (ETH)" name="price" value={icoData.price} onChange={handleInputChange} placeholder="0.001" />
                                    <InputGroup label="Hard Cap (ETH)" name="hardCap" value={icoData.hardCap} onChange={handleInputChange} type="number" />
                                    <InputGroup label="Achat Minimum (ETH)" name="minBuy" value={icoData.minBuy} onChange={handleInputChange} placeholder="0.1" />
                                    <InputGroup label="Achat Maximum (ETH)" name="maxBuy" value={icoData.maxBuy} onChange={handleInputChange} placeholder="5" />
                                </div>
                                <div className="bg-brand-bg rounded-2xl p-6 border border-white/5">
                                    <h4 className="text-xs font-black uppercase text-brand-text-muted mb-4 tracking-widest">Stratégie de Listing Post-ICO</h4>
                                    <div className="flex items-center gap-6">
                                        <div className="flex-1">
                                            <label className="text-[10px] font-black uppercase text-brand-text-muted mb-2 block">Prix Listing (AMM)</label>
                                            <input name="listingRate" type="text" value={icoData.listingRate} onChange={handleInputChange} className="w-full bg-brand-surface border border-white/10 rounded-xl px-4 py-3 text-sm text-white" />
                                        </div>
                                        <div className="w-48 text-right">
                                            <p className="text-[10px] text-brand-text-muted uppercase">Prime de Listing</p>
                                            <p className="text-2xl font-bold text-green-400">+{((parseFloat(icoData.listingRate) / parseFloat(icoData.price) - 1) * 100).toFixed(0)}%</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {currentStep === 'security' && (
                            <div className="animate-fadeIn space-y-8">
                                <div className="flex items-center gap-3 border-b border-white/5 pb-6">
                                    <ShieldCheck className="w-8 h-8 text-brand-primary" />
                                    <div>
                                        <h3 className="text-2xl font-orbitron font-bold text-white">Protection & Gouvernance</h3>
                                        <p className="text-sm text-brand-text-muted">Activez les modules Sentinel pour sécuriser la levée de fonds.</p>
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <SecurityToggle 
                                        icon={Lock} 
                                        title="Système de Vesting" 
                                        description="Déblocage progressif des tokens pour éviter les dumps post-listing."
                                        enabled={icoData.vestingEnabled}
                                        onToggle={() => setIcoData(p => ({ ...p, vestingEnabled: !p.vestingEnabled }))}
                                    />
                                    {icoData.vestingEnabled && (
                                        <div className="grid grid-cols-2 gap-4 pl-12 animate-slideDown">
                                            <InputGroup label="Période Cliff (Jours)" name="vestingCliff" value={icoData.vestingCliff} onChange={handleInputChange} type="number" />
                                            <InputGroup label="Durée de déblocage (Jours)" name="vestingDuration" value={icoData.vestingDuration} onChange={handleInputChange} type="number" />
                                        </div>
                                    )}

                                    <SecurityToggle 
                                        icon={Fingerprint} 
                                        title="Accès Whitelist" 
                                        description="Seules les adresses approuvées peuvent participer à la vente."
                                        enabled={icoData.whitelistEnabled}
                                        onToggle={() => setIcoData(p => ({ ...p, whitelistEnabled: !p.whitelistEnabled }))}
                                    />
                                    <SecurityToggle 
                                        icon={Shield} 
                                        title="Anti-Bot Engine" 
                                        description="Limitation de la fréquence des transactions pour contrer les bots."
                                        enabled={true}
                                        onToggle={() => {}}
                                        readonly
                                    />
                                </div>
                            </div>
                        )}

                        {currentStep === 'review' && (
                            <div className="animate-fadeIn space-y-8">
                                <div className="flex items-center gap-3 border-b border-white/5 pb-6">
                                    <Eye className="w-8 h-8 text-white" />
                                    <div>
                                        <h3 className="text-2xl font-orbitron font-bold text-white">Foundry Finalization</h3>
                                        <p className="text-sm text-brand-text-muted">Vérification finale des paramètres avant l'émission on-chain.</p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        <SummaryRow label="Projet" value={icoData.projectName} />
                                        <SummaryRow label="Hard Cap" value={`${icoData.hardCap} ETH`} highlight />
                                        <SummaryRow label="Prix ICO" value={`${icoData.price} ETH`} />
                                        <SummaryRow label="Vesting" value={icoData.vestingEnabled ? `${icoData.vestingCliff}j Cliff / ${icoData.vestingDuration}j Durée` : 'Désactivé'} />
                                        <SummaryRow label="Whitelist" value={icoData.whitelistEnabled ? 'Active (Merkle Tree)' : 'Publique'} />
                                    </div>
                                    <div className="bg-brand-bg rounded-2xl p-6 border border-white/10 flex flex-col items-center justify-center text-center">
                                        <div className="w-16 h-16 bg-brand-primary/10 rounded-full flex items-center justify-center mb-4">
                                            <AlertTriangle className="w-8 h-8 text-brand-primary" />
                                        </div>
                                        <p className="text-xs text-brand-text-muted leading-relaxed">
                                            En cliquant sur le déploiement, vous allez initialiser le contrat de prévente sur <span className="text-white font-bold">{activeNetwork}</span>. Les tokens alloués seront automatiquement bloqués par le contrat.
                                        </p>
                                    </div>
                                </div>
                                <button 
                                    onClick={() => setConfirmModalOpen(true)}
                                    className="w-full mt-8 py-5 bg-brand-primary text-black font-black uppercase tracking-[0.2em] rounded-2xl shadow-glow-primary hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-3"
                                >
                                    <Zap className="w-6 h-6" /> Initialiser la Vente Publique
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="flex justify-between items-center px-4">
                        <button 
                            onClick={prevStep} 
                            disabled={currentStep === 'tokenomics'}
                            className="flex items-center gap-2 text-[10px] font-black uppercase text-brand-text-muted hover:text-white transition-colors disabled:opacity-0"
                        >
                            <ChevronLeft className="w-4 h-4" /> Retour
                        </button>
                        <div className="flex gap-1.5">
                            {steps.map(s => (
                                <div key={s.id} className={`w-8 h-1 rounded-full transition-all duration-500 ${currentStep === s.id ? 'bg-brand-primary w-12' : 'bg-white/10'}`}></div>
                            ))}
                        </div>
                        <button 
                            onClick={nextStep} 
                            disabled={currentStep === 'review'}
                            className="flex items-center gap-2 text-[10px] font-black uppercase text-brand-primary hover:text-white transition-colors disabled:opacity-0"
                        >
                            Étape Suivante <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Modal de Confirmation */}
            <Modal isOpen={isConfirmModalOpen} onClose={() => setConfirmModalOpen(false)} title="Confirmation Déploiement Sentinel" icon={<AlertTriangle className="text-brand-primary" />}>
                <div className="p-2 space-y-6">
                    <p className="text-sm text-brand-text-muted leading-relaxed">
                        Vous êtes sur le point de déployer l'ICO de <span className="text-white font-bold">{icoData.projectName}</span>. 
                        Cette action va engendrer une transaction sur le réseau de test actuel. Vérifiez vos soldes.
                    </p>
                    <div className="bg-brand-bg rounded-xl p-4 border border-white/5 font-mono text-xs space-y-2">
                        <div className="flex justify-between"><span>TARGET_RPC:</span><span className="text-brand-secondary">{activeNetwork}</span></div>
                        <div className="flex justify-between"><span>GAS_ESTIMATE:</span><span className="text-green-400">~0.045 ETH</span></div>
                    </div>
                    <div className="flex gap-3 pt-4">
                        <button onClick={() => setConfirmModalOpen(false)} className="flex-1 py-3 bg-brand-surface-2 rounded-xl text-xs font-black uppercase text-white hover:bg-white/5 transition-all">Avorter</button>
                        <button onClick={confirmDeploy} className="flex-1 py-3 bg-brand-primary text-black rounded-xl text-xs font-black uppercase shadow-glow-primary transition-all">Signer & Déployer</button>
                    </div>
                </div>
            </Modal>

            {/* Modal de Déploiement Progressif */}
            <Modal isOpen={isDeploying} onClose={() => !deployedTx && null} title="Foundry Pipeline Status" icon={<Terminal className="text-brand-primary" />}>
                <div className="p-4 space-y-8">
                    <div className="space-y-4">
                        <div className="flex justify-between items-end">
                            <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">Processus d'émission</p>
                            <p className="text-sm font-bold text-brand-primary">{deployedTx ? 'Finalisé' : `${(deploymentProgress + 1) * 25}%`}</p>
                        </div>
                        <ProgressBar steps={deploymentSteps} currentStep={deploymentProgress} />
                    </div>

                    <div className="bg-black rounded-2xl border border-white/10 p-5 h-48 overflow-y-auto custom-scrollbar font-mono text-[10px]">
                        {logs.map((log, i) => (
                            <div key={i} className="flex gap-3 mb-2 animate-fadeIn">
                                <span className="text-white/20">[{new Date().toLocaleTimeString()}]</span>
                                <span className="text-brand-secondary">{'>'}</span>
                                <span className="text-brand-text-muted">{log}</span>
                            </div>
                        ))}
                        {isDeploying && !deployedTx && (
                            <div className="flex items-center gap-2 text-brand-primary">
                                <span className="animate-pulse">_</span>
                            </div>
                        )}
                        {deployedTx && (
                            <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-xl animate-fadeIn">
                                <p className="text-green-400 font-bold mb-2 flex items-center gap-2">
                                    <CheckCircle2 className="w-4 h-4" /> SUCCESS: DEPLOYMENT CONFIRMED
                                </p>
                                <p className="text-white truncate">TX: {deployedTx}</p>
                            </div>
                        )}
                    </div>

                    {deployedTx && (
                        <div className="flex gap-3 pt-4">
                            <button onClick={() => window.location.reload()} className="flex-1 py-4 bg-brand-surface-2 rounded-2xl text-[10px] font-black uppercase text-white hover:bg-white/5 transition-all">Nouveau Launch</button>
                            <Link href="/MyDappsPage" className="flex-1 py-4 bg-brand-primary text-black rounded-2xl text-[10px] font-black uppercase text-center shadow-glow-primary transition-all">Accéder Dashboard</Link>
                        </div>
                    )}
                </div>
            </Modal>
        </div>
    );
}

// --- SOUS-COMPOSANTS DE STYLE ---

const InputGroup = ({ label, subLabel, ...props }: any) => (
    <div className="space-y-2">
        <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">{label}</label>
        <input 
            className="w-full bg-brand-bg border border-white/10 rounded-2xl px-5 py-4 text-sm text-white focus:border-brand-primary outline-none transition-all placeholder:text-brand-text-muted/30 shadow-inner"
            {...props}
        />
        {subLabel && <p className="text-[9px] text-brand-text-muted italic ml-1">{subLabel}</p>}
    </div>
);

const SecurityToggle = ({ icon: Icon, title, description, enabled, onToggle, readonly = false }: any) => (
    <div 
        onClick={!readonly ? onToggle : undefined}
        className={`flex items-start gap-5 p-5 rounded-2xl border-2 transition-all cursor-pointer ${enabled ? 'bg-brand-primary/5 border-brand-primary/30' : 'bg-brand-bg border-white/5 hover:border-white/20'}`}
    >
        <div className={`p-3 rounded-xl ${enabled ? 'bg-brand-primary/20 text-brand-primary' : 'bg-brand-surface text-brand-text-muted'}`}>
            <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1">
            <h4 className="font-bold text-white mb-1">{title}</h4>
            <p className="text-xs text-brand-text-muted leading-relaxed">{description}</p>
        </div>
        {!readonly && (
            <div className={`w-12 h-6 rounded-full p-1 transition-colors ${enabled ? 'bg-brand-primary' : 'bg-brand-surface-2'}`}>
                <div className={`w-4 h-4 bg-white rounded-full transition-transform ${enabled ? 'translate-x-6' : ''}`}></div>
            </div>
        )}
    </div>
);

const SummaryRow = ({ label, value, highlight = false }: any) => (
    <div className="flex justify-between items-center py-3 border-b border-white/5 last:border-0 group">
        <span className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest group-hover:text-white transition-colors">{label}</span>
        <span className={`font-mono text-sm font-bold ${highlight ? 'text-brand-secondary' : 'text-white'}`}>{value}</span>
    </div>
);