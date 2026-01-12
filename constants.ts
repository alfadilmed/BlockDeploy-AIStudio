
import React from 'react';
import type { DApp, Stat, Wallet, Blockchain, Project } from './types';
import {
  Briefcase, Coins, WalletIcon, CircleDollarSign, Rocket, CheckCircle2, History as HistoryIcon
} from './components/icons';

// Simple SVG components for wallet logos
const MetaMaskLogo = () => React.createElement('img', {
    src: "https://upload.wikimedia.org/wikipedia/commons/3/36/MetaMask_Fox.svg",
    alt: "MetaMask",
    className: "w-6 h-6"
});

const WalletConnectLogo = () => React.createElement('img', {
    src: "https://walletconnect.com/meta/walletconnect-logo.svg",
    alt: "WalletConnect",
    className: "w-6 h-6"
});

const BraveWalletLogo = () => React.createElement('svg', {
        role: "img",
        viewBox: "0 0 24 24",
        xmlns: "http://www.w3.org/2000/svg",
        className: "w-6 h-6 fill-current text-orange-500"
    },
    React.createElement('title', null, 'Brave'),
    React.createElement('path', {
        d: "M18.393 4.208H5.607a.972.972 0 00-.972.971V8.67l7.366 4.296 7.365-4.296V5.18a.972.972 0 00-.973-.972zm-7.365 9.427L3.13 9.47v6.86a.972.972 0 00.972.971h4.482l8.809-5.122zM20.87 9.47l-7.898 4.165 8.809 5.122h.565a.972.972 0 00.972-.971v-6.86a.972.972 0 00-1.448-1.456z"
    })
);

// Simple SVG components for Blockchain logos
const EthereumLogo = () => React.createElement('img', { src: "https://cryptologos.cc/logos/ethereum-eth-logo.svg?v=032", alt: "Ethereum", className: "w-6 h-6" });
const BnbLogo = () => React.createElement('img', { src: "https://cryptologos.cc/logos/bnb-bnb-logo.svg?v=032", alt: "BNB Chain", className: "w-6 h-6" });
const PolygonLogo = () => React.createElement('img', { src: "https://cryptologos.cc/logos/polygon-matic-logo.svg?v=032", alt: "Polygon", className: "w-6 h-6" });
const AvalancheLogo = () => React.createElement('img', { src: "https://cryptologos.cc/logos/avalanche-avax-logo.svg?v=032", alt: "Avalanche", className: "w-6 h-6" });

export const DUMMY_PROJECTS: Project[] = [
    {
        id: 'proj_1',
        name: 'Infrastructure DeFi V2 (Testnet)',
        description: 'Migration complète du protocole de lending vers la v2 avec support multi-chaîne.',
        dappIds: ['1', '4'],
        createdAt: '2024-01-10',
        color: '#00F0FF',
        status: 'Active'
    },
    {
        id: 'proj_2',
        name: 'Écosystème NFT Gaming (Testnet)',
        description: 'Lancement de la collection Genesis et de la marketplace secondaire.',
        dappIds: ['2'],
        createdAt: '2024-03-15',
        color: '#ED4747',
        status: 'Building'
    }
];

export const DUMMY_DAPPS: DApp[] = [
    { 
        id: '1', 
        name: 'AlphaToken', 
        description: 'Test ERC-20 token for liquidity testing.', 
        status: 'Deployed', 
        chain: 'Sepolia', 
        holders: 1250, 
        volume: 250000, 
        contractAddress: '0x1f9840a85d5aF5bf1D1762F925BDADdC4201F984', 
        projectId: 'proj_1', 
        createdAt: '2024-05-20',
        aiAnalysis: {
            score: 94,
            riskLevel: 'low',
            summary: 'Le contrat utilise des standards OpenZeppelin vérifiés. Aucune vulnérabilité critique de ré-entrance ou d\'overflow détectée. Pipeline de minting sécurisé via multi-sig simulé.',
            lastAuditDate: '2024-05-21'
        }
    },
    { id: '2', name: 'Amoy NFT', description: 'Test NFT Collection.', status: 'In Test', chain: 'Amoy', holders: 342, volume: 85000, contractAddress: '0x7Be8076f4EA4A4AD08075C2508e481d6C946D12b', projectId: 'proj_2', createdAt: '2024-05-22' },
    { 
        id: '4', 
        name: 'Fuji Governance', 
        description: 'DAO voting trial.', 
        status: 'Error', 
        chain: 'Fuji', 
        holders: 580, 
        volume: 120000, 
        contractAddress: '0x090d4613473dee047c3f2706764f49e0821d256e', 
        projectId: 'proj_1', 
        createdAt: '2024-05-18',
        aiAnalysis: {
            score: 42,
            riskLevel: 'high',
            summary: 'Violation de l\'intégrité de l\'état détectée. Une exception de type InconsistentStateError a provoqué un arrêt du monitoring Sentinel. Un audit manuel approfondi est requis avant redéploiement.',
            lastAuditDate: '2024-05-24'
        }
    },
];

export const DUMMY_STATS: Stat[] = [
    { title: 'Assets Testnet', value: '42', icon: Briefcase },
    { title: 'Simulations (30j)', value: '1.2M', icon: HistoryIcon },
    { title: 'TVL Simulée', value: '$25.6M', icon: CircleDollarSign },
    { title: 'Projets Lab', value: '28', icon: Rocket },
];

export const WALLETS: Wallet[] = [
    { name: 'MetaMask (Testnet)', icon: MetaMaskLogo },
    { name: 'WalletConnect', icon: WalletConnectLogo },
];

export const BLOCKCHAINS: Blockchain[] = [
    { name: 'Sepolia (ETH)', logo: EthereumLogo },
    { name: 'BSC Testnet', logo: BnbLogo },
    { name: 'Amoy (Polygon)', logo: PolygonLogo },
    { name: 'Fuji (AVAX)', logo: AvalancheLogo },
];

export const DASHBOARD_CHART_DATA = [
  { name: 'Jan', tvl: 4000, transactions: 2400 },
  { name: 'Fev', tvl: 3000, transactions: 1398 },
  { name: 'Mar', tvl: 5000, transactions: 9800 },
  { name: 'Avr', tvl: 4780, transactions: 3908 },
  { name: 'Mai', tvl: 5890, transactions: 4800 },
  { name: 'Juin', tvl: 6390, transactions: 3800 },
  { name: 'Juil', tvl: 7490, transactions: 4300 },
];

export const RECENT_ACTIVITY = [
    {
        icon: Rocket,
        text: 'Simulation: Déploiement de **AlphaToken** sur Sepolia réussi.',
        time: 'il y a 2 heures',
    },
    {
        icon: CheckCircle2,
        text: 'Fuji: Vote de gouvernance simulé terminé.',
        time: 'il y a 5 heures',
    },
];

export const DAPP_TRANSACTIONS_HISTORY = [
    { txHash: '0x123...abc', method: 'transfer', block: 1234567, age: '2 min ago', from: '0x...a4bC', to: '0x...dEaD', value: '1,000 TEST' },
    { txHash: '0x456...def', method: 'approve', block: 1234560, age: '15 min ago', from: '0x...fG3h', to: '0x...a4bC', value: '500 TEST' },
];

export const DAPP_ANALYTICS_DATA = {
    holderDistribution: [
        { name: 'Top Wallets', value: 450 },
        { name: 'Retail', value: 550 },
    ],
    dailyVolume: [
        { day: 'Lun', volume: 4000 },
        { day: 'Mar', volume: 3000 },
        { day: 'Mer', volume: 2000 },
        { day: 'Jeu', volume: 2780 },
        { day: 'Ven', volume: 1890 },
        { day: 'Sam', volume: 2390 },
        { day: 'Dim', volume: 3490 },
    ],
};

export const TOP_SELLERS_DATA = [
    { rank: 1, avatar: 'PV', name: 'PixelVerse Labs', volume: 210.5, sales: 150, avgSale: 1.40, joined: '2023-01-15' },
    { rank: 2, avatar: 'AC', name: 'AnimChain Test', volume: 188.2, sales: 95, avgSale: 1.98, joined: '2022-11-20' },
];

export const COLLECTION_CATEGORIES = ['Testnet Art', 'Gaming Alpha', 'PFP Trial', 'Sci-Fi Dev'];

export const ALL_COLLECTIONS_DATA = [
    { id: '1', name: 'Odyssey Sepolia', creator: '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B', image: `https://placehold.co/400x300/9b59b6/FFFFFF/png?text=SEP`, floor: 1.2, volume: 250, sales: 1420, chain: 'Sepolia', category: 'Testnet Art' },
    { id: '2', name: 'Amoy Kingdom', creator: '0x1Db3439a222C519ab44bb1144fC28167b4Fa6EE6', image: `https://placehold.co/400x300/00FFFF/000000/png?text=AMOY`, floor: 0.8, volume: 180, sales: 2100, chain: 'Amoy', category: 'Gaming Alpha' },
];

export const NFT_COLLECTION_PAGE_DATA: { [key: string]: any } = {
    '1': {
        id: '1',
        name: 'Odyssey Sepolia',
        creator: '0xAb58...eC9B',
        creatorName: 'CosmoCreator',
        description: 'Testnet limited collection.',
        bannerImage: 'https://placehold.co/1200x300/0f0f0f/9b59b6/png?text=Sepolia+Odyssey',
        logo: `https://placehold.co/400x400/9b59b6/FFFFFF/png?text=SEP`,
        stats: { items: 1000, owners: 450, floor: '1.2 ETH', volume: '250 ETH' },
        nfts: [],
    },
};
