
import React, { useState, useEffect } from 'react';
import { useRouter } from '../routing';
import { Search, ArrowRight, Command, Rocket, Coins, WalletIcon, FileText, Settings, Shield } from './icons';
import { useAppContext } from '../contexts/AppContext';

const CommandPalette: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const { navigate } = useRouter();
    const { connectWallet, isWalletConnected } = useAppContext();

    // Toggle on Ctrl+K or Cmd+K
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen(prev => !prev);
            }
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const actions = [
        { id: 'create-token', title: 'Créer un Token', icon: Coins, action: () => navigate('/CreateTokenPage') },
        { id: 'audit', title: 'Auditer un Contrat', icon: Shield, action: () => navigate('/AuditorPage') },
        { id: 'dashboard', title: 'Aller au Dashboard', icon: FileText, action: () => navigate('/') },
        { id: 'settings', title: 'Paramètres', icon: Settings, action: () => navigate('/SettingsPage') },
        { 
            id: 'connect', 
            title: isWalletConnected ? 'Wallet Connecté' : 'Connecter Wallet', 
            icon: WalletIcon, 
            action: () => !isWalletConnected && connectWallet() 
        },
        { id: 'deployments', title: 'Historique des déploiements', icon: Rocket, action: () => navigate('/DeploymentHistoryPage') },
    ];

    const filteredActions = actions.filter(action => 
        action.title.toLowerCase().includes(query.toLowerCase())
    );

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-start justify-center pt-[15vh] animate-fadeIn" onClick={() => setIsOpen(false)}>
            <div className="w-full max-w-xl bg-brand-surface border border-brand-surface-2 rounded-xl shadow-2xl overflow-hidden transform transition-all" onClick={e => e.stopPropagation()}>
                <div className="flex items-center border-b border-brand-surface-2 px-4 py-3">
                    <Search className="w-5 h-5 text-brand-text-muted mr-3" />
                    <input 
                        type="text" 
                        className="flex-1 bg-transparent border-none text-white placeholder-brand-text-muted focus:outline-none text-lg"
                        placeholder="Tapez une commande ou recherchez..."
                        autoFocus
                        value={query}
                        onChange={e => setQuery(e.target.value)}
                    />
                    <div className="px-2 py-1 bg-brand-surface-2 rounded text-xs text-brand-text-muted font-mono border border-brand-surface-2">ESC</div>
                </div>
                <div className="max-h-[60vh] overflow-y-auto p-2">
                    {filteredActions.length > 0 ? (
                        <div className="space-y-1">
                            {filteredActions.map(action => (
                                <button 
                                    key={action.id}
                                    onClick={() => {
                                        action.action();
                                        setIsOpen(false);
                                        setQuery('');
                                    }}
                                    className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-brand-primary/10 hover:text-brand-primary text-brand-text group transition-colors"
                                >
                                    <div className="flex items-center gap-3">
                                        <action.icon className="w-5 h-5 text-brand-text-muted group-hover:text-brand-primary transition-colors" />
                                        <span className="font-medium">{action.title}</span>
                                    </div>
                                    <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div className="p-4 text-center text-brand-text-muted">
                            Aucun résultat trouvé.
                        </div>
                    )}
                </div>
                <div className="bg-brand-surface-2/50 px-4 py-2 text-xs text-brand-text-muted flex justify-between">
                    <span>Navigation rapide</span>
                    <div className="flex items-center gap-2">
                        <span>Sélectionner</span>
                        <kbd className="font-mono bg-brand-surface px-1 rounded">↵</kbd>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CommandPalette;
