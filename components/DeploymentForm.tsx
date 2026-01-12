

import React, { useState } from 'react';
import ChainSelector from './ChainSelector';
import ProgressBar from './ProgressBar';
import CodeViewer from './CodeViewer';

const DeploymentForm: React.FC = () => {
    const [name, setName] = useState('MySuperToken');
    const [symbol, setSymbol] = useState('MST');
    const [supply, setSupply] = useState(1000000);
    const [showPreview, setShowPreview] = useState(false);
    
    const deploymentSteps = ['Préparation', 'Signature', 'Confirmation', 'Résultat'];
    const [currentStep, setCurrentStep] = useState(-1);

    const handleDeployClick = () => {
        setCurrentStep(0);
        const interval = setInterval(() => {
            setCurrentStep(prev => {
                if (prev >= deploymentSteps.length -1) {
                    clearInterval(interval);
                    // In a real app, a global notification/toast system would be used here.
                    // For now, we just reset the state.
                    setTimeout(() => setCurrentStep(-1), 2000);
                    return prev;
                }
                return prev + 1;
            })
        }, 1500);
    }
    
    const generatedJson = {
        contractType: "ICO_ERC20",
        tokenName: name,
        tokenSymbol: symbol,
        totalSupply: supply,
        owner: "0x... (from connected wallet)",
        features: ["burnable", "pausable"]
    }

    return (
        <div className="bg-brand-surface p-6 rounded-lg border border-brand-surface-2 space-y-6">
            <h3 className="text-xl font-bold text-white">ICO Builder</h3>
            <div className="space-y-4">
                <ChainSelector />
                <div>
                    <label className="text-sm font-medium text-brand-text-muted mb-2 block">Nom du Token</label>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                </div>
                 <div>
                    <label className="text-sm font-medium text-brand-text-muted mb-2 block">Symbole</label>
                    <input type="text" value={symbol} onChange={e => setSymbol(e.target.value)} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                </div>
                 <div>
                    <label className="text-sm font-medium text-brand-text-muted mb-2 block">Total Supply</label>
                    <input type="number" value={supply} onChange={e => setSupply(Number(e.target.value))} className="w-full bg-brand-bg border border-brand-surface-2 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-brand-primary" />
                </div>
            </div>

            {showPreview && <CodeViewer code={JSON.stringify(generatedJson, null, 2)} language="json" fileName="deployment-config" />}
            
            {currentStep > -1 && (
                <div className="pt-4">
                     <ProgressBar steps={deploymentSteps} currentStep={currentStep} />
                </div>
            )}

            <div className="flex items-center gap-4 pt-4">
                <button onClick={() => setShowPreview(!showPreview)} className="flex-1 px-5 py-2.5 text-sm font-semibold text-white bg-brand-surface-2 hover:bg-brand-secondary/20 rounded-lg transition-colors duration-300">
                    {showPreview ? 'Cacher l\'aperçu' : 'Aperçu JSON'}
                </button>
                 <button onClick={handleDeployClick} className="flex-1 px-5 py-2.5 text-sm font-semibold text-white bg-brand-secondary hover:bg-opacity-80 rounded-lg transition-all duration-300 shadow-glow-secondary hover:shadow-none disabled:bg-gray-600 disabled:shadow-none disabled:cursor-not-allowed" disabled={currentStep > -1}>
                    Déployer
                </button>
            </div>
        </div>
    );
};

export default DeploymentForm;