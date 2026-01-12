
import React from 'react';
import { X } from './icons';

interface NotificationProps {
    show: boolean;
    message: string;
    icon: React.ReactNode;
    onClose: () => void;
}

const Notification: React.FC<NotificationProps> = ({ show, message, icon, onClose }) => {
    if (!show) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[100] animate-fadeIn">
            <div className="relative group">
                {/* Glow effect */}
                <div className="absolute -inset-0.5 bg-gradient-to-r from-brand-primary/50 to-brand-secondary/50 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
                
                <div className="relative flex items-center gap-4 bg-brand-surface border border-white/10 rounded-2xl shadow-2xl p-4 min-w-[320px] max-w-md">
                    <div className="flex-shrink-0 w-10 h-10 bg-brand-bg rounded-xl flex items-center justify-center border border-white/5 shadow-inner">
                        {icon}
                    </div>
                    <div className="flex-1">
                        <p className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted mb-1">Sentinel Update</p>
                        <p className="text-xs font-bold text-white leading-relaxed">{message}</p>
                    </div>
                    <button 
                        onClick={onClose} 
                        className="p-2 rounded-lg hover:bg-white/5 text-brand-text-muted hover:text-white transition-colors"
                        aria-label="Fermer"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Notification;
