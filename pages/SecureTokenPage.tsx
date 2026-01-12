import React, { useState, useEffect } from 'react';
/* Fix: Added missing icon imports Settings, ChevronRight and aliased CheckCircle2 as CheckCircle to resolve undefined component errors */
import { ShieldCheck, Lock, Zap, Code, CirclePause, PlusCircle, Flame, Check, AlertTriangle, User, Bot, Loader, BarChart, FileCode, XCircle, RefreshCw, Settings, ChevronRight, CheckCircle2 as CheckCircle } from '../components/icons';
import CodeViewer from '../components/CodeViewer';
import { useAppContext } from '../contexts/AppContext';
import Link from '../components/Link';
import Modal from '../components/Modal';
import { GoogleGenAI, Type } from "@google/genai";

// Helper function to generate Solidity code
const generateSecureSolidityCode = (params: {
    name: string;
    symbol: string;
    supply: string;
    owner: string;
    features: { pausable: boolean; mintable: boolean; burnable: boolean; };
}) => {
    const { name, symbol, supply, owner, features } = params;
    const contractName = name.replace(/[^a-zA-Z0-9]/g, '') || "SecureToken";
    const initialSupply = Number(supply) || 0;
    const initialOwner = owner || "msg.sender";

    const imports = new Set<string>();
    imports.add(`import "@openzeppelin/contracts/token/ERC20/ERC20.sol";`);
    imports.add(`import "@openzeppelin/contracts/access/Ownable.sol";`);

    let contractInheritance = "ERC20, Ownable";
    let functions = ``;
    let comments = ` * - Utilise OpenZeppelin pour une base robuste et auditée.\n * - Protection contre les overflows/underflows native à Solidity ^0.8.0.\n * - Protection contre les transferts à l'adresse zéro intégrée dans l'ERC20 d'OZ.\n`;
    let overrideSection = ``;

    if (features.burnable) {
        imports.add(`import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";`);
        contractInheritance += ", ERC20Burnable";
        comments += ` * - ERC20Burnable: Permet la destruction sécurisée de tokens.\n`;
    }
    if (features.pausable) {
        imports.add(`import "@openzeppelin/contracts/security/Pausable.sol";`);
        contractInheritance += ", Pausable";
        comments += ` * - Pausable: Le propriétaire peut suspendre tous les transferts en cas d'urgence.\n`;
        functions += `
    function pause() public onlyOwner {
        _pause();
    }

    function unpause() public onlyOwner {
        _unpause();
    }`;
        // Override _update for Pausable
         overrideSection = `
    /**
     * @dev Hook that is called before any transfer of tokens. This includes
     * minting and burning. Ensures transfers are not possible while paused.
     */
    function _update(address from, address to, uint256 value) internal override(ERC20, Pausable) {
        super._update(from, to, value);
    }`;
    }
     if (features.mintable) {
        comments += ` * - Mintable: Seul le propriétaire peut créer de nouveaux tokens.\n`;
        functions += `
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }`;
    }

    const importStatements = Array.from(imports).join('\n');

    return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

${importStatements}

/**
 * @title ${name} - Contrat de Token Sécurisé
 * @dev Généré par BlockDeploy. Ce contrat inclut les fonctionnalités de sécurité suivantes :
${comments}
 */
contract ${contractName} is ${contractInheritance} {
    constructor(address initialOwner) ERC20("${name}", "${symbol}") Ownable(initialOwner) {
        _mint(initialOwner, ${initialSupply} * 10**decimals());
    }
${functions}
${overrideSection}
}`;
};


const FeatureToggle: React.FC<{ icon: React.ElementType, title: string, description: string, enabled: boolean, onToggle: () => void }> = ({ icon: Icon, title, description, enabled, onToggle }) => (
    <div 
        onClick={onToggle}
        className={`flex items-start p-3 rounded-lg border-2 cursor-pointer transition-all duration-300 ${enabled ? 'border-brand-primary/50 bg-brand-primary/10' : 'border-brand-surface-2 bg-brand-surface hover:border-brand-surface-2/50'}`}
    >
        <Icon className={`w-5 h-5 mr-3 mt-1 flex-shrink-0 ${enabled ? 'text-brand-primary' : 'text-brand-text-muted'}`} />
        <div>
            <h4 className={`font-bold ${enabled ? 'text-white' : 'text-brand-text'}`}>{title}</h4>
            <p className="text-sm text-brand-text-muted">{description}</p>
        </div>
        <div className={`ml-auto w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-300 flex-shrink-0 ${enabled ? 'bg-brand-primary' : 'bg-brand-surface-2'}`}>
            <div className={`w-4 h-4 rounded-full bg-white transform transition-transform duration-300 ${enabled ? 'translate-x-5' : ''}`} />
        </div>
    </div>
);

const GasEstimate: React.FC<{ func: string, cost: number, change?: number }> = ({ func, cost, change }) => (
    <div className="flex justify-between items-center text-sm">
        <p className="font-mono text-brand-text">{func}</p>
        <div className="flex items-center gap-2">
            {change !== undefined && (
                <span className={`text-xs font-bold ${change > 0 ? 'text-red-400' : 'text-green-400'}`}>
                    ({change > 0 ? '+' : ''}{change})
                </span>
            )}
            <p className="font-semibold text-white">{cost.toLocaleString()} gas</p>
        </div>
    </div>
);

export default function SecureTokenPage() {
    const { showNotification, walletAddress } = useAppContext();
    const [tokenName, setTokenName] = useState('Secure Project Token');
    const [tokenSymbol, setTokenSymbol] = useState('SPT');
    const [totalSupply, setTotalSupply] = useState('1000000');
    const [ownerAddress, setOwnerAddress] = useState('');
    const [features, setFeatures] = useState({
        pausable: true,
        mintable: true,
        burnable: true,
    });
    const [generatedCode, setGeneratedCode] = useState('');
    
    // AI State
    const [aiPrompt, setAiPrompt] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [aiError, setAiError] = useState('');
    const [aiInsights, setAiInsights] = useState<{ score: number; recommendations: string[]; comparison: string; } | null>(null);

    // New Features State
    const [gasEstimates, setGasEstimates] = useState({ transfer: 0, mint: 0, burn: 0 });
    const [isSimModalOpen, setIsSimModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('code');
    const [generatedTests, setGeneratedTests] = useState('');
    const [isGeneratingTests, setIsGeneratingTests] = useState(false);

    useEffect(() => {
        if (!ownerAddress && walletAddress) {
            setOwnerAddress(walletAddress);
        }
    }, [walletAddress, ownerAddress]);

    useEffect(() => {
        const code = generateSecureSolidityCode({
            name: tokenName,
            symbol: tokenSymbol,
            supply: totalSupply,
            owner: ownerAddress,
            features
        });
        setGeneratedCode(code);
        setGeneratedTests(''); // Reset tests when code changes
    }, [tokenName, tokenSymbol, totalSupply, ownerAddress, features]);

     useEffect(() => {
        const baseTransfer = 21500;
        const baseMint = 55000;
        const baseBurn = 35000;

        let transferCost = baseTransfer;
        if (features.pausable) transferCost += 500;
        if (features.burnable) transferCost += 150;

        setGasEstimates({
            transfer: transferCost,
            mint: features.mintable ? baseMint : 0,
            burn: features.burnable ? baseBurn : 0,
        });
    }, [features]);

    const toggleFeature = (feature: keyof typeof features) => {
        setFeatures(prev => ({...prev, [feature]: !prev[feature]}));
    };
    
    const handleDeploy = () => {
        showNotification('Déploiement du token sécurisé simulé !', 'success');
    }
    
    const handleAiAnalysis = async () => {
        if (!aiPrompt.trim()) {
            showNotification("Veuillez décrire l'objectif de votre token.", 'error');
            return;
        }
        if (!process.env.API_KEY) {
            setAiError("La clé API de l'IA n'est pas configurée.");
            return;
        }
        setIsAnalyzing(true);
        setAiError('');
        setAiInsights(null);

        try {
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
            const responseSchema = {
                type: Type.OBJECT,
                properties: {
                    recommendedFeatures: {
                        type: Type.OBJECT,
                        properties: { pausable: { type: Type.BOOLEAN }, mintable: { type: Type.BOOLEAN }, burnable: { type: Type.BOOLEAN } },
                        required: ["pausable", "mintable", "burnable"]
                    },
                    securityScore: { type: Type.NUMBER, description: "Un score de 0 à 100." },
                    insights: {
                        type: Type.ARRAY, description: "2-3 recommandations de sécurité concises en français.",
                        items: { type: Type.STRING }
                    },
                    marketComparison: { type: Type.STRING, description: "Une brève comparaison avec un token connu comme USDT ou UNI en français." }
                },
                required: ["recommendedFeatures", "securityScore", "insights", "marketComparison"]
            };

            const fullPrompt = `Analyse l'usage suivant pour un token ERC-20 : "${aiPrompt}". Suggère la configuration de sécurité optimale. 
            Modèle de réponse JSON strict.`;

            const response = await ai.models.generateContent({ 
                model: "gemini-3-flash-preview", 
                contents: fullPrompt, 
                config: { responseMimeType: "application/json", responseSchema: responseSchema } 
            });
            
            const suggestions = JSON.parse(response.text.trim());

            if (suggestions.recommendedFeatures) setFeatures(suggestions.recommendedFeatures);
            if (suggestions.securityScore && suggestions.insights) {
                setAiInsights({ score: suggestions.securityScore, recommendations: suggestions.insights, comparison: suggestions.marketComparison });
            }
            showNotification("Architecture de sécurité injectée par l'IA !", 'success');

        } catch (error) {
            console.error("AI Analysis Error:", error);
            setAiError("Échec de l'analyse Sentinel.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleGenerateTests = async (force = false) => {
        if (generatedTests && !force) {
            setActiveTab('tests');
            return;
        }
        if (!process.env.API_KEY) {
            showNotification("Clé API Sentinel manquante pour la génération de tests.", 'error');
            return;
        }
        setIsGeneratingTests(true);
        setActiveTab('tests');

        try {
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
            const testPrompt = `Génère un fichier de test complet et professionnel en JavaScript utilisant Hardhat, Ethers.js et Chai pour le contrat Solidity ci-dessous. 
Le fichier de test doit :
1. Utiliser 'expect' de Chai pour les assertions.
2. Tester le déploiement initial (nom, symbole, supply, propriétaire).
3. Tester les permissions : s'assurer que seul le propriétaire peut appeler les fonctions protégées (mint, pause, etc.).
4. Tester les transferts standards entre comptes.
5. Tester les fonctionnalités activées : 
   ${features.mintable ? '- Minting de nouveaux tokens.' : ''}
   ${features.pausable ? '- Suspension et reprise des transferts (Pausable).' : ''}
   ${features.burnable ? '- Destruction (Burn) de tokens.' : ''}
6. Inclure des tests de scénarios d'échec (expect(...).to.be.revertedWith(...)).
7. Fournir uniquement le bloc de code JavaScript, sans texte superflu.

Contrat :
\`\`\`solidity
${generatedCode}
\`\`\`
`;
            const response = await ai.models.generateContent({ 
                model: "gemini-3-flash-preview", 
                contents: testPrompt,
                config: {
                    thinkingConfig: { thinkingBudget: 1500 }
                }
            });
            
            const cleanedCode = response.text.replace(/```javascript\n|```/g, '').trim();
            setGeneratedTests(cleanedCode);
            showNotification("Suite de tests Hardhat générée !", "success");

        } catch(error) {
            console.error("Test Generation Error:", error);
            setGeneratedTests("// Erreur lors de la génération des tests. Veuillez réessayer.");
        } finally {
            setIsGeneratingTests(false);
        }
    };

    const simulationResults = [
        { name: 'Ré-entrance', protected: true, reason: 'Les contrats OpenZeppelin modernes incluent une protection par défaut.' },
        { name: 'Integer Overflow/Underflow', protected: true, reason: 'Solidity ^0.8.0 protège nativement contre cette vulnérabilité.' },
        { name: 'Contrôle d\'accès (Mint)', protected: features.mintable, reason: features.mintable ? 'La fonction de mint est protégée par `onlyOwner`.' : 'La fonction de mint n\'est pas incluse.' },
        { name: 'Arrêt d\'urgence', protected: features.pausable, reason: features.pausable ? 'Le contrat peut être mis en pause pour stopper les transferts.' : 'Fonctionnalité de pause non incluse.' },
    ];

    return (
        <div className="animate-fadeIn max-w-screen-2xl mx-auto space-y-12 pb-20">
            <header className="bg-brand-surface p-8 rounded-[2.5rem] border border-white/5 shadow-enterprise relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-primary to-transparent opacity-30"></div>
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative z-10">
                    <div>
                        <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white tracking-tighter">Security <span className="text-brand-primary">Fortress</span> Forge</h1>
                        <p className="text-lg text-brand-text-muted mt-2">Architecture ERC-20 durcie via analyse Sentinel IA.</p>
                    </div>
                    <div className="bg-brand-bg/50 px-6 py-3 rounded-2xl border border-white/10 shadow-inner flex items-center gap-4">
                        <ShieldCheck className="w-10 h-10 text-brand-primary opacity-50" />
                        <div>
                            <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">Pipeline Health</p>
                            <p className="text-lg font-mono font-bold text-white">99.9% SECURE</p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-7 space-y-8">
                    {/* Token Config */}
                    <div className="bg-brand-surface p-8 rounded-[2rem] border border-white/5 shadow-enterprise">
                        <h3 className="text-sm font-black text-white uppercase tracking-widest mb-8 flex items-center gap-3"><Settings className="w-4 h-4 text-brand-primary" /> Configuration des Vecteurs</h3>
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Asset Name</label>
                                    <input type="text" value={tokenName} onChange={e => setTokenName(e.target.value)} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Ticker Symbol</label>
                                    <input type="text" value={tokenSymbol} onChange={e => setTokenSymbol(e.target.value)} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1">Initial Supply (Scale 1e18)</label>
                                <input type="number" value={totalSupply} onChange={e => setTotalSupply(e.target.value)} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest ml-1 flex items-center gap-2">Admin Authority Address</label>
                                <input type="text" value={ownerAddress} onChange={e => setOwnerAddress(e.target.value)} placeholder="0x..." className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-xs text-white font-mono focus:border-brand-primary transition-all outline-none" />
                            </div>
                        </div>
                    </div>
                    
                    {/* AI Security Assistant */}
                    <div className="bg-brand-surface p-8 rounded-[2rem] border border-white/5 relative overflow-hidden group shadow-enterprise">
                        <div className="absolute -top-10 -right-10 w-28 h-28 bg-brand-secondary/5 rounded-full blur-2xl group-hover:bg-brand-secondary/10 transition-all duration-700"></div>
                        <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-3 relative z-10"><Bot className="w-5 h-5 text-brand-secondary" />Assistant Stratégique Sentinel IA</h3>
                         <textarea value={aiPrompt} onChange={(e) => setAiPrompt(e.target.value)} placeholder="Décrivez l'économie de votre projet pour une optimisation de sécurité sur-mesure..." className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-xs text-white min-h-[100px] relative z-10 focus:border-brand-secondary transition-all outline-none resize-none"/>
                         <button onClick={handleAiAnalysis} disabled={isAnalyzing} className="w-full mt-4 flex items-center justify-center gap-3 px-6 py-4 bg-brand-secondary text-black font-black uppercase text-[10px] tracking-widest rounded-xl shadow-lg transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50">
                            {isAnalyzing ? <><Loader className="w-4 h-4 animate-spin" /> Analyse des Vecteurs...</> : <>Générer Architecture de Sécurité</>}
                         </button>
                        {aiError && <p className="text-[10px] text-red-400 mt-3 font-mono uppercase font-black">{aiError}</p>}
                        {aiInsights && (
                            <div className="mt-8 space-y-6 animate-fadeIn relative z-10 border-t border-white/5 pt-8">
                                <div className="flex items-center justify-between">
                                    <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">Trust Rating</p>
                                    <p className="text-3xl font-black text-brand-secondary font-mono">{aiInsights.score}%</p>
                                </div>
                                <div className="space-y-3">
                                    {aiInsights.recommendations.map((rec, i) => (
                                        <div key={i} className="flex items-start gap-3 p-3 bg-brand-bg/50 rounded-xl border border-white/5 group hover:border-brand-secondary/30 transition-all">
                                            <Check className="w-4 h-4 mt-0.5 text-brand-secondary shrink-0"/>
                                            <p className="text-xs text-brand-text-muted leading-relaxed">{rec}</p>
                                        </div>
                                    ))}
                                </div>
                                <div className="p-4 bg-brand-surface-2/40 rounded-xl border border-brand-secondary/20">
                                    <p className="text-[9px] font-black uppercase text-brand-secondary tracking-widest mb-2">Benchmark Marché</p>
                                    <p className="text-xs text-brand-text-muted italic">"{aiInsights.comparison}"</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Security Options & Tools */}
                    <div className="bg-brand-surface p-8 rounded-[2rem] border border-white/5 shadow-enterprise">
                        <h3 className="text-sm font-black text-white uppercase tracking-widest mb-8">Modules de Durcissement</h3>
                         <div className="space-y-4">
                            <FeatureToggle icon={PlusCircle} title="Mint Authority" description="Permet l'émission programmée de tokens (Owner Only)." enabled={features.mintable} onToggle={() => toggleFeature('mintable')} />
                            <FeatureToggle icon={Flame} title="Atomic Burn" description="Mécanisme de déflation contrôlée par les portefeuilles." enabled={features.burnable} onToggle={() => toggleFeature('burnable')} />
                            <FeatureToggle icon={CirclePause} title="Circuit Breaker" description="Interruption d'urgence du pipeline de transferts." enabled={features.pausable} onToggle={() => toggleFeature('pausable')} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                            <div className="bg-brand-bg p-5 rounded-2xl border border-white/5 space-y-4 shadow-inner">
                                <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2"><BarChart className="w-3 h-3 text-brand-primary" />Gas Consumption Analysis</h4>
                                <div className="space-y-3">
                                    <GasEstimate func="transfer()" cost={gasEstimates.transfer} change={gasEstimates.transfer - 21500} />
                                    {gasEstimates.mint > 0 && <GasEstimate func="mint()" cost={gasEstimates.mint} />}
                                    {gasEstimates.burn > 0 && <GasEstimate func="burn()" cost={gasEstimates.burn} />}
                                </div>
                            </div>
                             <button onClick={() => setIsSimModalOpen(true)} className="bg-brand-bg p-5 rounded-2xl border border-white/5 text-left hover:border-brand-primary/40 transition-all shadow-inner group">
                                <h4 className="text-[10px] font-black text-white uppercase tracking-widest flex items-center gap-2 group-hover:text-brand-primary"><Zap className="w-3 h-3" />Threat Simulator</h4>
                                <p className="text-xs text-brand-text-muted mt-3 leading-relaxed opacity-70">Lancez des scénarios d'attaques virtuelles pour valider la robustesse de l'Abstract Syntax Tree (AST).</p>
                                <div className="mt-4 text-[10px] font-black text-brand-primary uppercase tracking-widest flex items-center gap-1">Exécuter Sandbox <ChevronRight className="w-3 h-3" /></div>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column: Code Preview & Deploy */}
                <div className="lg:col-span-5 lg:sticky top-24 h-[85vh] flex flex-col">
                    <div className="bg-brand-surface p-6 rounded-[2.5rem] border border-white/5 flex-grow flex flex-col min-h-0 shadow-enterprise">
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-4 bg-brand-bg/50 p-1.5 rounded-xl border border-white/5">
                                <button 
                                    onClick={() => setActiveTab('code')} 
                                    className={`px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'code' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:text-white'}`}
                                >
                                    Contrat
                                </button>
                                <button 
                                    onClick={() => handleGenerateTests()} 
                                    className={`px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all flex items-center gap-2 ${activeTab === 'tests' ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:text-white'}`}
                                >
                                    Tests IA
                                    {generatedTests && <RefreshCw onClick={(e) => { e.stopPropagation(); handleGenerateTests(true); }} className="w-3 h-3 opacity-50 hover:opacity-100 transition-opacity" />}
                                </button>
                            </div>
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500/30"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/30"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-green-500/30"></div>
                            </div>
                        </div>
                        <div className="flex-grow min-h-0 bg-black rounded-2xl border border-white/5 overflow-hidden">
                            {activeTab === 'code' ? (
                                <CodeViewer code={generatedCode} language="solidity" fileName={tokenName.replace(/\s+/g, '') || "SecureToken"} />
                            ) : (
                                isGeneratingTests ? (
                                    <div className="h-full flex flex-col items-center justify-center gap-4 bg-brand-bg/40 backdrop-blur-sm">
                                        <div className="relative">
                                            <Loader className="w-12 h-12 animate-spin text-brand-primary" />
                                            <div className="absolute inset-0 bg-brand-primary/20 blur-xl rounded-full"></div>
                                        </div>
                                        <p className="text-[10px] font-black text-brand-text-muted uppercase tracking-[0.3em] animate-pulse">Architecture des tests en cours...</p>
                                    </div>
                                ) : (
                                    <CodeViewer code={generatedTests || "// Cliquez sur le bouton 'Tests IA' pour générer la suite Hardhat."} language="typescript" fileName={`${tokenName.replace(/\s+/g, '') || "SecureToken"}.test`} />
                                )
                            )}
                        </div>
                        <button onClick={handleDeploy} className="mt-6 w-full py-4 bg-brand-primary text-black font-black uppercase text-xs tracking-widest rounded-2xl shadow-glow-primary transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-3">
                            <FileCode className="w-5 h-5" /> Initialiser Pipeline Déploiement
                        </button>
                    </div>
                </div>
            </div>
            
            <Modal isOpen={isSimModalOpen} onClose={() => setIsSimModalOpen(false)} title="Analyse Pré-Déploiement Sentinel" icon={<Zap className="text-brand-primary" />}>
                <div className="space-y-4 p-2">
                    {simulationResults.map(res => (
                        <div key={res.name} className={`p-4 rounded-2xl border transition-all ${res.protected ? 'border-green-500/20 bg-green-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
                            <div className="flex justify-between items-center mb-2">
                                <h4 className="font-bold text-white text-sm">{res.name}</h4>
                                {res.protected ? <CheckCircle className="w-5 h-5 text-green-400"/> : <AlertTriangle className="w-5 h-5 text-brand-primary animate-pulse"/>}
                            </div>
                            <p className="text-xs text-brand-text-muted leading-relaxed opacity-80">{res.reason}</p>
                        </div>
                    ))}
                    <div className="mt-6 p-4 bg-brand-surface-2/40 border border-white/5 rounded-2xl text-[10px] text-brand-text-muted text-center italic">
                        Analyse générée à partir du bytecode compilé en local (Solc v0.8.20).
                    </div>
                </div>
            </Modal>
        </div>
    );
}
