
import React, { useState, useEffect, useMemo } from 'react';
import { Coins, Percent, Lock, AlertTriangle, Clock, User, Code, Play, Bot, Loader, GitFork, Users, CheckSquare, SlidersHorizontal, TrendingUp, Info, Activity } from '../components/icons';
import CodeViewer from '../components/CodeViewer';
import { useAppContext } from '../contexts/AppContext';
import { GoogleGenAI, Type } from "@google/genai";

type RewardModel = 'fixedApy' | 'totalRewards';

const generateStakingContract = (params: {
    stakingTokenAddress: string;
    rewardModel: RewardModel;
    apy: string;
    totalRewards: string;
    campaignDuration: string;
    lockupDuration: string;
    penaltyFee: string;
    feeAddress: string;
    totalStakingCap: string;
    walletStakingCap: string;
    isWhitelistEnabled: boolean;
    whitelist: string[];
}) => {
    const {
        stakingTokenAddress, rewardModel, apy, totalRewards, campaignDuration, lockupDuration,
        penaltyFee, feeAddress, totalStakingCap, walletStakingCap, isWhitelistEnabled, whitelist
    } = params;

    const lockupSeconds = Number(lockupDuration) * 86400;
    const penaltyBps = Number(penaltyFee) * 100;
    const durationSeconds = Number(campaignDuration) * 86400;

    let rewardLogicComment = '';
    if (rewardModel === 'fixedApy') {
        rewardLogicComment = `* - Récompenses basées sur un APY fixe de ${apy}%.`;
    } else {
        rewardLogicComment = `* - Un total de ${totalRewards} tokens sera distribué sur ${campaignDuration} jours.`;
    }
    
    const whitelistModifier = isWhitelistEnabled ? `
    modifier onlyWhitelisted() {
        require(isWhitelisted[msg.sender], "Not whitelisted");
        _;
    }` : '';
    const stakeModifier = isWhitelistEnabled ? "onlyWhitelisted" : "";

    return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/math/ReentrancyGuard.sol";

/**
 * @title StakingContract
 * @dev Contrat de staking généré par BlockDeploy Foundry.
 * Caractéristiques:
 ${rewardLogicComment}
 * - Période de blocage de ${lockupDuration} jours.
 * - Plafond de staking total: ${totalStakingCap || 'Aucun'}
 * - Plafond de staking par portefeuille: ${walletStakingCap || 'Aucun'}
 */
contract StakingContract is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    IERC20 public immutable stakeToken;
    ${rewardModel === 'fixedApy' ? `uint256 public constant APY_BPS = ${Number(apy) * 100};` : ''}
    uint256 public constant LOCKUP_DURATION = ${lockupSeconds} seconds;
    uint256 public constant PENALTY_FEE_BPS = ${penaltyBps};
    address public immutable feeRecipient;
    
    ${isWhitelistEnabled ? `mapping(address => bool) public isWhitelisted;` : ''}

    struct Stake {
        uint256 amount;
        uint256 since;
    }

    mapping(address => Stake) public stakes;
    uint256 public totalStaked;

    constructor(address _stakeToken, address _feeRecipient, address _initialOwner) Ownable(_initialOwner) {
        stakeToken = IERC20(_stakeToken);
        feeRecipient = _feeRecipient;
        ${isWhitelistEnabled ? whitelist.map(addr => `isWhitelisted[${addr}] = true;`).join('\n        ') : ''}
    }

    ${whitelistModifier}

    function stake(uint256 _amount) external nonReentrant ${stakeModifier} {
        require(_amount > 0, "Cannot stake 0");
        ${totalStakingCap ? `require(totalStaked + _amount <= ${totalStakingCap} * 1e18, "Total cap exceeded");` : ''}
        ${walletStakingCap ? `require(stakes[msg.sender].amount + _amount <= ${walletStakingCap} * 1e18, "Wallet cap exceeded");` : ''}
        
        stakes[msg.sender].amount += _amount;
        stakes[msg.sender].since = block.timestamp;
        totalStaked += _amount;
        stakeToken.safeTransferFrom(msg.sender, address(this), _amount);
    }
}`;
};

const InputField: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; icon: React.ElementType; placeholder?: string; type?: string; description?: string; disabled?: boolean; }> = 
({ label, value, onChange, icon: Icon, placeholder, type = "text", description, disabled = false }) => (
    <div>
        <label className="text-sm font-medium text-brand-text-muted mb-2 block flex items-center gap-2">
            <Icon className="w-4 h-4"/> {label}
        </label>
        <input 
            type={type} 
            value={value} 
            onChange={onChange} 
            placeholder={placeholder}
            disabled={disabled}
            className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:opacity-50" 
        />
        {description && <p className="text-xs text-brand-text-muted mt-2">{description}</p>}
    </div>
);


export default function StakingStandardPage() {
    const { showNotification, walletAddress } = useAppContext();
    
    // Config State
    const [stakingTokenAddress, setStakingTokenAddress] = useState('0xTOKEN_CONTRACT_ADDRESS');
    const [rewardModel, setRewardModel] = useState<RewardModel>('totalRewards');
    const [apy, setApy] = useState('15');
    const [totalRewards, setTotalRewards] = useState('1000000');
    const [campaignDuration, setCampaignDuration] = useState('90');
    const [lockupDuration, setLockupDuration] = useState('30');
    const [penaltyFee, setPenaltyFee] = useState('10');
    const [feeAddress, setFeeAddress] = useState('');
    
    // Advanced Controls State
    const [totalStakingCap, setTotalStakingCap] = useState('10000000');
    const [walletStakingCap, setWalletStakingCap] = useState('50000');
    const [isWhitelistEnabled, setIsWhitelistEnabled] = useState(false);
    const [whitelist, setWhitelist] = useState('');

    // Simulation State
    const [daysElapsed, setDaysElapsed] = useState(0);
    const [simulatedTVL, setSimulatedTVL] = useState(5000000);
    const [simulationAmount, setSimulationAmount] = useState('1000');

    // AI State
    const [aiPrompt, setAiPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [aiError, setAiError] = useState('');

    const [generatedCode, setGeneratedCode] = useState('');

    useEffect(() => {
        if (walletAddress && !feeAddress) {
            setFeeAddress(walletAddress);
        }
    }, [walletAddress, feeAddress]);

    useEffect(() => {
        const whitelistArray = whitelist.split('\n').filter(addr => addr.trim() !== '');
        const code = generateStakingContract({
            stakingTokenAddress, rewardModel, apy, totalRewards, campaignDuration, lockupDuration,
            penaltyFee, feeAddress, totalStakingCap, walletStakingCap, isWhitelistEnabled, whitelist: whitelistArray
        });
        setGeneratedCode(code);
    }, [stakingTokenAddress, rewardModel, apy, totalRewards, campaignDuration, lockupDuration, penaltyFee, feeAddress, totalStakingCap, walletStakingCap, isWhitelistEnabled, whitelist]);
    
    // Logic for rewards distributed so far
    const distributedRewards = useMemo(() => {
        const total = parseFloat(totalRewards) || 0;
        const duration = parseFloat(campaignDuration) || 1;
        const ratio = Math.min(1, daysElapsed / duration);
        return total * ratio;
    }, [totalRewards, campaignDuration, daysElapsed]);

    const remainingRewards = useMemo(() => {
        const total = parseFloat(totalRewards) || 0;
        return Math.max(0, total - distributedRewards);
    }, [totalRewards, distributedRewards]);

    const dailyRewards = useMemo(() => {
        const total = parseFloat(totalRewards) || 0;
        const durationDays = parseFloat(campaignDuration) || 1;
        return total / durationDays;
    }, [totalRewards, campaignDuration]);

    const dynamicApy = useMemo(() => {
        if (rewardModel === 'fixedApy') return parseFloat(apy) || 0;
        
        const total = parseFloat(totalRewards) || 0;
        const durationDays = parseFloat(campaignDuration) || 1;
        const tvl = simulatedTVL || 1;
        
        // APY = (Daily Rewards * 365 / TVL) * 100
        const yearlyRewards = (total / durationDays) * 365;
        return (yearlyRewards / tvl) * 100;
    }, [rewardModel, apy, totalRewards, campaignDuration, simulatedTVL]);

    const handleDeploy = () => {
        showNotification('Simulation de déploiement du contrat de staking initiée !', 'success');
    };
    
     const handleAIGenerate = async () => {
        if (!aiPrompt) return showNotification("Veuillez décrire votre objectif.", 'error');
        if (!process.env.API_KEY) return setAiError("Clé API Sentinel non configurée.");
        
        setIsGenerating(true);
        setAiError('');

        try {
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
            const responseSchema = {
                type: Type.OBJECT,
                properties: {
                    rewardModel: { type: Type.STRING, enum: ['fixedApy', 'totalRewards'] },
                    apy: { type: Type.NUMBER },
                    totalRewards: { type: Type.NUMBER },
                    campaignDuration: { type: Type.NUMBER },
                    lockupDuration: { type: Type.NUMBER }
                }
            };

            const response = await ai.models.generateContent({
              model: "gemini-3-flash-preview",
              contents: `Suggère une configuration de staking en français pour : "${aiPrompt}". Format JSON pur.`,
              config: { responseMimeType: "application/json", responseSchema },
            });
            
            const suggestions = JSON.parse(response.text.trim());

            if (suggestions.rewardModel) setRewardModel(suggestions.rewardModel);
            if (suggestions.apy) setApy(suggestions.apy.toString());
            if (suggestions.totalRewards) setTotalRewards(suggestions.totalRewards.toString());
            if (suggestions.campaignDuration) setCampaignDuration(suggestions.campaignDuration.toString());
            if (suggestions.lockupDuration) setLockupDuration(suggestions.lockupDuration.toString());

            showNotification("Stratégie IA injectée !", 'success');

        } catch (error) {
            console.error(error);
            setAiError("Échec de l'assistant stratégique.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <div className="animate-fadeIn pb-20">
            <header className="mb-12">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full mb-4">
                    <TrendingUp className="w-3.5 h-3.5 text-brand-primary" />
                    <span className="text-[10px] font-black uppercase text-brand-primary tracking-widest">Protocol Architect Active</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white tracking-tighter">Yield <span className="text-brand-primary">Engine</span> Forge</h1>
                <p className="text-lg text-brand-text-muted mt-2">Concevez des protocoles de rendement sophistiqués avec simulation d'APY dynamique.</p>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Configuration Panel */}
                <div className="space-y-8">
                    {/* AI Assistant */}
                    <div className="bg-brand-surface p-6 rounded-[2rem] border border-white/5 relative overflow-hidden group shadow-enterprise">
                        <div className="absolute -top-10 -right-10 w-28 h-28 bg-brand-secondary/5 rounded-full blur-2xl group-hover:bg-brand-secondary/10 transition-all duration-700"></div>
                        <h3 className="text-sm font-black text-white uppercase tracking-widest mb-4 flex items-center gap-3"><Bot className="w-5 h-5 text-brand-secondary" />Assistant Stratégique IA</h3>
                         <textarea value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="Décrivez votre vision économique (ex: Inciter la rétention long terme avec faible inflation)..." className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-xs text-white min-h-[80px] focus:border-brand-secondary transition-all outline-none resize-none"/>
                         <button onClick={handleAIGenerate} disabled={isGenerating} className="w-full mt-4 flex items-center justify-center gap-3 px-6 py-3 bg-brand-secondary text-black font-black uppercase text-[10px] tracking-widest rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50">{isGenerating ? <><Loader className="w-4 h-4 animate-spin" /> Analyse...</> : <>Générer Stratégie Économique</>}</button>
                        {aiError && <p className="text-[10px] text-red-400 mt-2 font-mono uppercase font-black">{aiError}</p>}
                    </div>

                    <div className="bg-brand-surface p-8 rounded-[2rem] border border-white/5 shadow-enterprise">
                        <h3 className="text-lg font-orbitron font-bold text-white mb-8">1. Moteur de Récompenses</h3>
                        <div className="flex bg-brand-bg p-1 rounded-xl border border-white/5 mb-8">
                            <button onClick={() => setRewardModel('totalRewards')} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${rewardModel === 'totalRewards' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:text-white'}`}>Pot Commun (Total)</button>
                            <button onClick={() => setRewardModel('fixedApy')} className={`flex-1 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${rewardModel === 'fixedApy' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:text-white'}`}>Rendement Fixe (APY)</button>
                        </div>
                        <div className="space-y-6">
                            <InputField label="Adresse de l'Actif à Staker" value={stakingTokenAddress} onChange={e => setStakingTokenAddress(e.target.value)} icon={Coins} type="text" placeholder="0x..."/>
                             {rewardModel === 'totalRewards' ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
                                    <InputField label="Récompenses Totales" value={totalRewards} onChange={e => setTotalRewards(e.target.value)} icon={GitFork} placeholder="1000000"/>
                                    <InputField label="Durée de Campagne (Jours)" value={campaignDuration} onChange={e => setCampaignDuration(e.target.value)} icon={Clock} placeholder="90"/>
                                </div>
                            ) : (
                                <InputField label="Rendement Annuel Ciblé (%)" value={apy} onChange={e => setApy(e.target.value)} icon={Percent} placeholder="15" />
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <InputField label="Lockup Période (Jours)" value={lockupDuration} onChange={e => setLockupDuration(e.target.value)} icon={Lock} placeholder="30"/>
                                <InputField label="Frais de Retrait Anticipé (%)" value={penaltyFee} onChange={e => setPenaltyFee(e.target.value)} icon={AlertTriangle} placeholder="10"/>
                            </div>
                        </div>
                    </div>

                     <div className="bg-brand-surface p-8 rounded-[2rem] border border-white/5 shadow-enterprise">
                        <h3 className="text-lg font-orbitron font-bold text-white mb-8">2. Paramètres de Pool</h3>
                        <div className="space-y-6">
                            <InputField label="Capacité Staking Totale" value={totalStakingCap} onChange={e => setTotalStakingCap(e.target.value)} icon={Users} description="Plafond cumulé de tous les déposants."/>
                            <InputField label="Limite par Portefeuille" value={walletStakingCap} onChange={e => setWalletStakingCap(e.target.value)} icon={User} description="Montant maximal autorisé par déposant unique."/>
                            <div className="flex justify-between items-center p-4 bg-brand-bg rounded-2xl border border-white/5">
                                <label className="text-[10px] font-black uppercase text-white tracking-widest flex items-center gap-2"><CheckSquare className="w-4 h-4 text-brand-primary" /> Contrôle d'Accès (Whitelist)</label>
                                <div onClick={() => setIsWhitelistEnabled(!isWhitelistEnabled)} className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer ${isWhitelistEnabled ? 'bg-brand-primary' : 'bg-brand-bg border border-white/10'}`}>
                                    <div className={`w-4 h-4 rounded-full bg-white transform transition-transform ${isWhitelistEnabled ? 'translate-x-5' : 'bg-brand-text-muted'}`} />
                                </div>
                            </div>
                            {isWhitelistEnabled && (
                                <textarea value={whitelist} onChange={e => setWhitelist(e.target.value)} rows={4} placeholder="0x... (une adresse par ligne)" className="w-full bg-brand-bg border border-white/10 rounded-2xl p-4 text-xs text-white font-mono animate-fadeIn focus:border-brand-primary outline-none resize-none"/>
                            )}
                        </div>
                    </div>
                    
                    <div className="bg-brand-surface p-8 rounded-[2rem] border border-white/5 shadow-enterprise relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <SlidersHorizontal className="w-32 h-32 text-brand-secondary" />
                        </div>
                        <h3 className="text-lg font-orbitron font-bold text-white mb-8">3. Simulateur de Dilution & Progression</h3>
                        <div className="space-y-8">
                            {rewardModel === 'totalRewards' && (
                                <div>
                                    <label className="text-[10px] font-black uppercase text-brand-text-muted mb-4 block flex items-center gap-2">Progression Campagne : <span className="font-mono font-bold text-brand-primary ml-auto text-sm">{daysElapsed} / {campaignDuration} Jours</span></label>
                                    <input type="range" min="0" max={campaignDuration} step="1" value={daysElapsed} onChange={e => setDaysElapsed(Number(e.target.value))} className="w-full h-1 bg-brand-bg rounded-lg appearance-none cursor-pointer accent-brand-primary" />
                                    
                                    <div className="grid grid-cols-2 gap-4 mt-6">
                                        <div className="bg-brand-bg/50 p-3 rounded-xl border border-white/5">
                                            <p className="text-[9px] text-brand-text-muted uppercase font-black">Distribué</p>
                                            <p className="text-sm font-bold text-white font-mono">{distributedRewards.toLocaleString()} Tokens</p>
                                        </div>
                                        <div className="bg-brand-bg/50 p-3 rounded-xl border border-white/5">
                                            <p className="text-[9px] text-brand-text-muted uppercase font-black">Restant</p>
                                            <p className="text-sm font-bold text-brand-secondary font-mono">{remainingRewards.toLocaleString()} Tokens</p>
                                        </div>
                                    </div>
                                    <div className="w-full bg-brand-bg h-1.5 rounded-full mt-4 overflow-hidden">
                                        <div className="bg-brand-primary h-full transition-all duration-300" style={{ width: `${(daysElapsed / Number(campaignDuration)) * 100}%` }}></div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="text-[10px] font-black uppercase text-brand-text-muted mb-4 block flex items-center gap-2">TVL de Simulation : <span className="font-mono font-bold text-brand-secondary ml-auto text-sm">${simulatedTVL.toLocaleString()}</span></label>
                                <input type="range" min="10000" max="10000000" step="10000" value={simulatedTVL} onChange={e => setSimulatedTVL(Number(e.target.value))} className="w-full h-1 bg-brand-bg rounded-lg appearance-none cursor-pointer accent-brand-secondary" />
                                <div className="flex justify-between text-[8px] font-black text-brand-text-muted mt-2 uppercase tracking-tighter">
                                    <span>Niche (10k)</span>
                                    <span>Mass Adoption (10M)</span>
                                </div>
                            </div>

                            <div className="bg-brand-bg p-6 rounded-[2rem] border border-white/5 space-y-4 shadow-inner">
                                <div className="flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-brand-secondary animate-pulse"></div>
                                        <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">Rendement Projeté (APY)</p>
                                    </div>
                                    <p className="font-mono font-black text-brand-secondary text-2xl">{dynamicApy.toFixed(2)}%</p>
                                </div>
                                {rewardModel === 'totalRewards' && (
                                    <div className="flex justify-between items-center border-t border-white/5 pt-4">
                                        <div className="flex items-center gap-2">
                                            <Activity className="w-3 h-3 text-brand-primary opacity-50" />
                                            <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">Émission Quotidienne</p>
                                        </div>
                                        <p className="font-mono font-bold text-white text-sm">{dailyRewards.toFixed(2)} Tokens/jour</p>
                                    </div>
                                )}
                                 <div className="flex justify-between items-center border-t border-white/5 pt-4">
                                    <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">Indice de Dilution</p>
                                    <p className="text-[10px] font-black uppercase text-white px-2 py-0.5 bg-white/5 rounded border border-white/10">
                                        {simulatedTVL > 5000000 ? 'Élevée' : simulatedTVL > 1000000 ? 'Moyenne' : 'Faible'}
                                    </p>
                                </div>
                            </div>

                            <div className="p-4 bg-brand-secondary/5 border border-brand-secondary/20 rounded-2xl flex items-start gap-3">
                                <Info className="w-5 h-5 text-brand-secondary shrink-0 mt-0.5" />
                                <p className="text-[10px] text-brand-text-muted leading-relaxed">
                                    L'APY dynamique est calculé comme : <span className="text-white font-bold">((Émission Hebdomadaire * 52) / TVL) * 100</span>. 
                                    Dans ce simulateur, nous utilisons le taux d'émission fixe du pot commun divisé par la TVL simulée.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Code Preview */}
                <div className="lg:sticky top-24 h-[85vh]">
                     <div className="bg-brand-surface p-6 rounded-[2rem] border border-white/5 h-full flex flex-col shadow-enterprise">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-3"><Code className="w-5 h-5 text-brand-primary" /> Smart Contract (Live)</h3>
                            <div className="flex gap-1">
                                <div className="w-2 h-2 rounded-full bg-red-500/30"></div>
                                <div className="w-2 h-2 rounded-full bg-yellow-500/30"></div>
                                <div className="w-2 h-2 rounded-full bg-green-500/30"></div>
                            </div>
                        </div>
                        <div className="flex-1 min-h-0">
                            <CodeViewer code={generatedCode} language="solidity" fileName="StakingContract" />
                        </div>
                        <button 
                            onClick={handleDeploy}
                            className="mt-6 w-full flex items-center justify-center gap-3 px-8 py-4 bg-brand-primary text-black font-black uppercase text-xs tracking-widest rounded-2xl shadow-glow-primary transition-all hover:scale-[1.02] active:scale-95">
                          <Play className="w-5 h-5" /> Initialiser Déploiement Pipeline
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
