
import React, { useState, useEffect } from 'react';
import { Layers3, Plus, Image, CheckSquare, Code, Play, Zap, Settings, ShieldCheck, Database, Trash2 } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Modal from '../components/Modal';
import CodeViewer from '../components/CodeViewer';

const generateNFT1155Solidity = (params: { name: string; uri: string; tokens: { id: number; name: string; supply: number }[] }) => {
    const { name, uri, tokens } = params;
    const className = name.replace(/[^a-zA-Z0-9]/g, '') || 'MultiTokenForge';
    
    const tokenDefinitions = tokens.map(t => `    uint256 public constant ${t.name.toUpperCase().replace(/ /g, '_')} = ${t.id};`).join('\n');
    const mintLogic = tokens.map(t => `        _mint(initialOwner, ${t.name.toUpperCase().replace(/ /g, '_')}, ${t.supply}, "");`).join('\n');

    return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC1155/ERC1155.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Burnable.sol";
import "@openzeppelin/contracts/token/ERC1155/extensions/ERC1155Supply.sol";

/**
 * @title ${name}
 * @dev Standard ERC-1155 Multi-Token contract.
 * Idéal pour les économies de jeux avec des items fongibles et non-fongibles.
 */
contract ${className} is ERC1155, Ownable, ERC1155Burnable, ERC1155Supply {
    
    // IDs des Tokens
${tokenDefinitions}

    constructor(address initialOwner)
        ERC1155("${uri || 'https://api.blockdeploy.io/metadata/{id}.json'}")
        Ownable(initialOwner)
    {
${mintLogic}
    }

    function setURI(string memory newuri) public onlyOwner {
        _setURI(newuri);
    }

    function mint(address account, uint256 id, uint256 amount, bytes memory data)
        public
        onlyOwner
    {
        _mint(account, id, amount, data);
    }

    function mintBatch(address to, uint256[] memory ids, uint256[] memory amounts, bytes memory data)
        public
        onlyOwner
    {
        _mintBatch(to, ids, amounts, data);
    }

    // Overrides requis par Solidity pour ERC1155Supply
    function _update(address from, address to, uint256[] memory ids, uint256[] memory values)
        internal
        override(ERC1155, ERC1155Supply)
    {
        super._update(from, to, ids, values);
    }
}`;
};

export default function NFT1155Page() {
    const { showNotification } = useAppContext();
    const [config, setConfig] = useState({
        name: 'GameItems',
        uri: 'https://ipfs.io/ipfs/Qm...',
        tokens: [
            { id: 0, name: "GoldSword", supply: 100 },
            { id: 1, name: "HealthPotion", supply: 10000 }
        ]
    });
    const [generatedCode, setGeneratedCode] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);

    useEffect(() => {
        setGeneratedCode(generateNFT1155Solidity(config));
    }, [config]);

    const addToken = () => {
        const newId = config.tokens.length;
        const newToken = { id: newId, name: `Token_${newId}`, supply: 100 };
        setConfig({ ...config, tokens: [...config.tokens, newToken] });
    };

    const updateToken = (index: number, field: string, value: any) => {
        const newTokens = [...config.tokens];
        newTokens[index] = { ...newTokens[index], [field]: value };
        setConfig({ ...config, tokens: newTokens });
    };

    const deleteToken = (index: number) => {
        const newTokens = config.tokens.filter((_, i) => i !== index);
        setConfig({ ...config, tokens: newTokens });
    };

    return (
        <div className="animate-fadeIn max-w-screen-2xl mx-auto">
            <header className="mb-10 flex flex-col md:flex-row justify-between items-end gap-6">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white tracking-tighter">Multi-Token <span className="text-brand-primary">Forge</span> (1155)</h1>
                    <p className="text-lg text-brand-text-muted mt-2">Architecture hybride pour items consommables et objets de collection.</p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-brand-surface p-8 rounded-3xl border border-white/5 shadow-enterprise space-y-6">
                        <div className="space-y-4">
                            <div>
                                <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Nom du Contrat</label>
                                <input type="text" value={config.name} onChange={e => setConfig({...config, name: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary outline-none" />
                            </div>
                            <div>
                                <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Base URI (Metadata)</label>
                                <input type="text" value={config.uri} onChange={e => setConfig({...config, uri: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white font-mono focus:border-brand-primary outline-none" />
                            </div>
                        </div>

                        <div className="pt-6 border-t border-white/5">
                            <div className="flex justify-between items-center mb-4">
                                <h4 className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">Définition des Sous-Tokens</h4>
                                <button onClick={addToken} className="p-1.5 bg-brand-primary/10 text-brand-primary rounded-lg hover:bg-brand-primary hover:text-black transition-all">
                                    <Plus className="w-4 h-4"/>
                                </button>
                            </div>
                            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                                {config.tokens.map((token, idx) => (
                                    <div key={idx} className="bg-brand-bg/50 p-4 rounded-2xl border border-white/5 flex items-center gap-4 group">
                                        <div className="w-8 h-8 rounded-lg bg-brand-surface flex items-center justify-center font-mono font-bold text-brand-secondary border border-white/5">{token.id}</div>
                                        <div className="flex-grow grid grid-cols-2 gap-2">
                                            <input type="text" value={token.name} onChange={e => updateToken(idx, 'name', e.target.value)} className="bg-transparent text-xs font-bold text-white focus:text-brand-primary outline-none" />
                                            <input type="number" value={token.supply} onChange={e => updateToken(idx, 'supply', Number(e.target.value))} className="bg-transparent text-xs font-mono text-brand-text-muted text-right focus:text-white outline-none" />
                                        </div>
                                        <button onClick={() => deleteToken(idx)} className="opacity-0 group-hover:opacity-100 p-1 text-brand-primary hover:bg-brand-primary/10 rounded-lg transition-all">
                                            <Trash2 className="w-4 h-4"/>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button 
                            onClick={() => showNotification("Initialisation de la Foundry ERC-1155...", "success")}
                            className="w-full py-4 bg-brand-primary text-black rounded-2xl font-black uppercase tracking-widest text-xs hover:shadow-glow-primary active:scale-95 transition-all flex items-center justify-center gap-3"
                        >
                            <Play className="w-5 h-5"/> Compiler le Registre
                        </button>
                    </div>
                </div>

                <div className="lg:col-span-7 flex flex-col h-[700px] bg-brand-surface rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
                    <div className="bg-brand-surface-2/50 px-6 py-3 border-b border-white/5 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <Database className="w-4 h-4 text-brand-primary" />
                            <span className="text-[10px] font-mono font-black uppercase text-brand-text-muted tracking-widest">{config.name}.sol</span>
                        </div>
                    </div>
                    <div className="flex-1 overflow-hidden">
                        <CodeViewer code={generatedCode} language="solidity" fileName={config.name} />
                    </div>
                </div>
            </div>
        </div>
    );
}
