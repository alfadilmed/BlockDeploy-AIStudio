
import React, { useState, useEffect, useRef } from 'react';
import { FlaskConical, Play, Terminal, Zap, Bot, Loader, AlertTriangle, CheckCircle2, Bug, ZapOff, Code } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import { GoogleGenAI } from "@google/genai";

const sampleCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MyToken is ERC20 {
    constructor() ERC20("My Test Token", "MTT") {
        _mint(msg.sender, 1000 * 10**18);
    }
}
`;

export default function TestnetSandboxPage() {
    const { showNotification } = useAppContext();
    const [code, setCode] = useState(sampleCode);
    const [isCompiling, setIsCompiling] = useState(false);
    const [logs, setLogs] = useState<{msg: string, type: 'info' | 'error' | 'success'}[]>([
        { msg: "Prêt pour la compilation...", type: 'info' }
    ]);
    const [aiDiagnostic, setAiDiagnostic] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const logsEndRef = useRef<HTMLDivElement>(null);

    const addLog = (msg: string, type: 'info' | 'error' | 'success' = 'info') => {
        setLogs(prev => [...prev, { msg, type }]);
    };

    const handleDeploy = () => {
        setIsCompiling(true);
        addLog("Démarrage de la compilation...", 'info');
        
        // Simulation d'un processus de compilation
        setTimeout(() => {
            const hasError = code.includes("error") || Math.random() > 0.8;
            if (hasError) {
                addLog("Erreur de compilation: ParserError: Expected ';' but got '}'", 'error');
                addLog("Analyse du diagnostic par l'IA...", 'info');
                handleAiFix();
            } else {
                addLog("Compilation réussie ! (Solc v0.8.20)", 'success');
                addLog("Déploiement sur Sepolia en cours...", 'info');
                setTimeout(() => {
                    addLog("Contrat déployé à: 0x" + Math.random().toString(16).slice(2, 42), 'success');
                }, 1000);
            }
            setIsCompiling(false);
        }, 1500);
    };

    const handleAiFix = async () => {
        if (!process.env.API_KEY) return;
        setIsAnalyzing(true);
        try {
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
            const prompt = `Le code Solidity suivant a échoué à la compilation. Identifie l'erreur et propose une version corrigée. Réponds avec une brève explication suivie du code corrigé.\n\nCODE:\n${code}`;
            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: prompt
            });
            setAiDiagnostic(response.text);
        } catch (e) {
            console.error(e);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const applyAiFix = () => {
        if (!aiDiagnostic) return;
        const codeMatch = aiDiagnostic.match(/```solidity\n([\s\S]*?)\n```/);
        if (codeMatch) {
            setCode(codeMatch[1]);
            setAiDiagnostic(null);
            addLog("Correction IA appliquée à l'éditeur.", 'success');
        }
    };

    return (
        <div className="animate-fadeIn">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Sandbox <span className="text-brand-primary">Testnet</span></h1>
                    <p className="text-lg text-brand-text-muted mt-2">Éditeur pro avec diagnostic IA en temps réel.</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={() => addLog("Faucet: 0.5 ETH reçus.", 'success')} className="px-4 py-2 bg-brand-secondary/20 text-brand-secondary rounded-xl border border-brand-secondary/30 flex items-center gap-2 hover:bg-brand-secondary/30 transition-all">
                        <Zap className="w-4 h-4"/> Faucet
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[75vh]">
                {/* Editor Area */}
                <div className="lg:col-span-8 flex flex-col bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden shadow-2xl">
                    <div className="flex items-center justify-between px-4 py-2 bg-brand-surface-2/50 border-b border-brand-surface-2">
                        <div className="flex items-center gap-4">
                            <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                                <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                                <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                            </div>
                            <span className="text-xs font-mono text-brand-text-muted">Contract.sol</span>
                        </div>
                        <div className="flex gap-2">
                             <button onClick={handleDeploy} disabled={isCompiling} className="px-4 py-1.5 bg-brand-primary text-black font-bold rounded-lg text-xs flex items-center gap-2 hover:shadow-glow-primary transition-all disabled:opacity-50">
                                {isCompiling ? <Loader className="w-3 h-3 animate-spin"/> : <Play className="w-3 h-3"/>} Exécuter
                            </button>
                        </div>
                    </div>
                    <textarea
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        className="flex-1 p-6 font-mono text-sm bg-transparent text-brand-text focus:outline-none resize-none scrollbar-hide"
                        spellCheck={false}
                    />
                </div>

                {/* Console & Diagnostics Area */}
                <div className="lg:col-span-4 flex flex-col gap-6 h-full">
                    {/* Real-time Console */}
                    <div className="flex-1 bg-black rounded-2xl border border-white/5 overflow-hidden flex flex-col font-mono text-xs">
                        <div className="bg-brand-surface-2/30 px-3 py-2 text-brand-text-muted border-b border-white/5 flex items-center gap-2">
                            <Terminal className="w-3 h-3"/> CONSOLE DÉBOGAGE
                        </div>
                        <div className="flex-1 p-4 overflow-y-auto space-y-2 custom-scrollbar">
                            {logs.map((log, i) => (
                                <div key={i} className={`flex gap-2 ${log.type === 'error' ? 'text-red-400' : log.type === 'success' ? 'text-green-400' : 'text-brand-text-muted'}`}>
                                    <span className="opacity-30">[{new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'})}]</span>
                                    <span>{log.type === 'error' ? '✖' : log.type === 'success' ? '✔' : '>'}</span>
                                    <span className="flex-1">{log.msg}</span>
                                </div>
                            ))}
                            <div ref={logsEndRef} />
                        </div>
                    </div>

                    {/* AI Diagnostic Card */}
                    <div className={`transition-all duration-500 overflow-hidden ${aiDiagnostic || isAnalyzing ? 'h-1/2 opacity-100' : 'h-0 opacity-0'}`}>
                        <div className="bg-brand-surface border border-brand-primary/30 rounded-2xl h-full flex flex-col">
                            <div className="p-3 border-b border-brand-primary/20 flex items-center justify-between bg-brand-primary/5">
                                <div className="flex items-center gap-2 text-brand-primary font-bold text-xs uppercase tracking-widest">
                                    <Bot className="w-4 h-4" /> Analyse IA en cours
                                </div>
                                {aiDiagnostic && (
                                    <button onClick={applyAiFix} className="px-2 py-1 bg-brand-primary text-black text-[10px] font-black rounded hover:bg-white transition-colors">
                                        APPLIQUER FIX
                                    </button>
                                )}
                            </div>
                            <div className="flex-1 p-4 overflow-y-auto custom-scrollbar text-sm text-brand-text-muted italic leading-relaxed">
                                {isAnalyzing ? (
                                    <div className="flex flex-col items-center justify-center h-full gap-3 opacity-50">
                                        <Loader className="w-6 h-6 animate-spin text-brand-primary"/>
                                        <p>L'IA examine l'Abstract Syntax Tree...</p>
                                    </div>
                                ) : (
                                    <div className="whitespace-pre-wrap font-sans">
                                        {aiDiagnostic}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
