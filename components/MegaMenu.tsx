import React, { useState, useEffect, useRef } from 'react';
import Link from './Link';
import { 
    Menu, X, ChevronDown, Rocket, Shield, Boxes, Library, Bot, ChevronUp, 
    WalletIcon, LogOut, CircleDollarSign, Cpu, Search, Droplets, Activity, 
    LayoutGrid, ShieldCheck, Zap, Network, Landmark, Check, Briefcase, 
    Coins, Flame, Award, Users, Store, Fingerprint, FileCode, FlaskConical,
    Ticket, Star, MessageSquare, Database, Landmark as TreasuryIcon, Vote, Swords, Mountain,
    Hammer, BookOpen, HandCoins, HeartHandshake, Box, Gift, ChevronRight
} from './icons'; 
import { useAppContext } from '../contexts/AppContext';
import AccountMenu from './AccountMenu';
import { BLOCKCHAINS } from '../constants';

const GasTracker = () => {
    const [gwei, setGwei] = useState(1);
    useEffect(() => {
        const interval = setInterval(() => {
            setGwei(prev => Math.max(1, Math.min(10, prev + Math.floor(Math.random() * 2) - 1)));
        }, 10000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-surface-2/40 rounded-lg border border-white/5 text-[10px] font-mono cursor-help group relative">
            <Droplets className="w-3 h-3 text-brand-secondary" />
            <span className="text-brand-text-muted">{gwei} tGWEI</span>
            <div className="absolute top-full mt-2 left-0 w-32 bg-brand-surface border border-white/10 p-2 rounded-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-[60]">
                <p className="text-[8px] text-brand-text-muted uppercase font-black">Testnet Traffic: Low</p>
            </div>
        </div>
    );
};

const menuData = [
    {
        category: 'Forge & Assets',
        id: 'forge',
        icon: Boxes,
        description: 'Génération et gestion d\'actifs',
        subCategories: [
            {
                name: 'Tokens',
                items: [
                    { name: 'Standard (ERC-20)', href: '/CreateTokenPage' },
                    { name: 'Fortifié (Secure)', href: '/SecureTokenPage' },
                    { name: 'Burn/Mint Controller', href: '/BurnMintTokenPage' },
                    { name: 'Fan Token Factory', href: '/FanTokenPage' },
                    { name: 'DEX Factory', href: '/DEXBuilderPage' },
                ]
            },
            {
                name: 'NFTs & Marketplace',
                items: [
                    { name: 'Forge NFT (721)', href: '/NFT721Page' },
                    { name: 'Multi-Token (1155)', href: '/NFT1155Page' },
                    { name: 'Fan NFT Registry', href: '/FanNFTPage' },
                    { name: 'Market Overview', href: '/NFTMarketplacePage' },
                    { name: 'Global Collections', href: '/AllCollectionsPage' },
                ]
            },
            {
                name: 'Core Infra',
                items: [
                    { name: 'Bridge Protocol', href: '/BridgeProtocolPage' },
                    { name: 'Oracle Network', href: '/OracleNetworkPage' },
                    { name: 'Identity System', href: '/IdentitySystemPage' },
                    { name: 'Storage Gateway', href: '/StorageNetworkPage' },
                    { name: 'Metadata Manager', href: '/MetadataManagerPage' },
                ]
            }
        ]
    },
    {
        category: 'Finance & Yield',
        id: 'finance',
        icon: Coins,
        description: 'Protocoles de rendement et DeFi',
        subCategories: [
            {
                name: 'Staking & Earning',
                items: [
                    { name: 'Staking Platform', href: '/StakingPlatformPage' },
                    { name: 'Standard Pool', href: '/StakingStandardPage' },
                    { name: 'Dual Reward Engine', href: '/DualTokenStakingPage' },
                    { name: 'Liquidity Mining', href: '/MiningPoolPage' },
                    { name: 'Yield Farming', href: '/YieldFarmingPage' },
                ]
            },
            {
                name: 'DeFi Solutions',
                items: [
                    { name: 'Lending Protocol', href: '/LendingProtocolPage' },
                    { name: 'Insurance Protocol', href: '/InsuranceProtocolPage' },
                    { name: 'Launchpool Ops', href: '/LaunchpoolPage' },
                    { name: 'Tokens Dashboard', href: '/dashboard/tokens' },
                    { name: 'Yield Analytics', href: '/dashboard/staking' },
                ]
            }
        ]
    },
    {
        category: 'DAO & Launch',
        id: 'dao',
        icon: Landmark,
        description: 'Levée de fonds et Gouvernance',
        subCategories: [
            {
                name: 'Launchpad',
                items: [
                    { name: 'ICO Builder Pro', href: '/ICOBuilderPage' },
                    { name: 'Crowdfunding Hub', href: '/CrowdfundingPage' },
                    { name: 'Megadrop System', href: '/MegadropPage' },
                    { name: 'Airdrop Multi-Tool', href: '/AirdropToolPage' },
                    { name: 'Launch Dashboard', href: '/dashboard/ico' },
                ]
            },
            {
                name: 'Governance',
                items: [
                    { name: 'DAO Foundation', href: '/DAOBuilderPage' },
                    { name: 'Governance Portal', href: '/GovernancePage' },
                    { name: 'Proposal Manager', href: '/ProposalManagerPage' },
                    { name: 'Treasury Controller', href: '/TreasuryManagementPage' },
                    { name: 'Multi-Sig Safe', href: '/MultiSigWalletPage' },
                ]
            }
        ]
    },
    {
        category: 'Labs & Academy',
        id: 'labs',
        icon: FlaskConical,
        description: 'Mondes virtuels et IA',
        subCategories: [
            {
                name: 'Metaverse & Hubs',
                items: [
                    { name: 'Gaming Hub', href: '/GamingPlatformPage' },
                    { name: 'Metaverse Builder', href: '/MetaverseBuilderPage' },
                    { name: 'Art Gallery Registry', href: '/ArtGalleryPage' },
                    { name: 'XP Leaderboard', href: '/XPLeaderboardPage' },
                    { name: 'Top Sellers List', href: '/TopSellersPage' },
                ]
            },
            {
                name: 'Sentinel IA',
                items: [
                    { name: 'Auditeur IA Pro', href: '/AuditorPage' },
                    { name: 'Event Monitor', href: '/EventMonitorPage' },
                    { name: 'Assistant IA Web3', href: '/Web3AssistantPage' },
                    { name: 'Testnet Sandbox', href: '/TestnetSandboxPage' },
                ]
            },
            {
                name: 'Devs & Business',
                items: [
                    { name: 'SDK Integration', href: '/WalletConnectPage' },
                    { name: 'RPC Generator', href: '/RPCGeneratorPage' },
                    { name: 'Crypto Payments', href: '/CryptoPaymentsPage' },
                    { name: 'Academy Center', href: '/Web3AcademyPage' },
                    { name: 'Documentation', href: '/DocumentationPage' },
                ]
            }
        ]
    }
];

const MegaMenu = () => {
    const [isAccountMenuOpen, setAccountMenuOpen] = useState(false);
    const [isNetworkMenuOpen, setNetworkMenuOpen] = useState(false);
    const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [expandedMobileCategory, setExpandedMobileCategory] = useState<string | null>('forge');
    const [isMobileNetworkSelectorOpen, setMobileNetworkSelectorOpen] = useState(false);
    
    const { isWalletConnected, disconnectWallet, setWalletModalOpen, walletAddress, walletBalances, showNotification, activeNetwork, setActiveNetwork } = useAppContext();
    
    const accountMenuRef = useRef<HTMLDivElement>(null);
    const networkMenuRef = useRef<HTMLDivElement>(null);

    // Disable body scroll when mobile menu is open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isMobileMenuOpen]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
                setAccountMenuOpen(false);
            }
            if (networkMenuRef.current && !networkMenuRef.current.contains(event.target as Node)) {
                setNetworkMenuOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleNetworkChange = (name: string) => {
        setActiveNetwork(name);
        setNetworkMenuOpen(false);
        setMobileNetworkSelectorOpen(false);
        showNotification(`Pipeline commuté sur ${name}`, 'success');
    };

    const toggleMobileCategory = (id: string) => {
        setExpandedMobileCategory(expandedMobileCategory === id ? null : id);
    };

    const truncateAddress = (address: string) => `${address.slice(0, 6)}...${address.slice(-4)}`;

    return (
        <>
            <nav className="bg-brand-bg/95 backdrop-blur-xl sticky top-0 z-[60] border-b border-white/5 h-16 flex items-center shadow-lg">
                <div className="max-w-screen-2xl mx-auto w-full px-4 md:px-6 flex items-center justify-between">
                    <div className="flex items-center gap-4 lg:gap-8">
                        <button onClick={() => setMobileMenuOpen(true)} className="lg:hidden p-2 text-brand-text-muted hover:text-white transition-colors" aria-label="Ouvrir le menu">
                            <Menu className="w-6 h-6" />
                        </button>

                        <Link href="/" className="text-lg md:text-xl font-orbitron font-bold tracking-tighter text-white flex items-center gap-2 group">
                            <div className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform shadow-glow-primary">B</div>
                            <span className="hidden sm:inline">Block<span className="text-brand-primary">Deploy</span> <span className="text-[10px] font-mono text-brand-text-muted uppercase ml-1 opacity-60">Testnet Only</span></span>
                        </Link>

                        <div className="hidden xl:flex items-center space-x-1">
                            {menuData.map((cat) => (
                                <div key={cat.category} className="group relative">
                                    <button className="px-3 py-2 text-[11px] font-black uppercase text-brand-text-muted hover:text-white transition-colors flex items-center gap-2 tracking-tighter">
                                        <cat.icon className="w-4 h-4 opacity-50" />
                                        {cat.category}
                                        <ChevronDown className="w-3 h-3 transition-transform group-hover:rotate-180" />
                                    </button>
                                    <div className="absolute top-full left-0 pt-4 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                        <div className="bg-brand-surface border border-white/5 rounded-2xl shadow-enterprise p-6 w-[640px] backdrop-blur-xl">
                                            <div className="grid grid-cols-3 gap-6">
                                                {cat.subCategories.map((sub) => (
                                                    <div key={sub.name} className="space-y-4">
                                                        <h4 className="text-[10px] font-black text-brand-primary uppercase tracking-widest border-b border-white/5 pb-2">{sub.name}</h4>
                                                        <ul className="space-y-2">
                                                            {sub.items.map((item) => (
                                                                <li key={item.name}>
                                                                    <Link href={item.href} className="text-[11px] font-bold text-brand-text-muted hover:text-white transition-all block hover:translate-x-1">
                                                                        {item.name}
                                                                    </Link>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 md:gap-4">
                        <div className="hidden sm:block">
                            <GasTracker />
                        </div>
                        
                        <div className="relative hidden lg:block" ref={networkMenuRef}>
                            <button 
                                onClick={() => setNetworkMenuOpen(!isNetworkMenuOpen)}
                                className={`flex items-center gap-2 border border-white/5 px-3 py-1.5 rounded-lg text-[10px] font-black uppercase text-white hover:border-brand-secondary/40 transition-all ${isNetworkMenuOpen ? 'bg-brand-surface border-brand-secondary/40' : 'bg-brand-surface-2/40'}`}
                            >
                                <span className="text-brand-primary animate-pulse">●</span>
                                <span>{activeNetwork}</span>
                                <ChevronDown className={`w-3 h-3 transition-transform ${isNetworkMenuOpen ? 'rotate-180' : ''}`} />
                            </button>
                            {isNetworkMenuOpen && (
                                <div className="absolute top-full right-0 mt-2 w-48 bg-brand-surface border border-white/10 rounded-xl shadow-2xl overflow-hidden animate-fadeIn z-[70] backdrop-blur-xl">
                                    <div className="p-2 space-y-1">
                                        {BLOCKCHAINS.map(net => (
                                            <button 
                                                key={net.name}
                                                onClick={() => handleNetworkChange(net.name)}
                                                className={`w-full flex items-center justify-between p-2 rounded-lg text-xs font-bold transition-all ${activeNetwork === net.name ? 'bg-brand-secondary/10 text-brand-secondary' : 'text-brand-text-muted hover:bg-white/5 hover:text-white'}`}
                                            >
                                                <span>{net.name}</span>
                                                {activeNetwork === net.name && <Check className="w-4 h-4" />}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {isWalletConnected ? (
                            <div className="relative" ref={accountMenuRef}>
                                <button 
                                    onClick={() => setAccountMenuOpen(!isAccountMenuOpen)}
                                    className="flex items-center gap-2 md:gap-3 bg-brand-surface-2/50 border border-white/10 rounded-lg px-3 md:px-4 py-2 text-xs font-bold text-white hover:border-brand-primary transition-all"
                                >
                                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_#4ade80]"></div>
                                    <span className="font-mono tracking-tighter">{truncateAddress(walletAddress!)}</span>
                                </button>
                                {isAccountMenuOpen && (
                                    <div className="z-[70]">
                                        <AccountMenu 
                                            address={walletAddress!} 
                                            balances={walletBalances || {}} 
                                            menuItems={[
                                                { name: 'Inventaire Global', href: '/MyDappsPage' },
                                                { name: 'Mes Projets', href: '/MyProjectsPage' },
                                                { name: 'Paramètres', href: '/SettingsPage' },
                                            ]}
                                            onDisconnect={disconnectWallet}
                                            onClose={() => setAccountMenuOpen(false)}
                                        />
                                    </div>
                                )}
                            </div>
                        ) : (
                            <button 
                                onClick={() => setWalletModalOpen(true)}
                                className="bg-brand-primary hover:bg-brand-primary/90 text-black text-[10px] md:text-xs font-black uppercase tracking-tighter px-3 md:px-6 py-2.5 rounded-lg shadow-glow-primary transition-all active:scale-95 flex items-center justify-center gap-2"
                            >
                                <Zap className="w-4 h-4" />
                                <span className="hidden sm:inline">Connecter Labo Testnet</span>
                                <span className="sm:hidden">Connecter</span>
                            </button>
                        )}
                    </div>
                </div>
            </nav>

            {/* Mobile Menu Sidebar */}
            {isMobileMenuOpen && (
                <div className="fixed inset-0 z-[100] lg:hidden">
                    {/* Backdrop */}
                    <div 
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fadeIn" 
                        onClick={() => setMobileMenuOpen(false)}
                    ></div>
                    
                    {/* Sidebar Content */}
                    <div className="absolute top-0 left-0 bottom-0 w-[320px] bg-brand-surface border-r border-white/10 shadow-2xl flex flex-col animate-slideInLeft">
                        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-brand-surface-2/20">
                            <Link href="/" onClick={() => setMobileMenuOpen(false)} className="text-xl font-orbitron font-bold tracking-tighter text-white flex items-center gap-2">
                                <div className="w-6 h-6 bg-brand-primary rounded-md flex items-center justify-center text-black text-xs font-bold shadow-glow-primary">B</div>
                                <span>Block<span className="text-brand-primary">Deploy</span></span>
                            </Link>
                            <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-brand-text-muted hover:text-white transition-colors" aria-label="Fermer le menu">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                            {menuData.map((cat) => (
                                <div key={cat.id} className="rounded-2xl overflow-hidden border border-white/5 bg-white/5">
                                    <button 
                                        onClick={() => toggleMobileCategory(cat.id)}
                                        className={`w-full flex items-center justify-between p-4 transition-all ${expandedMobileCategory === cat.id ? 'bg-brand-primary/10 text-brand-primary' : 'text-white/80 hover:bg-white/5'}`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <cat.icon className={`w-5 h-5 ${expandedMobileCategory === cat.id ? 'text-brand-primary' : 'text-brand-text-muted'}`} />
                                            <span className="text-xs font-black uppercase tracking-widest">{cat.category}</span>
                                        </div>
                                        <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${expandedMobileCategory === cat.id ? 'rotate-180' : ''}`} />
                                    </button>

                                    <div className={`overflow-hidden transition-all duration-300 ease-in-out ${expandedMobileCategory === cat.id ? 'max-h-[1000px] pb-4' : 'max-h-0'}`}>
                                        <div className="px-4 space-y-6 pt-2">
                                            {cat.subCategories.map((sub) => (
                                                <div key={sub.name} className="space-y-3">
                                                    <h4 className="text-[9px] font-black text-brand-text-muted uppercase tracking-widest px-2 opacity-60 flex items-center gap-2">
                                                        <div className="w-1 h-1 rounded-full bg-brand-primary/40"></div>
                                                        {sub.name}
                                                    </h4>
                                                    <ul className="space-y-1">
                                                        {sub.items.map((item) => (
                                                            <li key={item.name}>
                                                                <Link 
                                                                    href={item.href} 
                                                                    onClick={() => setMobileMenuOpen(false)}
                                                                    className="flex items-center justify-between px-3 py-2 text-xs font-bold text-white/60 hover:text-brand-secondary hover:bg-white/5 rounded-lg transition-all group"
                                                                >
                                                                    <span>{item.name}</span>
                                                                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
                                                                </Link>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        
                        {/* Mobile Footer */}
                        <div className="p-6 border-t border-white/5 bg-brand-surface-2/40 space-y-4">
                            <div className="space-y-2">
                                <div className="flex justify-between items-center px-2 mb-2">
                                    <span className="text-[10px] font-black text-brand-text-muted uppercase tracking-widest">Target Pipeline</span>
                                    <button 
                                        onClick={() => setMobileNetworkSelectorOpen(!isMobileNetworkSelectorOpen)}
                                        className="text-[10px] font-mono text-brand-secondary uppercase font-bold flex items-center gap-1.5"
                                    >
                                        <span className="w-1.5 h-1.5 rounded-full bg-brand-secondary animate-pulse"></span>
                                        {activeNetwork}
                                        {isMobileNetworkSelectorOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronUp className="w-3 h-3" />}
                                    </button>
                                </div>
                                
                                {isMobileNetworkSelectorOpen && (
                                    <div className="grid grid-cols-1 gap-1 animate-fadeIn px-2 pb-4">
                                        {BLOCKCHAINS.map(net => (
                                            <button 
                                                key={net.name}
                                                onClick={() => handleNetworkChange(net.name)}
                                                className={`w-full flex items-center justify-between p-3 rounded-xl text-xs font-bold transition-all border ${activeNetwork === net.name ? 'bg-brand-secondary/10 border-brand-secondary/30 text-brand-secondary' : 'bg-brand-bg/40 border-white/5 text-brand-text-muted hover:text-white'}`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-1.5 h-1.5 rounded-full ${activeNetwork === net.name ? 'bg-brand-secondary' : 'bg-white/20'}`}></div>
                                                    <span>{net.name}</span>
                                                </div>
                                                {activeNetwork === net.name && <Check className="w-3.5 h-3.5" />}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                            
                            {!isWalletConnected ? (
                                <button 
                                    onClick={() => { setMobileMenuOpen(false); setWalletModalOpen(true); }}
                                    className="w-full py-4 bg-brand-primary text-black font-black uppercase text-xs tracking-widest rounded-xl shadow-glow-primary active:scale-95 transition-all flex items-center justify-center gap-2"
                                >
                                    <Zap className="w-4 h-4" />
                                    Connecter Labo
                                </button>
                            ) : (
                                <div className="space-y-2">
                                    <Link href="/MyDappsPage" onClick={() => setMobileMenuOpen(false)} className="w-full py-3.5 bg-brand-surface border border-white/10 text-white font-bold uppercase text-[10px] text-center rounded-xl block hover:bg-white/5 transition-all">
                                        Accéder à l'Inventaire
                                    </Link>
                                    <button onClick={() => { setMobileMenuOpen(false); disconnectWallet(); }} className="w-full py-2 text-red-400 font-bold uppercase text-[10px] text-center opacity-60 hover:opacity-100 transition-opacity">
                                        Terminer la Session
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
            
            <style>{`
                @keyframes slideInLeft {
                    from { transform: translateX(-100%); }
                    to { transform: translateX(0); }
                }
                .animate-slideInLeft {
                    animation: slideInLeft 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }
            `}</style>
        </>
    );
};

export default MegaMenu;