import React, { useState } from 'react';
import Link from './Link';
import { Copy, Check, LogOut, ExternalLink, CircleDollarSign } from './icons';
import { useAppContext } from '../contexts/AppContext';
import { BLOCKCHAINS } from '../constants';

interface AccountMenuProps {
    address: string;
    balances: { [key: string]: number };
    menuItems: { name: string, href: string }[];
    onDisconnect: () => void;
    onClose: () => void;
}

const TokenIcon: React.FC<{ symbol: string }> = ({ symbol }) => {
    const iconStyle = "w-6 h-6";
    if (symbol === 'ETH') {
        const EthLogo = BLOCKCHAINS.find(b => b.name === 'Ethereum')?.logo;
        return EthLogo ? <EthLogo /> : <CircleDollarSign className={iconStyle} />;
    }
    if (symbol === 'MAT') {
        const MaticLogo = BLOCKCHAINS.find(b => b.name === 'Polygon')?.logo;
        return MaticLogo ? <MaticLogo /> : <CircleDollarSign className={iconStyle} />;
    }
    if (symbol === 'USDC') {
        return <img src="https://cryptologos.cc/logos/usd-coin-usdc-logo.svg?v=032" alt="USDC" className={iconStyle} />;
    }
    return <CircleDollarSign className={iconStyle} />;
};


const AccountMenu: React.FC<AccountMenuProps> = ({ address, balances, menuItems, onDisconnect, onClose }) => {
    const { showNotification } = useAppContext();
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(address);
        setCopied(true);
        showNotification("Adresse du portefeuille copiée !");
        setTimeout(() => setCopied(false), 2000);
    };

    const handleLinkClick = () => {
        onClose();
    };

    return (
        <div className="absolute top-full right-0 mt-3 w-80 animate-fadeIn">
            <div className="bg-gradient-to-b from-brand-surface to-brand-bg/95 backdrop-blur-xl border border-brand-secondary/20 rounded-xl shadow-lg">
                {/* Header */}
                <div className="p-4 border-b border-white/10">
                    <p className="text-xs text-brand-text-muted">Connecté en tant que</p>
                    <div className="flex items-center justify-between gap-2 mt-1">
                        <span className="font-mono text-white truncate">{address}</span>
                        <div className="flex items-center">
                            <button onClick={handleCopy} title="Copier l'adresse" className="p-1 text-brand-text-muted hover:text-white transition-colors">
                                {copied ? <Check className="w-4 h-4 text-brand-secondary" /> : <Copy className="w-4 h-4" />}
                            </button>
                             <a href={`https://etherscan.io/address/${address}`} target="_blank" rel="noopener noreferrer" title="Voir sur Etherscan" className="p-1 text-brand-text-muted hover:text-white transition-colors">
                                <ExternalLink className="w-4 h-4"/>
                            </a>
                        </div>
                    </div>
                </div>

                {/* Balances */}
                <div className="p-4 border-b border-white/10">
                    <h3 className="font-semibold text-white mb-3">Soldes</h3>
                    <ul className="space-y-3">
                        {Object.entries(balances).map(([symbol, amount]) => (
                            <li key={symbol} className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <TokenIcon symbol={symbol} />
                                    <span className="font-semibold text-white">{symbol}</span>
                                </div>
                                <span className="font-mono text-brand-text">
                                    {/* Fix: The type of `amount` from Object.entries can be inferred as `unknown`. Casting to `number` is safe here due to the `balances` prop type. */}
                                    {new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 4 }).format(amount as number)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Navigation */}
                <nav className="p-2">
                    {menuItems.map(item => (
                        <Link
                            key={item.name}
                            href={item.href}
                            onClick={handleLinkClick}
                            className="block w-full text-left px-3 py-2.5 text-sm text-brand-text hover:bg-white/5 hover:text-white rounded-md transition-colors duration-200"
                        >
                            {item.name}
                        </Link>
                    ))}
                </nav>

                {/* Disconnect */}
                <div className="p-2 mt-1 border-t border-white/10">
                    <button
                        onClick={onDisconnect}
                        className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 rounded-md transition-colors duration-200"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Déconnexion</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AccountMenu;