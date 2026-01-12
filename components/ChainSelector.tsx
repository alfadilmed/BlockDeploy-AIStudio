import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from './icons';
import { BLOCKCHAINS } from '../constants';
import { useAppContext } from '../contexts/AppContext';

const ChainSelector: React.FC = () => {
    const { activeNetwork, setActiveNetwork, showNotification } = useAppContext();
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    const selectedChain = BLOCKCHAINS.find(c => c.name === activeNetwork) || BLOCKCHAINS[0];

    const handleSelect = (chainName: string) => {
        if (chainName !== activeNetwork) {
            setActiveNetwork(chainName);
            showNotification(`Pipeline commuté sur ${chainName}`, 'success');
        }
        setIsOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={dropdownRef}>
            <label className="text-[10px] font-black uppercase text-brand-text-muted mb-2 block tracking-widest ml-1">
                Infrastructure Cible
            </label>
            <button 
                onClick={() => setIsOpen(!isOpen)} 
                className="w-full flex items-center justify-between bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-white focus:border-brand-primary transition-all shadow-inner hover:border-white/20"
            >
                <div className="flex items-center gap-3">
                    <div className="w-6 h-6 flex items-center justify-center">
                        <selectedChain.logo />
                    </div>
                    <span className="text-sm font-bold">{selectedChain.name}</span>
                </div>
                <ChevronDown className={`w-4 h-4 text-brand-text-muted transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            
            {isOpen && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-brand-surface rounded-xl shadow-2xl border border-white/10 z-50 overflow-hidden animate-fadeIn backdrop-blur-xl">
                    <div className="p-2 space-y-1">
                        {BLOCKCHAINS.map(chain => (
                            <button 
                                key={chain.name} 
                                onClick={() => handleSelect(chain.name)} 
                                className={`w-full flex items-center justify-between p-3 rounded-lg transition-all ${activeNetwork === chain.name ? 'bg-brand-primary/10 text-brand-primary' : 'text-brand-text-muted hover:bg-white/5 hover:text-white'}`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 flex items-center justify-center">
                                        <chain.logo />
                                    </div>
                                    <span className="text-xs font-bold">{chain.name}</span>
                                </div>
                                {activeNetwork === chain.name && <Check className="w-4 h-4" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChainSelector;