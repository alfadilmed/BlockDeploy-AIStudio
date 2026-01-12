

import React from 'react';
import { CheckCircle2 } from './icons';

interface ProgressBarProps {
    steps: string[];
    currentStep: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ steps, currentStep }) => {
    return (
        <div className="flex items-center">
            {steps.map((step, index) => (
                <React.Fragment key={step}>
                    <div className="flex flex-col items-center">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 ${currentStep >= index ? 'bg-brand-primary' : 'bg-brand-surface-2 border-2 border-brand-text-muted'}`}>
                           {currentStep > index ? (
                             <CheckCircle2 className="w-5 h-5 text-black" />
                           ) : (
                             <span className={`transition-colors duration-500 ${currentStep === index ? 'text-white animate-pulse' : 'text-brand-text-muted'}`}>{index + 1}</span>
                           )}
                        </div>
                        <p className={`text-xs mt-2 text-center transition-colors duration-500 ${currentStep >= index ? 'text-white' : 'text-brand-text-muted'}`}>{step}</p>
                    </div>
                    {index < steps.length - 1 && (
                        <div className="flex-1 h-1 bg-brand-surface-2 mx-2 relative overflow-hidden">
                            <div className="absolute top-0 left-0 h-full bg-brand-primary transition-transform duration-500 origin-left" style={{ transform: currentStep > index ? 'scaleX(1)' : (currentStep === index ? 'scaleX(0.5)' : 'scaleX(0)') }}></div>
                        </div>
                    )}
                </React.Fragment>
            ))}
        </div>
    );
};

export default ProgressBar;