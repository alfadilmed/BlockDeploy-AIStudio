import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import Notification from '../components/Notification';
import { CheckCircle2, XCircle } from '../components/icons';
import { DUMMY_DAPPS, DUMMY_PROJECTS } from '../constants';
import type { DApp, Project } from '../types';

type AppTheme = 'dark' | 'light' | 'contrast';

interface NotificationState {
    show: boolean;
    message: string;
    icon: React.ReactNode;
}

interface WalletBalances {
    [key: string]: number;
}

interface AppContextType {
    showNotification: (message: string, type?: 'success' | 'error') => void;
    isWalletConnected: boolean;
    isConnectingWallet: boolean;
    walletAddress: string | null;
    walletBalances: WalletBalances | null;
    connectWallet: () => Promise<void>;
    disconnectWallet: () => void;
    isWalletModalOpen: boolean;
    setWalletModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
    theme: AppTheme;
    setTheme: (t: AppTheme) => void;
    accentColor: string;
    setAccentColor: (c: string) => void;
    // Registry State
    dapps: DApp[];
    projects: Project[];
    addDApp: (dapp: DApp) => void;
    updateDApp: (id: string, updates: Partial<DApp>) => void;
    addProject: (project: Project) => void;
    activeNetwork: string;
    setActiveNetwork: (n: string) => void;
}

const ACCENT_PRESETS: Record<string, string> = {
    '#ED4747': 'rgba(237, 71, 71, 0.3)',
    '#00F0FF': 'rgba(0, 240, 255, 0.3)',
    '#4ade80': 'rgba(74, 222, 128, 0.3)',
    '#9b59b6': 'rgba(155, 89, 182, 0.3)',
    '#f1c40f': 'rgba(241, 196, 15, 0.3)',
};

const THEME_CONFIGS: Record<AppTheme, Record<string, string>> = {
    dark: {
        '--brand-bg': '#020617',
        '--brand-surface': '#0F172A',
        '--brand-surface-2': '#1E293B',
        '--brand-text': '#F8FAFC',
        '--brand-text-muted': '#94A3B8',
    },
    light: {
        '--brand-bg': '#F1F5F9',
        '--brand-surface': '#FFFFFF',
        '--brand-surface-2': '#E2E8F0',
        '--brand-text': '#0F172A',
        '--brand-text-muted': '#475569',
    },
    contrast: {
        '--brand-bg': '#000000',
        '--brand-surface': '#111111',
        '--brand-surface-2': '#333333',
        '--brand-text': '#FFFFFF',
        '--brand-text-muted': '#CCCCCC',
    }
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [notification, setNotification] = useState<NotificationState>({ show: false, message: '', icon: null });
    const [isWalletConnected, setIsWalletConnected] = useState(false);
    const [isConnectingWallet, setIsConnectingWallet] = useState(false);
    const [walletAddress, setWalletAddress] = useState<string | null>(null);
    const [walletBalances, setWalletBalances] = useState<WalletBalances | null>(null);
    const [isWalletModalOpen, setWalletModalOpen] = useState(false);
    
    // Persistent State for activeNetwork
    const [activeNetwork, setActiveNetworkState] = useState(() => localStorage.getItem('bd_active_network') || 'Sepolia (ETH)');

    // Persistent State
    const [dapps, setDapps] = useState<DApp[]>([]);
    const [projects, setProjects] = useState<Project[]>([]);

    // Theme & Accent State
    const [theme, setThemeState] = useState<AppTheme>(() => (localStorage.getItem('bd_theme') as AppTheme) || 'dark');
    const [accentColor, setAccentColorState] = useState(() => localStorage.getItem('bd_accent') || '#ED4747');

    // Restoration state on mount
    useEffect(() => {
        const hasAuth = localStorage.getItem('bd_authenticated') === 'true';
        const savedWallet = localStorage.getItem('bd_wallet');
        
        // Load DApps and Projects from storage or default
        const storedDapps = localStorage.getItem('bd_registry_dapps');
        const storedProjects = localStorage.getItem('bd_registry_projects');
        
        setDapps(storedDapps ? JSON.parse(storedDapps) : DUMMY_DAPPS);
        setProjects(storedProjects ? JSON.parse(storedProjects) : DUMMY_PROJECTS);

        if (hasAuth && savedWallet) {
            setIsWalletConnected(true);
            setWalletAddress(savedWallet);
            setWalletBalances({
                tETH: 15.24,
                tMATIC: 450.8,
                tUSDC: 25000
            });
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('bd_registry_dapps', JSON.stringify(dapps));
    }, [dapps]);

    useEffect(() => {
        localStorage.setItem('bd_registry_projects', JSON.stringify(projects));
    }, [projects]);

    useEffect(() => {
        const root = document.documentElement;
        const config = THEME_CONFIGS[theme];
        Object.entries(config).forEach(([prop, val]) => {
            root.style.setProperty(prop, val as string);
        });

        root.style.setProperty('--brand-primary', accentColor);
        root.style.setProperty('--brand-primary-glow', (ACCENT_PRESETS[accentColor] || 'rgba(237, 71, 71, 0.3)') as string);
        
        localStorage.setItem('bd_theme', theme);
        localStorage.setItem('bd_accent', accentColor);
    }, [theme, accentColor]);

    const setTheme = (t: AppTheme) => setThemeState(t);
    const setAccentColor = (c: string) => setAccentColorState(c);
    
    const setActiveNetwork = (n: string) => {
        setActiveNetworkState(n);
        localStorage.setItem('bd_active_network', n);
    };

    const showNotification = (message: string, type: 'success' | 'error' = 'success') => {
        const icon = type === 'success' 
            ? <CheckCircle2 className="w-6 h-6 text-green-400" />
            : <XCircle className="w-6 h-6 text-brand-primary" />;
        
        setNotification({ show: true, message, icon });
        setTimeout(() => setNotification(prev => ({ ...prev, show: false })), 3000);
    };
    
    const handleCloseNotification = () => {
        setNotification(prev => ({ ...prev, show: false }));
    }

    const connectWallet = async () => {
        setIsConnectingWallet(true);
        try {
            const ethereum = (window as any).ethereum;
            let finalAddress = '0xAb5801a7D398351b8bE11C439e05C5B3259aeC9B'; 

            if (ethereum) {
                const accounts = await ethereum.request({ method: 'eth_requestAccounts' });
                finalAddress = accounts[0];
            } else {
                await new Promise(resolve => setTimeout(resolve, 1200));
            }

            setIsWalletConnected(true);
            setWalletAddress(finalAddress);
            setWalletBalances({
                tETH: 15.24,
                tMATIC: 450.8,
                tUSDC: 25000
            });

            localStorage.setItem('bd_authenticated', 'true');
            localStorage.setItem('bd_wallet', finalAddress);
            localStorage.setItem('bd_last_wallet', finalAddress);

            setWalletModalOpen(false);
            showNotification(`Connecté à l'infrastructure Testnet: ${activeNetwork}`, 'success');
        } catch (e) {
            console.error(e);
            showNotification('Échec de la connexion au portefeuille.', 'error');
        } finally {
            setIsConnectingWallet(false);
        }
    };

    const disconnectWallet = () => {
        setIsWalletConnected(false);
        setWalletAddress(null);
        setWalletBalances(null);
        localStorage.removeItem('bd_authenticated');
        localStorage.removeItem('bd_wallet');
        // Ne pas supprimer bd_last_wallet pour permettre la mémorisation au retour
        document.cookie = "bd_session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
        showNotification('Déconnexion du réseau Testnet.');
        window.location.reload();
    };

    const addDApp = (dapp: DApp) => setDapps(prev => [dapp, ...prev]);
    
    const updateDApp = (id: string, updates: Partial<DApp>) => {
        setDapps(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
    };

    const addProject = (project: Project) => setProjects(prev => [project, ...prev]);

    return (
        <AppContext.Provider value={{ 
            showNotification, 
            isWalletConnected, 
            isConnectingWallet,
            walletAddress,
            walletBalances,
            connectWallet, 
            disconnectWallet, 
            isWalletModalOpen, 
            setWalletModalOpen,
            theme,
            setTheme,
            accentColor,
            setAccentColor,
            dapps,
            projects,
            addDApp,
            updateDApp,
            addProject,
            activeNetwork,
            setActiveNetwork
        }}>
            {children}
            <Notification
                show={notification.show}
                message={notification.message}
                icon={notification.icon}
                onClose={handleCloseNotification}
            />
        </AppContext.Provider>
    );
};

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
};