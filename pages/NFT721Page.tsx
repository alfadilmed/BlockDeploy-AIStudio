import React, { useState, useEffect } from 'react';
/* Fix: Added missing 'Award' icon to imports from components/icons to resolve the reference error on line 168 */
import { Image, Settings, UploadCloud, CheckCircle2, WalletIcon, FileJson, Calendar, Code, Play, ExternalLink, ShieldCheck, Zap, Award } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import Modal from '../components/Modal';
import CodeViewer from '../components/CodeViewer';

const generateNFT721Solidity = (params: { name: string; symbol: string; maxSupply: string; price: string; royalties: string }) => {
    const { name, symbol, maxSupply, price, royalties } = params;
    const className = name.replace(/[^a-zA-Z0-9]/g, '') || 'BasicNFT721';
    const royaltyBasisPoints = Math.floor(Number(royalties || 0) * 100);
    
    return `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol";
import "@openzeppelin/contracts/token/common/ERC2981.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title ${name}
 * @dev Collection NFT ERC-721 générée via BlockDeploy Foundry.
 * Caractéristiques :
 * - Max Supply : ${maxSupply || 'Illimitée'}
 * - Prix de Mint : ${price} ETH
 * - Royalties : ${royalties}% (via EIP-2981)
 */
contract ${className} is ERC721, ERC721URIStorage, ERC721Burnable, ERC2981, Ownable {
    uint256 private _nextTokenId;
    uint256 public constant MAX_SUPPLY = ${maxSupply || '10000'};
    uint256 public constant MINT_PRICE = ${price || '0.05'} ether;

    constructor(address initialOwner)
        ERC721("${name}", "${symbol}")
        Ownable(initialOwner)
    {
        // Définition des royalties par défaut (10000 = 100%)
        _setDefaultRoyalty(initialOwner, ${royaltyBasisPoints});
    }

    function safeMint(address to, string memory uri) public payable {
        require(_nextTokenId < MAX_SUPPLY, "Max supply reached");
        require(msg.value >= MINT_PRICE, "Insufficient ETH sent");
        
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
    }

    /**
     * @dev Met à jour les royalties globales.
     */
    function setDefaultRoyalty(address receiver, uint96 feeNumerator) public onlyOwner {
        _setDefaultRoyalty(receiver, feeNumerator);
    }

    // Overrides requis par Solidity pour ERC721URIStorage et ERC2981
    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage, ERC2981)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }

    function withdraw() public onlyOwner {
        payable(owner()).transfer(address(this).balance);
    }
}`;
};

export default function NFT721Page() {
    const { showNotification, walletAddress } = useAppContext();
    const [isDeployed, setIsDeployed] = useState(false);
    const [isModalOpen, setModalOpen] = useState(false);
    const [config, setConfig] = useState({
        name: 'MyCollection',
        symbol: 'NFT',
        maxSupply: '1000',
        price: '0.05',
        royalties: '5'
    });
    const [generatedCode, setGeneratedCode] = useState('');

    useEffect(() => {
        setGeneratedCode(generateNFT721Solidity(config));
    }, [config]);

    const handleDeploy = () => {
        showNotification('Compilation du Bytecode ERC-721...', 'success');
        setTimeout(() => {
            setIsDeployed(true);
            showNotification('Contrat BasicNFT721 déployé sur le réseau de test !', 'success');
        }, 2000);
    };

    return (
        <div className="animate-fadeIn max-w-screen-2xl mx-auto">
            <header className="mb-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full mb-4">
                    <Zap className="w-4 h-4 text-brand-primary" />
                    <span className="text-[10px] font-black uppercase text-brand-primary tracking-widest">Foundry Pipeline v2.1</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white tracking-tighter">NFT <span className="text-brand-primary">Forge</span> (721)</h1>
                <p className="text-lg text-brand-text-muted mt-2">Générez des contrats d'objets uniques avec métadonnées immuables.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Configuration Panel */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-brand-surface p-8 rounded-3xl border border-white/5 shadow-enterprise relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                            <ShieldCheck className="w-32 h-32 text-brand-primary" />
                        </div>
                        
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3 relative z-10"><Settings className="text-brand-primary"/> Paramètres de l'Actif</h3>
                        
                        <div className="space-y-4 relative z-10">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Nom Collection</label>
                                    <input type="text" value={config.name} onChange={e => setConfig({...config, name: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none" />
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Symbole</label>
                                    <input type="text" value={config.symbol} onChange={e => setConfig({...config, symbol: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none" />
                                </div>
                            </div>

                            <div className="grid grid-cols-3 gap-4">
                                <div className="col-span-1">
                                    <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Supply Max</label>
                                    <input type="number" value={config.maxSupply} onChange={e => setConfig({...config, maxSupply: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none" />
                                </div>
                                <div className="col-span-1">
                                    <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Prix (ETH)</label>
                                    <input type="text" value={config.price} onChange={e => setConfig({...config, price: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none" />
                                </div>
                                <div className="col-span-1">
                                    <label className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-2 block">Royalties %</label>
                                    <input type="number" value={config.royalties} onChange={e => setConfig({...config, royalties: e.target.value})} className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none" />
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/5">
                                <h4 className="text-[10px] font-black uppercase text-brand-text-muted mb-4 tracking-widest">Modules de Sécurité</h4>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between p-3 bg-brand-bg/50 rounded-xl border border-white/5">
                                        <div className="flex items-center gap-3">
                                            <ShieldCheck className="w-4 h-4 text-green-400" />
                                            <span className="text-xs text-white">OpenZeppelin Standard v5.0</span>
                                        </div>
                                        <div className="w-2 h-2 rounded-full bg-green-400 shadow-glow-primary"></div>
                                    </div>
                                    <div className="flex items-center justify-between p-3 bg-brand-bg/50 rounded-xl border border-white/5">
                                        <div className="flex items-center gap-3">
                                            <Award className="w-4 h-4 text-brand-secondary" />
                                            <span className="text-xs text-white">ERC-2981 Royalty Support</span>
                                        </div>
                                        <div className="w-2 h-2 rounded-full bg-brand-secondary shadow-glow-secondary"></div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <button 
                            onClick={handleDeploy} 
                            disabled={isDeployed}
                            className={`w-full mt-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-3 ${isDeployed ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-brand-primary text-black hover:shadow-glow-primary active:scale-95'}`}
                        >
                            {isDeployed ? <><CheckCircle2 className="w-5 h-5"/> Contrat Forge Émis</> : <><Play className="w-5 h-5"/> Déclencher le Déploiement</>}
                        </button>
                    </div>
                </div>

                {/* Code Editor / IDE Area */}
                <div className="lg:col-span-7 flex flex-col h-[700px] bg-brand-surface rounded-3xl border border-white/10 overflow-hidden shadow-2xl">
                    <div className="bg-brand-surface-2/50 px-6 py-3 border-b border-white/5 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <Code className="w-4 h-4 text-brand-secondary" />
                            <span className="text-[10px] font-mono font-black uppercase text-brand-text-muted tracking-widest">{config.name}.sol</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className="text-[9px] font-mono text-green-400/50 uppercase tracking-tighter">Compiled with Solc v0.8.20</span>
                            <div className="flex gap-1.5">
                                <div className="w-2.5 h-2.5 rounded-full bg-red-500/20"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20"></div>
                                <div className="w-2.5 h-2.5 rounded-full bg-green-500/20"></div>
                            </div>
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
