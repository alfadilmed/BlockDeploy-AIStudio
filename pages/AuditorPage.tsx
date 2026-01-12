
import React, { useState } from 'react';
import { Bot, Search, ShieldCheck, Zap, FileWarning, CheckCircle2, Loader, Code, Terminal, AlertTriangle, Bug } from '../components/icons';
import { useAppContext } from '../contexts/AppContext';
import { GoogleGenAI, Type } from "@google/genai";

interface AuditResult {
    securityScore: number;
    gasEfficiency: string;
    vulnerabilities: {
        level: 'Critical' | 'High' | 'Medium' | 'Low';
        title: string;
        description: string;
    }[];
    summary: string;
}

const ReportItem: React.FC<{ icon: React.ElementType, title: string, value: string, color: string }> = ({ icon: Icon, title, value, color }) => (
    <div className="bg-brand-surface-2/50 p-4 rounded-xl flex items-center gap-4 border border-white/5 transition-all hover:border-brand-primary/20">
        <Icon className={`w-10 h-10 ${color}`} />
        <div>
            <p className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest">{title}</p>
            <p className="text-2xl font-mono font-bold text-white leading-none mt-1">{value}</p>
        </div>
    </div>
);

const VulnerabilityCard: React.FC<{ level: 'Critical' | 'High' | 'Medium' | 'Low', title: string, text: string }> = ({ level, title, text }) => {
    const colors = { Critical: 'text-brand-primary', High: 'text-brand-primary', Medium: 'text-brand-secondary', Low: 'text-brand-secondary' };
    const borderColor = { Critical: 'border-brand-primary', High: 'border-brand-primary', Medium: 'border-brand-secondary', Low: 'border-brand-secondary' };
    const iconColors = { Critical: 'bg-brand-primary/20', High: 'bg-brand-primary/10', Medium: 'bg-brand-secondary/20', Low: 'bg-brand-secondary/10' };

    return (
        <div className={`flex items-start gap-4 p-4 border-l-4 ${borderColor[level]} rounded-r-2xl bg-brand-bg/50 border border-white/5 transition-all hover:translate-x-1`}>
            <div className={`p-2 rounded-lg ${iconColors[level]}`}>
                <AlertTriangle className={`w-5 h-5 ${colors[level]}`} />
            </div>
            <div className="flex-1">
                <div className="flex justify-between items-center mb-1">
                    <h5 className="font-bold text-white text-sm">{title}</h5>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${colors[level]}`}>{level}</span>
                </div>
                <p className="text-xs text-brand-text-muted leading-relaxed">{text}</p>
            </div>
        </div>
    )
};

export default function AuditorPage() {
    const { showNotification } = useAppContext();
    const [contractCode, setContractCode] = useState('');
    const [isAuditing, setIsAuditing] = useState(false);
    const [result, setResult] = useState<AuditResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleAudit = async () => {
        if (!contractCode.trim()) {
            showNotification('Veuillez entrer le code source du contrat.', 'error');
            return;
        }

        if (!process.env.API_KEY) {
            setError("Clé API Sentinel non configurée.");
            return;
        }

        setIsAuditing(true);
        setError(null);
        setResult(null);

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            
            const schema = {
                type: Type.OBJECT,
                properties: {
                    securityScore: { type: Type.NUMBER, description: "Score de 0 à 100" },
                    gasEfficiency: { type: Type.STRING, description: "Grade de A+ à F" },
                    vulnerabilities: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                level: { type: Type.STRING, enum: ['Critical', 'High', 'Medium', 'Low'] },
                                title: { type: Type.STRING },
                                description: { type: Type.STRING }
                            },
                            required: ["level", "title", "description"]
                        }
                    },
                    summary: { type: Type.STRING, description: "Résumé exécutif en français" }
                },
                required: ["securityScore", "gasEfficiency", "vulnerabilities", "summary"]
            };

            const response = await ai.models.generateContent({
                model: 'gemini-3-flash-preview',
                contents: `Audite ce contrat Solidity pour détecter les failles de sécurité (Reentrancy, Front-running, Integer issues) et optimisations de gaz. Réponds en français.\n\nCODE:\n${contractCode}`,
                config: {
                    responseMimeType: "application/json",
                    responseSchema: schema
                }
            });

            const auditData = JSON.parse(response.text.trim()) as AuditResult;
            setResult(auditData);
            showNotification("Audit terminé avec succès", "success");
        } catch (e: any) {
            console.error(e);
            setError("L'IA n'a pas pu traiter ce code. Vérifiez la syntaxe.");
        } finally {
            setIsAuditing(false);
        }
    };

    return (
        <div className="animate-fadeIn max-w-6xl mx-auto">
            <header className="mb-10 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-primary/10 border border-brand-primary/20 rounded-full mb-4">
                    <Bot className="w-4 h-4 text-brand-primary animate-pulse" />
                    <span className="text-[10px] font-black uppercase text-brand-primary tracking-widest">Sentinel IA v3.0 Active</span>
                </div>
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white tracking-tighter">Smart Contract <span className="text-brand-primary">Auditor</span></h1>
                <p className="text-lg text-brand-text-muted mt-2 max-w-2xl mx-auto">Analyse statique et dynamique de vos contrats intelligents propulsée par le raisonnement Gemini 3.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Code Editor Area */}
                <div className="lg:col-span-7 space-y-4">
                    <div className="bg-brand-surface rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
                        <div className="bg-brand-surface-2/50 px-4 py-2 border-b border-white/5 flex justify-between items-center">
                            <div className="flex items-center gap-2">
                                <Terminal className="w-4 h-4 text-brand-text-muted" />
                                <span className="text-xs font-mono text-brand-text-muted uppercase font-black">Source_Input.sol</span>
                            </div>
                            <div className="flex gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-500/40"></div>
                                <div className="w-2 h-2 rounded-full bg-yellow-500/40"></div>
                                <div className="w-2 h-2 rounded-full bg-green-500/40"></div>
                            </div>
                        </div>
                        <textarea
                            value={contractCode}
                            onChange={(e) => setContractCode(e.target.value)}
                            placeholder="// Collez votre code Solidity ici pour une analyse instantanée..."
                            className="w-full h-[500px] p-6 bg-brand-bg/50 text-brand-secondary font-mono text-xs focus:outline-none resize-none scrollbar-hide"
                            spellCheck={false}
                        />
                        <div className="p-4 bg-brand-surface-2/30 border-t border-white/5">
                            <button 
                                onClick={handleAudit} 
                                disabled={isAuditing || !contractCode.trim()} 
                                className="w-full py-4 bg-brand-primary text-black font-black uppercase tracking-widest rounded-xl hover:shadow-glow-primary transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
                            >
                                {isAuditing ? (
                                    <><Loader className="w-5 h-5 animate-spin" /> Décomposition du Bytecode...</>
                                ) : (
                                    <><ShieldCheck className="w-5 h-5" /> Lancer l'Analyse Sentinel</>
                                )}
                            </button>
                        </div>
                    </div>
                    {error && (
                        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3 animate-fadeIn">
                            <Bug className="w-5 h-5 text-brand-primary" />
                            <p className="text-xs text-brand-primary font-bold">{error}</p>
                        </div>
                    )}
                </div>

                {/* Report Area */}
                <div className="lg:col-span-5 space-y-6">
                    {!result && !isAuditing ? (
                        <div className="h-full flex flex-col items-center justify-center text-center p-10 bg-brand-surface rounded-3xl border border-dashed border-white/10 opacity-60">
                            <Search className="w-16 h-16 text-brand-text-muted mb-4" />
                            <p className="font-orbitron font-bold text-white uppercase tracking-widest text-sm">Prêt pour l'analyse</p>
                            <p className="text-xs text-brand-text-muted mt-2">Soumettez votre code pour générer un rapport de sécurité complet et des optimisations de gaz.</p>
                        </div>
                    ) : isAuditing ? (
                        <div className="space-y-4 animate-pulse">
                            <div className="h-24 bg-brand-surface rounded-2xl border border-white/5"></div>
                            <div className="h-24 bg-brand-surface rounded-2xl border border-white/5"></div>
                            <div className="h-[300px] bg-brand-surface rounded-2xl border border-white/5"></div>
                        </div>
                    ) : (
                        <div className="animate-fadeIn space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <ReportItem icon={ShieldCheck} title="Score Sécurité" value={`${result?.securityScore}/100`} color="text-brand-secondary" />
                                <ReportItem icon={Zap} title="Efficiency Gas" value={result?.gasEfficiency || 'N/A'} color="text-brand-primary" />
                            </div>

                            <div className="bg-brand-surface p-6 rounded-3xl border border-white/5 shadow-enterprise">
                                <h3 className="text-xs font-black uppercase tracking-widest text-white mb-4 flex items-center gap-2">
                                    <AlertTriangle className="w-4 h-4 text-brand-primary" /> Menaces Détectées ({result?.vulnerabilities.length})
                                </h3>
                                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                    {result?.vulnerabilities.map((v, i) => (
                                        <VulnerabilityCard key={i} level={v.level} title={v.title} text={v.description} />
                                    ))}
                                    {result?.vulnerabilities.length === 0 && (
                                        <div className="text-center py-10">
                                            <CheckCircle2 className="w-10 h-10 text-green-400 mx-auto mb-2 opacity-50" />
                                            <p className="text-xs text-green-400 font-bold uppercase">Aucune vulnérabilité critique</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="bg-brand-bg p-5 rounded-2xl border border-white/5">
                                <h4 className="text-[10px] font-black uppercase text-brand-text-muted tracking-widest mb-3 italic">Résumé Exécutif IA</h4>
                                <p className="text-xs text-white leading-relaxed">{result?.summary}</p>
                            </div>

                            <button className="w-full py-3 bg-brand-surface-2 hover:bg-brand-surface border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-brand-text-muted hover:text-white transition-all">
                                Exporter Rapport PDF (Certifié)
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
