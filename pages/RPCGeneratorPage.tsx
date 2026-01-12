

import React, { useState } from 'react';
import { Rss, Plus, BarChart, Clock, Trash2, Copy, Check } from '../components/icons';
import { BLOCKCHAINS } from '../constants';
import { useAppContext } from '../contexts/AppContext';

interface ApiKey {
    id: string;
    name: string;
    key_preview: string;
    network: string;
    requests: string;
    created: string;
}

const initialApiKeys: ApiKey[] = [
    { id: '1', name: "Frontend DApp", key_preview: "bd_rpc_1a2b3c4d", network: "Polygon", requests: "1.2M", created: "12/05/2024" },
    { id: '2', name: "Backend Server", key_preview: "bd_rpc_5e6f7g8h", network: "Ethereum", requests: "8.5M", created: "01/03/2024" },
    { id: '3', name: "Analytics Script", key_preview: "bd_rpc_9i0j1k2l", network: "BNB Chain", requests: "450k", created: "28/04/2024" },
];

const ApiKeyCard: React.FC<{ apiKey: ApiKey; onDelete: (id: string) => void }> = ({ apiKey, onDelete }) => {
    const { showNotification } = useAppContext();
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        const fullKey = `${apiKey.key_preview}xxxxxxxxxxxx`;
        navigator.clipboard.writeText(fullKey);
        setCopied(true);
        showNotification(`Clé API "${apiKey.name}" copiée !`);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
    <div className="bg-brand-surface p-5 rounded-2xl border border-brand-surface-2">
        <div className="flex justify-between items-start">
            <div>
                <h4 className="font-bold text-white">{apiKey.name}</h4>
                <p className="text-xs font-mono text-brand-text-muted">{apiKey.key_preview}...</p>
            </div>
            <div className="flex items-center gap-2">
                <button onClick={handleCopy} aria-label="Copier la clé API" title="Copier la clé API" className="p-2 hover:bg-brand-surface-2 rounded-md transition-colors">
                    {copied ? <Check className="w-4 h-4 text-brand-secondary" /> : <Copy className="w-4 h-4 text-brand-text-muted"/>}
                </button>
                <button onClick={() => onDelete(apiKey.id)} aria-label="Supprimer la clé API" title="Supprimer la clé API" className="p-2 hover:bg-brand-surface-2 rounded-md transition-colors"><Trash2 className="w-4 h-4 text-brand-primary"/></button>
            </div>
        </div>
        <div className="grid grid-cols-3 gap-4 mt-4 text-sm text-center">
            <div className="bg-brand-surface-2/50 p-2 rounded-md">
                <p className="text-xs text-brand-text-muted">Réseau</p>
                <p className="font-semibold text-white">{apiKey.network}</p>
            </div>
             <div className="bg-brand-surface-2/50 p-2 rounded-md">
                <p className="text-xs text-brand-text-muted">Requêtes (30j)</p>
                <p className="font-semibold text-white">{apiKey.requests}</p>
            </div>
             <div className="bg-brand-surface-2/50 p-2 rounded-md">
                <p className="text-xs text-brand-text-muted">Créé le</p>
                <p className="font-semibold text-white">{apiKey.created}</p>
            </div>
        </div>
    </div>
    );
};


export default function RPCGeneratorPage() {
    const { showNotification } = useAppContext();
    const [apiKeys, setApiKeys] = useState<ApiKey[]>(initialApiKeys);
    const [newProjectName, setNewProjectName] = useState('');
    const [newProjectNetwork, setNewProjectNetwork] = useState(BLOCKCHAINS[0].name);

    const addApiKey = () => {
        if (!newProjectName) {
            showNotification('Veuillez donner un nom à votre projet.', 'error');
            return;
        }
        const newKey: ApiKey = {
            id: new Date().toISOString(),
            name: newProjectName,
            key_preview: `bd_rpc_${Math.random().toString(36).substr(2, 8)}`,
            network: newProjectNetwork,
            requests: "0",
            created: new Date().toLocaleDateString('fr-FR')
        };
        setApiKeys([newKey, ...apiKeys]);
        setNewProjectName('');
        showNotification(`Clé API "${newProjectName}" créée avec succès !`);
    };

    const deleteApiKey = (id: string) => {
        setApiKeys(apiKeys.filter(key => key.id !== id));
        showNotification('Clé API supprimée.');
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">API & <span className="text-brand-primary">RPC Generator</span></h1>
                    <p className="text-lg text-brand-text-muted mt-2">Générez des points d'accès RPC rapides et fiables pour vos applications.</p>
                </div>
            </header>

            <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2 mb-12">
                <h3 className="text-xl font-bold text-white mb-4">Créer un nouveau point d'accès RPC</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                    <div>
                        <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nom du projet</label>
                        <input type="text" placeholder="Ma DApp de Staking" value={newProjectName} onChange={e => setNewProjectName(e.target.value)} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                    </div>
                    <div>
                        <label className="text-sm font-medium text-brand-text-muted mb-2 block">Réseau</label>
                        <select value={newProjectNetwork} onChange={e => setNewProjectNetwork(e.target.value)} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary">
                            {BLOCKCHAINS.map(chain => <option key={chain.name}>{chain.name}</option>)}
                        </select>
                    </div>
                    <div>
                        <button onClick={addApiKey} className="w-full py-2.5 bg-brand-primary text-black font-bold rounded-lg hover:bg-opacity-80 flex items-center justify-center gap-2">
                            <Plus className="w-5 h-5"/> Créer
                        </button>
                    </div>
                </div>
            </div>

            <div>
                <h2 className="text-2xl font-bold text-white mb-6">Mes clés API & RPC</h2>
                <div className="space-y-4">
                    {apiKeys.map(key => <ApiKeyCard key={key.id} apiKey={key} onDelete={deleteApiKey} />)}
                </div>
            </div>
        </div>
    );
}