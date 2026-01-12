

import React from 'react';
import { WalletIcon, Code, Settings, Copy } from '../components/icons';
import CodeViewer from '../components/CodeViewer';
import { useAppContext } from '../contexts/AppContext';

const codeSnippet = {
    "import": "import { BlockDeployWalletConnect } from '@blockdeploy/sdk';",
    "initialize": "const connector = new BlockDeployWalletConnect({ projectId: 'YOUR_PROJECT_ID' });",
    "connect": "async function connect() {\n  const session = await connector.connect();\n  const address = session.getAddress();\n  // Your logic here\n}"
};

export default function WalletConnectPage() {
    const { showNotification } = useAppContext();
    const fullCodeSnippet = `${codeSnippet.import}\n\n${codeSnippet.initialize}\n\n${codeSnippet.connect}`;


    const handleGetId = () => {
        const fakeId = `proj_${Math.random().toString(36).substr(2, 9)}`;
        navigator.clipboard.writeText(fakeId);
        showNotification(`ID de projet ${fakeId} généré et copié dans le presse-papiers !`, 'success');
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-12">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Intégration <span className="text-brand-primary">Wallet</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Intégrez une solution de connexion par portefeuille à votre DApp en quelques minutes.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div className="space-y-8">
                    <h2 className="text-3xl font-bold text-white">Intégration Simplifiée</h2>
                    <p className="text-brand-text">Notre SDK abstrait la complexité de WalletConnect et d'autres fournisseurs pour vous offrir une expérience d'intégration fluide. Copiez-collez le code, ajoutez votre ID de projet et c'est tout.</p>
                    
                    <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-3"><Code /> Code d'intégration</h3>
                        <CodeViewer code={fullCodeSnippet} language="typescript" />
                    </div>

                    <button onClick={handleGetId} className="w-full px-6 py-3 bg-brand-primary text-black font-bold rounded-xl shadow-lg hover:shadow-glow-primary transition-all">
                        Obtenir mon ID de projet
                    </button>
                </div>

                <div className="space-y-8">
                    <h2 className="text-3xl font-bold text-white">Personnalisation</h2>
                     <div className="bg-brand-surface p-6 rounded-2xl border border-brand-surface-2">
                        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3"><Settings /> Options de la modale</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Thème de la modale</label>
                                <select className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary">
                                    <option>Sombre (par défaut)</option>
                                    <option>Clair</option>
                                    <option>Automatique (système)</option>
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium text-brand-text-muted mb-2 block">Couleur d'accentuation</label>
                                <input type="color" defaultValue="#ED4747" className="w-full h-12 bg-brand-bg border border-brand-surface-2 rounded-lg cursor-pointer" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}