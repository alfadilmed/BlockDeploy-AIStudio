import React, { useState } from 'react';
import { Copy, CheckCircle2, Download } from './icons';

interface CodeViewerProps {
    code: string;
    language?: 'json' | 'solidity' | 'typescript';
    fileName?: string;
}

const CodeViewer: React.FC<CodeViewerProps> = ({ code, language = 'json', fileName = 'code' }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleDownload = () => {
        const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        const extension = language === 'solidity' ? 'sol' : language === 'typescript' ? 'ts' : language;
        a.download = `${fileName}.${extension}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="bg-brand-bg rounded-lg border border-brand-surface-2 relative group">
            <div className="absolute top-2 right-2 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                 <button
                    onClick={handleDownload}
                    className="p-1.5 rounded-md bg-brand-surface-2 hover:bg-brand-surface text-brand-text-muted hover:text-white transition-colors"
                    aria-label="Télécharger le code"
                    title="Télécharger le code"
                >
                    <Download className="w-4 h-4" />
                </button>
                <button
                    onClick={handleCopy}
                    className="p-1.5 rounded-md bg-brand-surface-2 hover:bg-brand-surface text-brand-text-muted hover:text-white transition-colors"
                    aria-label={copied ? 'Code copié' : 'Copier le code'}
                    title={copied ? 'Code copié' : 'Copier le code'}
                >
                    {copied ? <CheckCircle2 className="w-4 h-4 text-brand-secondary" /> : <Copy className="w-4 h-4" />}
                </button>
            </div>
            <pre className="p-4 text-xs text-brand-text-muted overflow-x-auto h-full">
                <code className={`language-${language}`}>{code}</code>
            </pre>
        </div>
    );
};

export default CodeViewer;