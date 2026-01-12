import React, { useState } from 'react';
import type { DApp } from '../types';
import { 
    CheckCircle2, XCircle, Loader, Layers3, Settings, ChevronRight, Zap, Copy, 
    Check, AlertTriangle, Bug, Wrench, FileCode, Edit, Save, X, Link as LinkIcon, 
    Terminal as TerminalIcon, ChevronDown, Calendar, Briefcase, ExternalLink, Bot, ShieldCheck,
    Folder
} from './icons';
import { useRouter } from '../routing';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { useAppContext } from '../contexts/AppContext';
import Modal from './Modal';
import Link from './Link';

const statusStyles = {
    Deployed: {
        icon: CheckCircle2,
        color: 'text-green-400',
        bgColor: 'bg-green-500/20',
        borderColor: 'border-green-500/40',
        text: 'OPÉRATIONNEL',
        glow: 'shadow-[0_0_20px_rgba(74,222,128,0.3)]',
        animation: 'animate-status-glow'
    },
    'In Test': {
        icon: Loader,
        color: 'text-yellow-400',
        bgColor: 'bg-yellow-500/20',
        borderColor: 'border-yellow-500/40',
        text: 'EN TEST',
        glow: 'shadow-[0_0_20px_rgba(250,204,21,0.3)]',
        animation: 'animate-pulse'
    },
    Error: {
        icon: XCircle,
        color: 'text-brand-primary',
        bgColor: 'bg-brand-primary/20',
        borderColor: 'border-brand-primary/40',
        text: 'INCIDENT DÉTECTÉ',
        glow: 'shadow-[0_0_20px_rgba(237,71,71,0.4)]',
        animation: 'animate-pulse-fast'
    },
    Draft: {
        icon: Layers3,
        color: 'text-brand-text-muted',
        bgColor: 'bg-white/5',
        borderColor: 'border-white/10',
        text: 'BROUILLON',
        glow: '',
        animation: ''
    },
};

interface DAppCardProps {
    dapp: DApp;
    onViewDetails: (dapp: DApp) => void;
}

const DAppCard: React.FC<DAppCardProps> = ({ dapp, onViewDetails }) => {
    const { id, name, description, status, chain, contractAddress, projectId, createdAt, aiAnalysis } = dapp;
    const { icon: Icon, color, bgColor, borderColor, text, glow, animation } = statusStyles[status];
    const { navigate } = useRouter();
    const { showNotification, updateDApp, projects } = useAppContext();
    
    const [isConfigLoading, setIsConfigLoading] = useState(false);
    const [isDetailsLoading, setIsDetailsLoading] = useState(false);
    const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [isEditingAddress, setIsEditingAddress] = useState(false);
    const [localAddress, setLocalAddress] = useState(contractAddress || '');
    const [isExpanded, setIsExpanded] = useState(false);

    const [sparkData] = useState(() => Array.from({ length: 15 }, (_, i) => ({ 
        time: i,
        val: 40 + Math.random() * 60 
    })));

    const handleProjectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        e.stopPropagation();
        const newProjectId = e.target.value || undefined;
        updateDApp(id, { projectId: newProjectId });
        const pName = projects.find(p => p.id === newProjectId)?.name || 'Non assigné';
        showNotification(`Actif lié à : ${pName}`, "success");
    };

    const handleConfigClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsConfigLoading(true);
        setTimeout(() => {
            navigate(`/dapps/${id}#settings`);
            setIsConfigLoading(false);
        }, 600);
    };

    const handleDetailsClick = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDetailsLoading(true);
        setTimeout(() => {
            onViewDetails(dapp);
            setIsDetailsLoading(false);
        }, 400);
    };

    const handleCopyAddress = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!contractAddress) return;
        navigator.clipboard.writeText(contractAddress);
        setCopied(true);
        showNotification("Adresse du contrat copiée !");
        setTimeout(() => setCopied(false), 2000);
    };

    const handleSaveAddress = (e: React.MouseEvent) => {
        e.stopPropagation();
        updateDApp(id, { contractAddress: localAddress });
        setIsEditingAddress(false);
        showNotification("Adresse du contrat mise à jour.", "success");
    };

    const startEditing = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsEditingAddress(true);
    };

    const cancelEditing = (e: React.MouseEvent) => {
        e.stopPropagation();
        setLocalAddress(contractAddress || '');
        setIsEditingAddress(false);
    };

    const toggleExpansion = (e: React.MouseEvent) => {
        e.stopPropagation();
        setIsExpanded(!isExpanded);
    };
    
    return (
        <>
            <div 
                onClick={handleDetailsClick}
                className={`group relative bg-brand-bg rounded-2xl border border-white/5 transition-all duration-300 hover:border-brand-secondary/30 hover:bg-brand-surface-2/40 hover:-translate-y-0.5 cursor-pointer active:scale-[0.99] select-none ${glow}`}
            >
                {/* Status vertical accent */}
                <div className={`absolute left-0 top-5 bottom-5 w-1 rounded-r-full transition-colors ${color.replace('text-', 'bg-')}`}></div>

                <div className="p-4 sm:p-5 sm:p-6 pl-6 sm:pl-8">
                    <div className="flex flex-col md:flex-row md:items-center gap-4 sm:gap-5">
                        <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                                <div className="flex items-center gap-3">
                                    <h3 className="text-lg sm:text-xl font-orbitron font-bold text-white truncate group-hover:text-brand-secondary transition-colors">{name}</h3>
                                    <div className="flex items-center gap-2">
                                        <span className={`inline-flex items-center gap-2 px-3 py-1 text-[9px] sm:text-[10px] font-black uppercase rounded-xl border ${color} ${bgColor} ${borderColor} ${glow} backdrop-blur-md transition-all duration-500 group-hover:scale-105 ${animation}`}>
                                            <Icon className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${status === 'In Test' ? 'animate-spin-slow' : ''}`} />
                                            <span className="tracking-widest">{text}</span>
                                        </span>
                                        {aiAnalysis && (
                                            <span 
                                                title={`Sentinel Score: ${aiAnalysis.score}/100`}
                                                className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border transition-transform hover:scale-110 ${
                                                    aiAnalysis.riskLevel === 'low' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 
                                                    aiAnalysis.riskLevel === 'medium' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400' : 
                                                    'bg-brand-primary/10 border-brand-primary/20 text-brand-primary'
                                                }`}
                                            >
                                                <Bot className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
                                                <span className="text-[8px] sm:text-[9px] font-black font-mono">{aiAnalysis.score}</span>
                                            </span>
                                        )}
                                    </div>
                                </div>
                                
                                {status === 'Error' && (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); setIsErrorModalOpen(true); }}
                                        className="p-1.5 bg-brand-primary/20 hover:bg-brand-primary/40 rounded-full transition-colors animate-pulse-fast border border-brand-primary/30"
                                        title="Diagnostic de l'incident"
                                    >
                                        <AlertTriangle className="w-3.5 h-3.5 text-brand-primary" />
                                    </button>
                                )}
                            </div>
                            
                            <p className="text-brand-text-muted text-xs sm:text-sm line-clamp-1 mb-3 sm:mb-4 opacity-80 leading-relaxed">{description}</p>
                            
                            <div className="space-y-3">
                                <div className="flex flex-wrap gap-2 items-center">
                                    <div className="flex items-center gap-2 px-2.5 py-1 bg-brand-bg/60 rounded-lg border border-white/5 text-[8px] sm:text-[9px] font-black uppercase tracking-tighter text-brand-text-muted">
                                        <Zap className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-brand-secondary" /> 
                                        <span className="text-white">{chain}</span>
                                    </div>
                                    
                                    {/* Activity Sparkline - Enhanced Interaction */}
                                    <div className="hidden lg:flex items-center gap-2 ml-4 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-x-2 group-hover:translate-x-0">
                                        <span className="text-[8px] font-black text-brand-text-muted uppercase tracking-widest opacity-40">Activité Temps Réel</span>
                                        <div className="w-16 h-6">
                                            <ResponsiveContainer width="100%" height="100%">
                                                <LineChart data={sparkData}>
                                                    <Line 
                                                        type="monotone" 
                                                        dataKey="val" 
                                                        stroke={status === 'Error' ? '#ED4747' : '#00F0FF'} 
                                                        strokeWidth={1.5} 
                                                        dot={false} 
                                                        isAnimationActive={true} 
                                                        animationDuration={1000}
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>

                                {/* Contract Address Section */}
                                <div className="flex items-center gap-3 pt-3 border-t border-white/5 overflow-hidden">
                                    <span className="text-[8px] sm:text-[10px] font-black text-brand-text-muted uppercase tracking-[0.2em] opacity-30 flex items-center gap-1.5 shrink-0">
                                        <TerminalIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> <span className="hidden xs:inline">Contract</span>
                                    </span>
                                    
                                    {isEditingAddress ? (
                                        <div className="flex items-center gap-2 bg-brand-bg border border-brand-primary/40 rounded-xl px-2 py-1 shadow-inner animate-fadeIn w-full max-w-md">
                                            <input 
                                                autoFocus
                                                type="text"
                                                value={localAddress}
                                                onChange={e => setLocalAddress(e.target.value)}
                                                onClick={e => e.stopPropagation()}
                                                placeholder="0x..."
                                                className="bg-transparent border-none text-[9px] sm:text-[10px] font-mono text-white focus:ring-0 w-full placeholder:text-white/20"
                                            />
                                            <div className="flex gap-1">
                                                <button onClick={handleSaveAddress} className="p-1 text-green-400 hover:bg-green-500/10 rounded-lg transition-colors" title="Sauvegarder">
                                                    <Save className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                </button>
                                                <button onClick={cancelEditing} className="p-1 text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-colors" title="Annuler">
                                                    <X className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    ) : contractAddress ? (
                                        <div className="flex items-center gap-1.5 sm:gap-2 group/addr-container overflow-hidden max-w-full">
                                            <div className="flex items-center gap-1.5 sm:gap-2 bg-white/5 rounded-xl border border-white/10 p-1 pl-2 sm:pl-3 transition-all group-hover/addr-container:border-brand-primary/30 min-w-0">
                                                <span className="text-[9px] sm:text-[10px] font-mono font-bold text-brand-secondary truncate">
                                                    {contractAddress.slice(0, 8)}...{contractAddress.slice(-6)}
                                                </span>
                                                
                                                {/* Dedicated Copy Button */}
                                                <button 
                                                    onClick={handleCopyAddress}
                                                    className={`flex items-center gap-1 px-1.5 py-0.5 sm:py-1 rounded-lg transition-all shrink-0 ${copied ? 'bg-green-500/20 text-green-400' : 'bg-brand-surface-2 text-brand-text-muted hover:text-white hover:bg-brand-surface'}`}
                                                    title="Copier l'adresse"
                                                >
                                                    {copied ? <Check className="w-2.5 h-2.5 sm:w-3 sm:h-3 animate-fadeIn" /> : <Copy className="w-2.5 h-2.5 sm:w-3 sm:h-3" />}
                                                    <span className="text-[7px] sm:text-[8px] font-black uppercase tracking-tighter">{copied ? 'Copié' : 'Copier'}</span>
                                                </button>
                                            </div>
                                            
                                            <button 
                                                onClick={startEditing}
                                                className="p-1.5 opacity-0 group-hover/addr-container:opacity-100 bg-white/5 hover:bg-white/10 text-brand-text-muted hover:text-white rounded-lg transition-all hidden xs:flex"
                                                title="Modifier l'adresse"
                                            >
                                                <Edit className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                            </button>
                                        </div>
                                    ) : (
                                        <button 
                                            onClick={startEditing}
                                            className="flex items-center gap-2 px-2.5 py-1 sm:px-3 sm:py-1.5 bg-brand-primary/5 border border-dashed border-brand-primary/20 hover:border-brand-primary/50 text-[8px] sm:text-[10px] font-black uppercase tracking-tighter text-brand-primary/60 hover:text-brand-primary rounded-xl transition-all"
                                        >
                                            <LinkIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                                            Associer une adresse
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-row md:flex-col lg:flex-row items-center gap-2 w-full md:auto md:shrink-0 mt-4 md:mt-0">
                            <button 
                                onClick={handleConfigClick}
                                className="flex-1 md:w-full lg:flex-none flex items-center justify-center gap-2 px-4 py-3 text-[10px] font-black uppercase text-brand-text-muted hover:text-white bg-brand-surface-2/60 border border-white/5 hover:border-white/20 rounded-xl transition-all"
                            >
                                {isConfigLoading ? <Loader className="w-4 h-4 animate-spin" /> : <Settings className="w-4 h-4"/>}
                                <span className="inline">Config</span>
                            </button>
                            <button 
                                onClick={handleDetailsClick} 
                                className="flex-[1.5] md:w-full lg:flex-none flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-8 py-3 text-[10px] font-black uppercase text-black bg-white hover:bg-brand-secondary transition-all active:scale-[0.95] rounded-xl shadow-lg hover:shadow-glow-secondary/20"
                            >
                                {isDetailsLoading ? <Loader className="w-4 h-4 animate-spin text-black" /> : <>Terminal <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" /></>}
                            </button>
                        </div>
                    </div>

                    {/* Expandable Details Section */}
                    <div className="mt-4 border-t border-white/5">
                        <button 
                            onClick={toggleExpansion}
                            className="w-full py-2 flex items-center justify-center gap-2 text-[8px] sm:text-[9px] font-black uppercase tracking-widest text-brand-text-muted hover:text-white transition-colors group/expand"
                        >
                            <ChevronDown className={`w-3 h-3 transition-transform duration-300 ${isExpanded ? 'rotate-180 text-brand-primary' : ''}`} />
                            {isExpanded ? 'Masquer Détails' : 'Afficher Détails'}
                        </button>
                        
                        {isExpanded && (
                            <div className="space-y-4 animate-fadeIn py-2">
                                {/* Basic Meta Info */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 pt-2">
                                    <div className="p-3 bg-brand-bg/40 rounded-xl border border-white/5 space-y-1">
                                        <div className="flex items-center gap-2 text-[8px] sm:text-[9px] font-black text-brand-text-muted uppercase tracking-widest opacity-60">
                                            <Calendar className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Déploiement
                                        </div>
                                        <p className="text-[10px] sm:text-xs font-mono text-white">{createdAt || 'Date inconnue'}</p>
                                    </div>
                                    
                                    {/* Link DApp to Project Dropdown */}
                                    <div className="p-3 bg-brand-bg/40 rounded-xl border border-white/5 space-y-1 relative group/project">
                                        <div className="flex items-center gap-2 text-[8px] sm:text-[9px] font-black text-brand-text-muted uppercase tracking-widest opacity-60">
                                            <Briefcase className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Unité Projet
                                        </div>
                                        <div className="relative">
                                            <select 
                                                value={projectId || ''} 
                                                onChange={handleProjectChange}
                                                onClick={(e) => e.stopPropagation()}
                                                className="w-full bg-transparent text-[10px] sm:text-xs font-bold text-white focus:text-brand-primary outline-none cursor-pointer appearance-none pr-6 truncate"
                                            >
                                                <option value="" className="bg-brand-surface text-white">Non assigné</option>
                                                {projects.map(p => (
                                                    <option key={p.id} value={p.id} className="bg-brand-surface text-white">{p.name}</option>
                                                ))}
                                            </select>
                                            <div className="absolute right-0 top-1/2 -translate-y-1/2 pointer-events-none text-brand-text-muted group-hover/project:text-brand-primary transition-colors">
                                                <ChevronDown className="w-3 h-3" />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="p-3 bg-brand-bg/40 rounded-xl border border-white/5 space-y-1">
                                        <div className="flex items-center gap-2 text-[8px] sm:text-[9px] font-black text-brand-text-muted uppercase tracking-widest opacity-60">
                                            <LinkIcon className="w-2.5 h-2.5 sm:w-3 sm:h-3" /> Infrastructure
                                        </div>
                                        <a 
                                            href={`https://etherscan.io/address/${contractAddress}`} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-[10px] sm:text-xs font-bold text-brand-secondary hover:underline flex items-center gap-1.5"
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            Explorateur {chain} <ExternalLink className="w-2 h-2 sm:w-2.5 sm:h-2.5" />
                                        </a>
                                    </div>
                                </div>

                                {/* AI Analysis Section */}
                                {aiAnalysis && (
                                    <div className={`p-4 rounded-2xl border relative overflow-hidden transition-all duration-500 ${
                                        aiAnalysis.riskLevel === 'low' ? 'bg-green-500/5 border-green-500/20' : 
                                        aiAnalysis.riskLevel === 'medium' ? 'bg-yellow-500/5 border-yellow-500/20' : 
                                        'bg-brand-primary/5 border-brand-primary/20'
                                    }`}>
                                        <div className="absolute top-0 right-0 p-4 opacity-5">
                                            <Bot className="w-16 h-16 sm:w-20 sm:h-20" />
                                        </div>
                                        
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <div className={`p-1.5 rounded-lg ${
                                                    aiAnalysis.riskLevel === 'low' ? 'bg-green-500/20 text-green-400' : 
                                                    aiAnalysis.riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-400' : 
                                                    'bg-brand-primary/20 text-brand-primary'
                                                }`}>
                                                    <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                                </div>
                                                <h4 className="text-[9px] sm:text-[10px] font-black uppercase text-white tracking-widest">Intelligence Sentinel</h4>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[7px] sm:text-[8px] font-black text-brand-text-muted uppercase mb-0.5">Confiance IA</p>
                                                <p className={`text-xs sm:text-sm font-mono font-black ${
                                                    aiAnalysis.riskLevel === 'low' ? 'text-green-400' : 
                                                    aiAnalysis.riskLevel === 'medium' ? 'text-yellow-400' : 
                                                    'text-brand-primary'
                                                }`}>{aiAnalysis.score}%</p>
                                            </div>
                                        </div>

                                        <p className="text-[10px] sm:text-xs text-brand-text-muted leading-relaxed italic border-l-2 border-white/10 pl-3 py-1">
                                            "{aiAnalysis.summary}"
                                        </p>

                                        <div className="mt-3 flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <span className="text-[7px] sm:text-[8px] font-black text-brand-text-muted uppercase">Risk Level:</span>
                                                <span className={`text-[8px] sm:text-[9px] font-black uppercase px-1.5 sm:px-2 py-0.5 rounded-md ${
                                                    aiAnalysis.riskLevel === 'low' ? 'bg-green-500/20 text-green-400' : 
                                                    aiAnalysis.riskLevel === 'medium' ? 'bg-yellow-500/20 text-yellow-400' : 
                                                    'bg-brand-primary/20 text-brand-primary'
                                                }`}>
                                                    {aiAnalysis.riskLevel}
                                                </span>
                                            </div>
                                            <p className="text-[8px] sm:text-[9px] font-mono text-brand-text-muted opacity-40 uppercase">Audit: {aiAnalysis.lastAuditDate}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Error Detail Modal */}
            <Modal
                isOpen={isErrorModalOpen}
                onClose={() => setIsErrorModalOpen(false)}
                title="Rapport d'Incident Sentinel"
                icon={<AlertTriangle className="text-brand-primary" />}
                size="md"
            >
                <div className="space-y-5">
                    <div className="bg-brand-primary/10 border border-brand-primary/20 p-4 rounded-xl flex gap-3 items-start shadow-inner">
                         <Bug className="w-5 h-5 text-brand-primary mt-0.5 shrink-0" />
                         <div>
                             <p className="text-[10px] font-black uppercase text-brand-primary tracking-[0.2em] mb-1">Dernière Exception Capturée</p>
                             <p className="text-xs text-white font-mono leading-relaxed bg-black/40 p-2 rounded border border-white/5">
                                 ExecutionReverted: VM Exception while processing transaction: reverted with custom error 'InconsistentStateError(0x42)'
                             </p>
                         </div>
                    </div>
                    
                    <div className="space-y-2">
                        <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">Analyse Systémique</p>
                        <p className="text-xs text-brand-text-muted leading-relaxed">
                            Sentinel a détecté une rupture de continuité dans le flux RPC. Le contrat sur <span className="text-white font-bold">{chain}</span> ne répond plus aux sondages de santé standard. Une intervention manuelle ou un audit de sécurité est recommandé.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3 pt-2">
                        <Link 
                            href={`/dapps/${id}#settings`}
                            className="flex items-center justify-center gap-2 py-3 bg-brand-surface-2 hover:bg-brand-surface text-white rounded-xl text-[10px] font-black uppercase tracking-widest border border-white/5 transition-all"
                            onClick={() => setIsErrorModalOpen(false)}
                        >
                            <Wrench className="w-3 h-3" /> Config Console
                        </Link>
                        <button 
                            onClick={() => { setIsErrorModalOpen(false); navigate('/AuditorPage'); }}
                            className="flex items-center justify-center gap-2 py-3 bg-brand-primary text-black rounded-xl text-[10px] font-black uppercase tracking-widest shadow-glow-primary hover:scale-[1.02] active:scale-95 transition-all"
                        >
                            <Settings className="w-3 h-3" /> Auditor IA Pro
                        </button>
                    </div>

                    <p className="text-[9px] text-center text-brand-text-muted font-mono opacity-50 uppercase tracking-tighter">
                        Timestamp incident: {new Date().toISOString()} • Sentinel-ID: ERR_RPC_FAIL_42
                    </p>
                </div>
            </Modal>
        </>
    );
};

export default DAppCard;