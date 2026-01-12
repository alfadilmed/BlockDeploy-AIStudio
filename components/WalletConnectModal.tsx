
import React from 'react';
import { X, Loader } from './icons';
import { WALLETS } from '../constants';
import { useAppContext } from '../contexts/AppContext';

interface WalletConnectModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const WalletConnectModal: React.FC<WalletConnectModalProps> = ({ isOpen, onClose }) => {
    const { connectWallet, isConnectingWallet } = useAppContext();
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center animate-fadeIn overflow-y-auto p-4" onClick={onClose}>
            <div className="bg-brand-surface w-full max-w-md rounded-2xl shadow-2xl border border-brand-surface-2 p-6 m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-white">Connecter un Wallet</h2>
                    <button onClick={onClose} disabled={isConnectingWallet} className="p-1 rounded-full hover:bg-brand-surface-2 disabled:opacity-30" aria-label="Fermer la modale">
                        <X className="w-6 h-6 text-brand-text-muted" />
                    </button>
                </div>
                
                {isConnectingWallet ? (
                    <div className="py-12 flex flex-col items-center justify-center space-y-4 animate-fadeIn">
                        <div className="relative">
                             <Loader className="w-12 h-12 text-brand-primary animate-spin" />
                             <div className="absolute inset-0 bg-brand-primary/20 blur-xl rounded-full"></div>
                        </div>
                        <p className="text-white font-bold text-lg">Approbation en cours...</p>
                        <p className="text-brand-text-muted text-sm text-center">Veuillez confirmer la connexion dans votre extension de portefeuille.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {WALLETS.map(wallet => (
                            <button 
                                key={wallet.name} 
                                onClick={connectWallet}
                                className="w-full flex items-center gap-4 p-4 bg-brand-surface-2 rounded-xl hover:border-brand-primary border border-transparent transition-all duration-300 group hover:shadow-glow-primary/20">
                                <div className="group-hover:scale-110 transition-transform duration-300">
                                    <wallet.icon />
                                </div>
                                <span className="text-lg font-semibold text-white">{wallet.name}</span>
                            </button>
                        ))}
                    </div>
                )}
                
                <p className="mt-6 text-xs text-brand-text-muted text-center">
                    En connectant votre portefeuille, vous acceptez nos conditions d'utilisation et notre politique de confidentialité.
                </p>
            </div>
        </div>
    );
};

export default WalletConnectModal;
