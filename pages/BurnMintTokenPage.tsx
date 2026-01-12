import React, { useState, useEffect } from 'react';
import { Coins, Shield, Flame, CirclePause, PlusCircle, Code, Zap, Settings, User, Download, Play, Save } from '../components/icons';
import CodeViewer from '../components/CodeViewer';
import { useAppContext } from '../contexts/AppContext';
import ProgressBar from '../components/ProgressBar';

const generateAdvancedSolidityCode = (params: {
    name: string;
    symbol: string;
    supply: string;
    owner: string;
    features: { burnable: boolean; pausable: boolean; mintable: boolean };
}) => {
    const { name, symbol, supply, owner, features } = params;
    const contractName = name.replace(/[^a-zA-Z0-9]/g, '') || "AdvancedToken";
    const initialSupply = Number(supply) || 0;
    const initialOwner = owner || "msg.sender";

    const imports = new Set<string>();
    imports.add(`import "@openzeppelin/contracts/token/ERC20/ERC20.sol";`);
    imports.add(`import "@openzeppelin/contracts/access/AccessControl.sol";`);

    let contractInheritance = "ERC20, AccessControl";
    let roleDefinitions = ``;
    let constructorGrants = ``;
    let functions = ``;
    let eventsComments = ``;
    let overrideSection = ``;

    if (features.burnable) {
        imports.add(`import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";`);
        contractInheritance += ", ERC20Burnable";
        eventsComments += ` * - Event: Transfer (emitted on burn)\n`;
    }
    if (features.pausable) {
        imports.add(`import "@openzeppelin/contracts/security/Pausable.sol";`);
        contractInheritance += ", Pausable";
        roleDefinitions += `    bytes32 public constant PAUSER_ROLE = keccak256("PAUSER_ROLE");\n`;
        constructorGrants += `        _grantRole(PAUSER_ROLE, initialOwner);\n`;
        functions += `
    /**
     * @dev Pauses all token transfers.
     * Emits a {Paused} event.
     */
    function pause() public virtual onlyRole(PAUSER_ROLE) {
        _pause();
    }

    /**
     * @dev Unpauses all token transfers.
     * Emits an {Unpaused} event.
     */
    function unpause() public virtual onlyRole(PAUSER_ROLE) {
        _unpause();
    }`;
        eventsComments += ` * - Events: Paused, Unpaused\n`;

        // Override _update for Pausable
         overrideSection = `
    /**
     * @dev Hook that is called before any transfer of tokens. This includes
     * minting and burning.
     */
    function _update(address from, address to, uint256 value) internal virtual override {
        require(!paused(), "ERC20Pausable: token transfer while paused");
        super._update(from, to, value);
    }`;

    }
     if (features.mintable) {
        roleDefinitions += `    bytes32 public constant MINTER_ROLE = keccak256("MINTER_ROLE");\n`;
        constructorGrants += `        _grantRole(MINTER_ROLE, initialOwner);\n`;
        functions += `
    /**
     * @dev Creates {amount} new tokens for {to}.
     * Emits a {Transfer} event with \`from\` set to the zero address.
     */
    function mint(address to, uint256 amount) public virtual onlyRole(MINTER_ROLE) {
        _mint(to, amount);
    }`;
        eventsComments += ` * - Event: Transfer (emitted on mint)\n`;
    }

    const importStatements = Array.from(imports).join('\n');

    return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

${importStatements}

/**
 * @title ${name}
 * @dev Advanced ERC20 token with features:
 * - Ownable by AccessControl (Admin, Minter, Pauser roles)
${features.mintable ? " * - Mintable: New tokens can be created by MINTER_ROLE.\n" : ""}
${features.burnable ? " * - Burnable: Tokens can be destroyed.\n" : ""}
${features.pausable ? " * - Pausable: Transfers can be stopped by PAUSER_ROLE.\n" : ""}
 *
 * This contract emits the following events:
${eventsComments}
 */
contract ${contractName} is ${contractInheritance} {
${roleDefinitions}
    constructor(address initialOwner) ERC20("${name}", "${symbol}") {
        _grantRole(DEFAULT_ADMIN_ROLE, initialOwner);
${constructorGrants}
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

export default function BurnMintTokenPage() {
    const { showNotification, walletAddress } = useAppContext();
    const [tokenName, setTokenName] = useState('Advanced Token');
    const [tokenSymbol, setTokenSymbol] = useState('ADV');
    const [initialSupply, setInitialSupply] = useState('1000000');
    const [ownerAddress, setOwnerAddress] = useState('');

    const [features, setFeatures] = useState({
        mintable: true,
        pausable: true,
        burnable: true,
    });
    
    const [generatedCode, setGeneratedCode] = useState('');
    const [isDeploying, setIsDeploying] = useState(false);
    const [deploymentProgress, setDeploymentProgress] = useState(-1);
    const deploymentSteps = ['Génération du code', 'Compilation', 'Déploiement Testnet', 'Succès'];
    
    useEffect(() => {
        if (!ownerAddress && walletAddress) {
            setOwnerAddress(walletAddress);
        }
    }, [walletAddress]);
    
    useEffect(() => {
        const code = generateAdvancedSolidityCode({
            name: tokenName,
            symbol: tokenSymbol,
            supply: initialSupply,
            owner: ownerAddress,
            features
        });
        setGeneratedCode(code);
    }, [tokenName, tokenSymbol, initialSupply, features, ownerAddress]);

    const toggleFeature = (feature: keyof typeof features) => {
        setFeatures(prev => ({ ...prev, [feature]: !prev[feature] }));
    };

    const handleDeploy = () => {
        setIsDeploying(true);
        setDeploymentProgress(0);
        const interval = setInterval(() => {
            setDeploymentProgress(prev => {
                if (prev >= deploymentSteps.length - 1) {
                    clearInterval(interval);
                    showNotification('Simulation de déploiement réussie !', 'success');
                     setTimeout(() => {
                        setIsDeploying(false);
                        setDeploymentProgress(-1);
                    }, 2000);
                    return prev;
                }
                return prev + 1;
            })
        }, 1200);
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Créer un Token <span className="text-brand-primary">Avancé</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Configurez un token ERC-20 avec rôles, pause, mint et burn, prêt à être déployé.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Configuration Panel */}
                <div className="space-y-8">
                    {/* Token Info */}
                    <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3"><Coins />Informations de base</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nom du Token</label>
                                <input type="text" value={tokenName} onChange={e => setTokenName(e.target.value)} placeholder="Ex: Advanced Token" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-sm font-medium text-brand-text-muted mb-2 block">Symbole</label>
                                    <input type="text" value={tokenSymbol} onChange={e => setTokenSymbol(e.target.value)} placeholder="Ex: ADV" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-brand-text-muted mb-2 block">Supply Initiale</label>
                                    <input type="number" value={initialSupply} onChange={e => setInitialSupply(e.target.value)} placeholder="1000000" className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* Features & Roles */}
                    <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                         <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3"><Settings />Fonctionnalités & Rôles</h3>
                         <div className="space-y-3 mb-6">
                            <FeatureToggle icon={PlusCircle} title="Mintable" description="Permet la création de nouveaux tokens (via MINTER_ROLE)." enabled={features.mintable} onToggle={() => toggleFeature('mintable')} />
                            <FeatureToggle icon={Flame} title="Burnable" description="Permet aux détenteurs de détruire leurs tokens." enabled={features.burnable} onToggle={() => toggleFeature('burnable')} />
                            <FeatureToggle icon={CirclePause} title="Pausable" description="Permet de suspendre les transferts (via PAUSER_ROLE)." enabled={features.pausable} onToggle={() => toggleFeature('pausable')} />
                         </div>
                         <div>
                            <label className="text-sm font-medium text-brand-text-muted mb-2 block flex items-center gap-2"><User />Propriétaire initial & Admin</label>
                            <input 
                                type="text" 
                                value={ownerAddress} 
                                onChange={e => setOwnerAddress(e.target.value)} 
                                placeholder="0x... (adresse du propriétaire)" 
                                className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white font-mono focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                                <p className="text-xs text-brand-text-muted mt-2">Cette adresse recevra la supply initiale et les rôles d'administration (Admin, Minter, Pauser).</p>
                        </div>
                    </div>
                </div>

                {/* Code Preview & Actions */}
                <div className="lg:sticky top-24 h-[85vh] flex flex-col">
                    <div className="bg-brand-surface p-4 rounded-2xl border border-brand-surface-2 flex-grow flex flex-col min-h-0">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3"><Code /> Aperçu du Contrat (Live)</h3>
                        <div className="flex-grow min-h-0">
                            <CodeViewer code={generatedCode} language="solidity" fileName={tokenName.replace(/[^a-zA-Z0-9]/g, '') || "AdvancedToken"} />
                        </div>
                        {isDeploying && (
                            <div className="pt-6">
                                <ProgressBar steps={deploymentSteps} currentStep={deploymentProgress} />
                            </div>
                        )}
                        <button 
                            onClick={handleDeploy}
                            disabled={isDeploying}
                            className="mt-4 w-full flex items-center justify-center gap-3 px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-wait">
                          <Play /> Simuler le déploiement sur Testnet
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}