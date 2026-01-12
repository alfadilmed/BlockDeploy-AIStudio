
import React, { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, ResponsiveContainer, YAxis, Tooltip, AreaChart, Area
} from 'recharts';
import { Code, Play, Coins, Percent, Clock, User, Info, BarChart, GitFork, Hammer, CheckCircle2, Terminal } from '../components/icons';
import CodeViewer from '../components/CodeViewer';
import { useAppContext } from '../contexts/AppContext';

// Reusable component for input fields with tooltips
const InputField: React.FC<{ label: string; value: string | number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; icon: React.ElementType; tooltip: string; type?: string; unit?: string }> = ({ label, value, onChange, icon: Icon, tooltip, type = "text", unit }) => (
    <div className="relative">
        <label className="text-sm font-medium text-brand-text-muted mb-2 block flex items-center gap-2">
            <Icon className="w-4 h-4"/> {label}
            <div className="group relative">
                <Info className="w-4 h-4 cursor-help" />
                <div className="absolute bottom-full z-10 mb-2 w-64 bg-brand-surface p-2 text-xs rounded-lg border border-brand-surface-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                    {tooltip}
                </div>
            </div>
        </label>
        <div className="relative">
            <input 
                type={type} 
                value={value} 
                onChange={onChange}
                className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg pl-4 pr-12 py-2 text-white font-mono focus:outline-none focus:ring-2 focus:ring-brand-primary" 
            />
            {unit && <span className="absolute right-4 top-1/2 -translate-y-1/2 text-brand-text-muted font-mono">{unit}</span>}
        </div>
    </div>
);

// Slider Component
const Slider: React.FC<{ label: string; value: number; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; min: number; max: number; step: number; unit: string; }> = ({ label, value, onChange, min, max, step, unit }) => (
    <div>
        <label className="text-sm font-medium text-brand-text-muted mb-2 block">{label}: <span className="font-bold text-brand-primary">{value.toLocaleString()} {unit}</span></label>
        <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={onChange}
            className="w-full h-2 bg-brand-surface-2 rounded-lg appearance-none cursor-pointer"
        />
    </div>
);

// Solidity Code Generator
const generateMiningContract = (params: {
    lpToken: string; rewardToken: string; rewardsPerBlock: number; startBlock: number; endBlock: number; maxAllocation: number; fee: number; bonusToken?: string;
}) => `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;
// Contrat généré par BlockDeploy - MasterChef Style

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract MiningPool is Ownable {
    // ... Implementation ...
    // Reward per block: ${params.rewardsPerBlock}
    // Duration: ${params.endBlock - params.startBlock} blocks
    // Pool Fee: ${params.fee}%
    // Bonus Token: ${params.bonusToken || 'None'}
}`;


// Main Component
export default function MiningPoolPage() {
    const { walletAddress, connectWallet } = useAppContext();
    
    // State
    const [currentBlock, setCurrentBlock] = useState(19500000);
    const [config, setConfig] = useState({
        lpToken: '0x42_TOKEN_ADDRESS',
        rewardToken: '0xREWARD_TOKEN_ADDRESS',
        rewardsPerBlock: 10,
        startBlockOffset: 100,
        durationBlocks: 100000,
        maxAllocation: 1000,
        fee: 1,
        bonusToken: '0xCPLAY_TOKEN_ADDRESS'
    });
    const [simulation, setSimulation] = useState({
        tvl: 250000,
        userStake: 5000
    });
    const [simulationLogs, setSimulationLogs] = useState<string[]>([]);
    const [isSimulating, setIsSimulating] = useState(false);
    
    // Effects
    useEffect(() => {
        const interval = setInterval(() => setCurrentBlock(prev => prev + 1), 3000);
        return () => clearInterval(interval);
    }, []);

    // Derived Values
    const derived = useMemo(() => {
        const BLOCKS_PER_YEAR = 2628000;
        const apr = (config.rewardsPerBlock * BLOCKS_PER_YEAR * 100) / (simulation.tvl || 1);
        const startBlock = currentBlock + config.startBlockOffset;
        const endBlock = startBlock + config.durationBlocks;
        const totalRewards = config.rewardsPerBlock * config.durationBlocks;
        const userShare = (simulation.userStake / simulation.tvl) || 0;
        const userRewards = totalRewards * userShare;
        const roi = userRewards > 0 ? (userRewards / simulation.userStake) * 100 : 0;
        return { apr, startBlock, endBlock, totalRewards, roi };
    }, [config, simulation, currentBlock]);
    
    const generatedCode = useMemo(() => generateMiningContract({ ...config, ...derived }), [config, derived]);
    
    // Handlers
    const handleConfigChange = (field: keyof typeof config) => (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.type === 'number' ? parseFloat(e.target.value) || 0 : e.target.value;
        setConfig(prev => ({ ...prev, [field]: val }));
    };
    const handleSimChange = (field: keyof typeof simulation) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setSimulation(prev => ({ ...prev, [field]: Number(e.target.value) }));
    };

    const runSimulation = () => {
        setIsSimulating(true);
        setSimulationLogs([]);
        const logs = [
            "[Tx] Envoi du contrat...",
            "[Tx] Déploiement confirmé ✅"
        ];
        let i = 0;
        const interval = setInterval(() => {
            if (i < logs.length) {
                setSimulationLogs(prev => [...prev, logs[i]]);
                i++;
            } else {
                clearInterval(interval);
                const txHash = `[TxHash] 0x9f1a7c${Math.random().toString(16).slice(2, 12)}...e98b`;
                setSimulationLogs(prev => [...prev, txHash]);
                setIsSimulating(false);
            }
        }, 1200);
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Créateur de <span className="text-brand-primary">Pool de Minage</span></h1>
                    <p className="text-lg text-brand-text-muted mt-2">Configurez, testez et déployez votre pool pour incentiver la liquidité.</p>
                </div>
                <button onClick={connectWallet} className="px-4 py-2 bg-brand-surface-2 text-white font-semibold rounded-lg">
                    {walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : 'Connecter Wallet'}
                </button>
            </header>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                
                <div className="lg:col-span-3 space-y-6">
                    <section className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-xl font-bold text-white mb-4">Configuration du Pool</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <InputField label="Token LP" value={config.lpToken} onChange={handleConfigChange('lpToken')} icon={GitFork} tooltip="L'adresse du token que les utilisateurs déposeront (ex: token de liquidité Uniswap V2)." />
                            <InputField label="Token Récompense" value={config.rewardToken} onChange={handleConfigChange('rewardToken')} icon={Coins} tooltip="L'adresse du token que les utilisateurs recevront en récompense." />
                            <InputField label="Récompenses par bloc" value={config.rewardsPerBlock} onChange={handleConfigChange('rewardsPerBlock')} icon={Percent} tooltip="Nombre de tokens de récompense distribués à chaque nouveau bloc." type="number" unit="$BDPY" />
                            <InputField label="Frais du pool" value={config.fee} onChange={handleConfigChange('fee')} icon={Percent} tooltip="Pourcentage prélevé sur les récompenses, à destination du propriétaire du contrat." type="number" unit="%" />
                            <InputField label="Allocation Max/Wallet" value={config.maxAllocation} onChange={handleConfigChange('maxAllocation')} icon={User} tooltip="Le montant maximum de tokens LP qu'un portefeuille peut déposer." type="number" />
                            <InputField label="Token Bonus (Optionnel)" value={config.bonusToken} onChange={handleConfigChange('bonusToken')} icon={Coins} tooltip="Une récompense secondaire occasionnelle pour booster l'attractivité du pool." />
                        </div>
                    </section>
                    
                    <section className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-xl font-bold text-white mb-4">Simulateur Avancé</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <Slider label="TVL (Total Value Locked)" value={simulation.tvl} onChange={handleSimChange('tvl')} min={50000} max={500000} step={10000} unit="tokens" />
                                <Slider label="Durée (blocs)" value={config.durationBlocks} onChange={handleConfigChange('durationBlocks')} min={10000} max={100000} step={1000} unit="blocs" />
                            </div>
                            <div className="bg-brand-bg p-4 rounded-lg border border-brand-surface-2 space-y-3">
                                <div className="flex justify-between items-center"><p className="text-brand-text-muted">APR Prévisionnel</p><p className="font-bold text-brand-secondary text-lg">{derived.apr.toFixed(2)}%</p></div>
                                <div className="flex justify-between items-center"><p className="text-brand-text-muted">Récompenses Totales</p><p className="font-bold text-white">{derived.totalRewards.toLocaleString()}</p></div>
                                <div className="flex justify-between items-center"><p className="text-brand-text-muted">ROI pour 1000 tokens</p><p className="font-bold text-brand-primary">{(((derived.totalRewards * (1000 / simulation.tvl)) / 1000)*100).toFixed(2)}%</p></div>
                                <div className="h-16 -mx-2 -mb-2">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={[{v:0}, {v: derived.apr/3}, {v: derived.apr}]}>
                                            <Tooltip contentStyle={{display: 'none'}}/>
                                            <Area type="monotone" dataKey="v" stroke="#ED4747" fill="#ED474730" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>
                    </section>
                </div>
                
                <div className="lg:col-span-2 space-y-6">
                    <section className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-white">Aperçu Visuel</h3>
                            <Hammer className="w-8 h-8 text-brand-primary animate-mining [transform-origin:bottom_right]"/>
                        </div>
                        <p className="text-center font-mono text-brand-text-muted text-sm animate-pulse">Minage actif simulé – Bloc actuel: #{currentBlock.toLocaleString()}</p>
                    </section>
                    
                    <section className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-xl font-bold text-white mb-4">Simulation Testnet</h3>
                        <button onClick={runSimulation} disabled={isSimulating} className="w-full flex items-center justify-center gap-2 py-2.5 bg-brand-secondary text-white font-bold rounded-lg hover:bg-opacity-80 disabled:opacity-50 disabled:cursor-wait">
                            <Play className="w-4 h-4" /> {isSimulating ? 'Simulation en cours...' : 'Simuler le déploiement'}
                        </button>
                         {simulationLogs.length > 0 && <div className="mt-4 bg-black p-3 rounded-lg font-mono text-xs text-brand-secondary h-32 overflow-y-auto whitespace-pre-wrap">
                            {simulationLogs.map((log, i) => <p key={i} className="flex items-center gap-2"><Terminal className="w-3 h-3"/><span>{log}</span></p>)}
                         </div>}
                    </section>
                </div>
                
            </div>
        </div>
    );
}
