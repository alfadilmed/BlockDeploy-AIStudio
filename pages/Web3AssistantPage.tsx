
import React, { useState, useRef, useEffect, FormEvent } from 'react';
import { Bot, User, Send, Code, Zap, AlertTriangle, ChevronDown, FileText, ShieldCheck, GitBranch, Coins, Image, Shield, Layers3, Store, Users as UsersIcon, Settings, Droplets, Rocket, CheckCircle2, FlaskConical, Terminal, HelpCircle, Info, History, Bell, BookOpen, Link as LinkIcon, Plus, FileWarning, FileCode, Loader, Copy, ChevronUp, Activity, Trash2, MoveRight, MessageSquare, LayoutGrid } from '../components/icons';
import { GoogleGenAI, Chat, FunctionDeclaration, Type } from "@google/genai";
import { useAppContext } from '../contexts/AppContext';
import { useRouter } from '../routing';

// --- TYPES ---
interface Message {
    text: string;
    sender: 'user' | 'bot';
    thinking?: string; 
    toolsUsed?: string[];
    simulation?: {
        from: string;
        to: string;
        value: string;
        token: string;
    }[];
}

// --- CONSTANTS ---
const sidebarItems = [
    { id: 'dashboard', label: 'Tableau de bord', icon: FileText },
    { id: 'audit', label: 'Audit & Sécurité', icon: ShieldCheck },
    { id: 'gas', label: 'Optimisation Gaz', icon: Droplets },
    { id: 'generator', label: 'Générateur Pro', icon: Settings },
    { id: 'sandbox', label: 'Labo / Sandbox', icon: FlaskConical },
    { id: 'resources', label: 'Documentation', icon: BookOpen },
];

const ChatMessage: React.FC<{ message: Message; onApplyCode?: (code: string) => void }> = ({ message, onApplyCode }) => {
    const isBot = message.sender === 'bot';
    const [showThinking, setShowThinking] = useState(false);
    const parts = message.text.split(/(```[\w\s]*\n[\s\S]*?\n```)/g);

    return (
        <div className={`flex flex-col gap-2 ${isBot ? '' : 'items-end'}`}>
            <div className={`flex items-start gap-3 ${isBot ? '' : 'flex-row-reverse'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isBot ? 'bg-brand-secondary shadow-glow-secondary' : 'bg-brand-primary shadow-glow-primary'}`}>
                    {isBot ? <Bot className="w-5 h-5 text-white"/> : <User className="w-5 h-5 text-black"/>}
                </div>
                <div className={`flex flex-col gap-2 max-w-[85%] md:max-w-md`}>
                    
                    {/* Thinking Section */}
                    {isBot && message.thinking && (
                        <div className="bg-brand-surface-2/30 border border-white/5 rounded-lg overflow-hidden">
                            <button 
                                onClick={() => setShowThinking(!showThinking)}
                                className="w-full flex items-center justify-between px-3 py-1.5 text-[10px] font-bold text-brand-text-muted hover:text-white transition-colors"
                            >
                                <span className="flex items-center gap-2"><Activity className="w-3 h-3 text-brand-secondary animate-pulse"/> RAISONNEMENT IA</span>
                                {showThinking ? <ChevronUp className="w-3 h-3"/> : <ChevronDown className="w-3 h-3"/>}
                            </button>
                            {showThinking && (
                                <div className="px-3 pb-3 text-xs text-brand-text-muted italic border-t border-white/5 pt-2 whitespace-pre-wrap leading-relaxed">
                                    {message.thinking}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Simulation Visualizer */}
                    {isBot && message.simulation && message.simulation.length > 0 && (
                         <div className="bg-brand-surface p-4 rounded-xl border border-brand-secondary/30 mb-2 animate-fadeIn">
                             <p className="text-[10px] font-black text-brand-secondary uppercase mb-3 tracking-tighter">Simulation du flux transactionnel</p>
                             <div className="space-y-3">
                                {message.simulation.map((s, i) => (
                                    <div key={i} className="flex items-center gap-2 bg-brand-bg/50 p-2 rounded border border-white/5">
                                        <div className="text-[10px] flex flex-col">
                                            <span className="text-brand-text-muted">Depuis</span>
                                            <span className="text-white font-mono">{s.from}</span>
                                        </div>
                                        <MoveRight className="w-4 h-4 text-brand-primary mx-auto"/>
                                        <div className="text-[10px] flex flex-col text-right">
                                            <span className="text-brand-text-muted">Vers</span>
                                            <span className="text-white font-mono">{s.to}</span>
                                        </div>
                                        <div className="ml-2 pl-2 border-l border-white/10 text-[10px] font-bold text-brand-secondary">
                                            {s.value} {s.token}
                                        </div>
                                    </div>
                                ))}
                             </div>
                         </div>
                    )}

                    <div className={`p-3 rounded-xl text-sm ${isBot ? 'bg-brand-surface rounded-bl-none border border-white/5' : 'bg-brand-surface-2 rounded-br-none'}`}>
                        {parts.map((part, index) => {
                            if (part.startsWith('```')) {
                                const codeBlock = part.replace(/```[\w\s]*\n|```/g, '');
                                return (
                                    <div key={index} className="relative group mt-2">
                                        <div className="absolute top-0 right-0 p-1 flex gap-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button 
                                                onClick={() => navigator.clipboard.writeText(codeBlock)}
                                                className="p-1 bg-brand-surface-2 text-white hover:text-brand-primary rounded transition-colors"
                                                title="Copier"
                                            >
                                                <Copy className="w-3 h-3"/>
                                            </button>
                                        </div>
                                        <pre className="bg-brand-bg p-3 rounded-md text-xs overflow-x-auto border border-white/10 font-mono scrollbar-hide">
                                            <code className="text-brand-secondary">{codeBlock}</code>
                                        </pre>
                                        {isBot && onApplyCode && (
                                            <button 
                                                onClick={() => onApplyCode(codeBlock)}
                                                className="w-full mt-2 py-2 bg-brand-primary/10 text-brand-primary border border-brand-primary/20 hover:bg-brand-primary hover:text-black rounded-lg text-[10px] font-black uppercase tracking-tighter transition-all flex items-center justify-center gap-2"
                                            >
                                                <FlaskConical className="w-3 h-3"/> Injecter dans la Sandbox
                                            </button>
                                        )}
                                    </div>
                                );
                            }
                            return <p key={index} className="text-white whitespace-pre-wrap leading-relaxed">{part}</p>;
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default function Web3AssistantPage() {
    const { showNotification } = useAppContext();
    const { navigate } = useRouter();
    const [activeView, setActiveView] = useState('dashboard');
    const [messages, setMessages] = useState<Message[]>([{ sender: 'bot', text: "Bonjour ! Je suis votre copilote BlockDeploy. Je peux simuler vos transactions avant qu'elles n'arrivent sur le Mainnet. Que souhaitez-vous construire aujourd'hui ?" }]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [chat, setChat] = useState<Chat | null>(null);
    const chatEndRef = useRef<HTMLDivElement>(null);
    
    // UI state for mobile responsiveness
    const [mobileTab, setMobileTab] = useState<'control' | 'chat'>('chat');

    useEffect(() => {
        try {
            if (!process.env.API_KEY) return;
            const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
            
            const tools = [{
              functionDeclarations: [
                {
                  name: "show_view",
                  description: "Change le panneau actif de l'assistant IA.",
                  parameters: {
                    type: Type.OBJECT,
                    properties: {
                      view_id: {
                        type: Type.STRING,
                        description: "L'ID de la vue : 'dashboard', 'audit', 'gas', 'generator', 'sandbox', 'resources'",
                        enum: sidebarItems.map(i => i.id)
                      },
                    },
                    required: ["view_id"],
                  },
                },
                {
                    name: "simulate_transaction",
                    description: "Simule un flux de tokens entre adresses pour visualiser la logique métier.",
                    parameters: {
                        type: Type.OBJECT,
                        properties: {
                            steps: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        from: { type: Type.STRING },
                                        to: { type: Type.STRING },
                                        value: { type: Type.STRING },
                                        token: { type: Type.STRING }
                                    }
                                }
                            }
                        }
                    }
                }
              ],
            }];

            const chatSession = ai.chats.create({ 
                model: 'gemini-3-flash-preview', 
                config: { 
                    systemInstruction: "Tu es l'assistant technique BlockDeploy. Tu aides à concevoir des architectures Web3. Si l'utilisateur décrit une logique complexe (ex: un swap ou un airdrop), utilise TOUJOURS 'simulate_transaction' pour lui montrer visuellement ce qui se passera. Utilise tes capacités de thinking pour expliquer les edge-cases de sécurité.",
                    tools: tools,
                    thinkingConfig: { thinkingBudget: 1500 }
                } 
            });
            setChat(chatSession);
        } catch (e: any) {
            console.error("Erreur initialisation IA", e);
        }
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isTyping]);

    const handleApplyCode = (code: string) => {
        showNotification("Code injecté avec succès ! Basculement vers la Sandbox...", "success");
        setActiveView('sandbox');
        if (window.innerWidth < 1024) setMobileTab('control');
    };

    const handleSendMessage = async (e: FormEvent) => {
        e.preventDefault();
        if (!inputValue.trim() || isTyping || !chat) return;

        const text = inputValue;
        setMessages(prev => [...prev, { sender: 'user', text }]);
        setInputValue('');
        setIsTyping(true);
        setMessages(prev => [...prev, { sender: 'bot', text: '', toolsUsed: [], thinking: '', simulation: [] }]);

        try {
            const responseStream = await chat.sendMessageStream({ message: text });
            let botText = '';
            let botThinking = '';
            let currentSim: any[] = [];

            for await (const chunk of responseStream) {
                if ((chunk as any).thinking) {
                   botThinking += (chunk as any).thinking;
                }

                if (chunk.functionCalls) {
                    for (const fc of chunk.functionCalls) {
                        if (fc.name === 'show_view') {
                            setActiveView(fc.args.view_id as string);
                            // On mobile, automatically switch to content view when tool suggests a change
                            if (window.innerWidth < 1024) setMobileTab('control');
                        } else if (fc.name === 'simulate_transaction') {
                            currentSim = fc.args.steps as any[];
                        }
                    }
                }
                
                if (chunk.text) {
                    botText += chunk.text;
                }

                setMessages(prev => {
                    const newMessages = [...prev];
                    const last = newMessages[newMessages.length - 1];
                    last.text = botText;
                    last.thinking = botThinking;
                    last.simulation = currentSim;
                    return newMessages;
                });
            }
        } catch (e: any) {
            setMessages(prev => [...prev.slice(0, -1), { sender: 'bot', text: "L'IA rencontre une difficulté technique. Veuillez réessayer." }]);
        } finally {
            setIsTyping(false);
        }
    };

    return (
        <div className="animate-fadeIn max-w-full">
            <header className="mb-4 md:mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl md:text-4xl font-bold font-orbitron text-white flex items-center gap-3">
                        <Bot className="w-8 h-8 md:w-10 h-10 text-brand-primary" /> Web3 <span className="text-brand-primary">Assistant</span>
                    </h1>
                    <p className="text-brand-text-muted mt-1 text-xs md:text-sm italic">Simulez. Auditez. Déployez. Propulsé par Gemini 3.</p>
                </div>
                
                {/* Mobile view toggle */}
                <div className="flex lg:hidden bg-brand-surface p-1 rounded-xl border border-white/5 shadow-inner">
                    <button 
                        onClick={() => setMobileTab('control')}
                        className={`flex-1 py-2 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${mobileTab === 'control' ? 'bg-white text-black' : 'text-brand-text-muted'}`}
                    >
                        <LayoutGrid className="w-3.5 h-3.5" /> Dashboard
                    </button>
                    <button 
                        onClick={() => setMobileTab('chat')}
                        className={`flex-1 py-2 px-4 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${mobileTab === 'chat' ? 'bg-white text-black' : 'text-brand-text-muted'}`}
                    >
                        <MessageSquare className="w-3.5 h-3.5" /> Terminal Chat
                    </button>
                </div>
            </header>
            
            <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 h-[calc(100vh-280px)] lg:h-[calc(100vh-220px)] min-h-[500px]">
                {/* Sidebar Navigation - Hidden on chat tab in mobile */}
                <aside className={`w-full lg:w-56 flex-shrink-0 bg-brand-surface border border-brand-surface-2 rounded-2xl p-4 overflow-y-auto scrollbar-hide flex flex-col shadow-2xl ${mobileTab === 'chat' ? 'hidden lg:flex' : 'flex'}`}>
                    <div className="mb-4 px-2 text-[10px] font-black uppercase tracking-widest text-brand-text-muted opacity-50">Copilote Menu</div>
                    <nav className="space-y-1 flex-1">
                        {sidebarItems.map(item => (
                            <button
                                key={item.id}
                                onClick={() => setActiveView(item.id)}
                                className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-bold rounded-xl transition-all ${activeView === item.id ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:bg-brand-surface-2 hover:text-white'}`}
                            >
                                <item.icon className="w-4 h-4"/>
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </aside>
                
                {/* Main Interaction Area - Hidden on chat tab in mobile */}
                <main className={`flex-1 overflow-y-auto custom-scrollbar bg-brand-surface/30 rounded-2xl border border-white/5 p-4 md:p-6 relative ${mobileTab === 'chat' ? 'hidden lg:block' : 'block'}`}>
                    {activeView === 'dashboard' && <AssistantDashboard />}
                    {activeView === 'audit' && <AuditPanel />}
                    {activeView === 'gas' && <GasOptimizer />}
                    {activeView === 'generator' && <AdvancedGenerator />}
                    {activeView === 'sandbox' && <MiniSandbox />}
                    {activeView === 'resources' && <DocResources />}
                </main>
                
                {/* Interactive Chat Panel - Primary on mobile chat tab */}
                <aside className={`w-full lg:w-[420px] flex-shrink-0 flex flex-col bg-brand-surface border border-brand-surface-2 rounded-2xl shadow-2xl overflow-hidden ${mobileTab === 'control' ? 'hidden lg:flex' : 'flex'}`}>
                    <div className="p-4 border-b border-white/5 flex items-center justify-between bg-brand-surface-2/30 backdrop-blur-md">
                         <div className="flex items-center gap-3">
                             <div className="relative">
                                 <Bot className="w-6 h-6 text-brand-primary" />
                                 <div className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-green-500 border border-brand-surface animate-pulse"></div>
                             </div>
                             <div>
                                 <h3 className="font-bold text-white text-sm leading-none tracking-tight">Agent BlockDeploy</h3>
                                 <p className="text-[10px] text-brand-secondary mt-1 font-mono uppercase font-black">Simulation Active</p>
                             </div>
                         </div>
                         <button 
                            onClick={() => setMessages([{ sender: 'bot', text: "Session réinitialisée. Que simulons-nous ?" }])} 
                            className="p-2 hover:bg-brand-surface-2 rounded-lg text-brand-text-muted hover:text-red-400 transition-all"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                    
                    <div className="flex-1 p-4 space-y-4 overflow-y-auto custom-scrollbar bg-brand-bg/50">
                        {messages.map((msg, index) => <ChatMessage key={index} message={msg} onApplyCode={handleApplyCode} />)}
                        {isTyping && (
                            <div className="flex items-center gap-3 ml-1 animate-pulse">
                                <div className="w-8 h-8 rounded-full bg-brand-surface-2 flex items-center justify-center border border-white/5">
                                    <Loader className="w-4 h-4 animate-spin text-brand-primary"/>
                                </div>
                                <div className="bg-brand-surface px-4 py-2 rounded-2xl rounded-bl-none text-xs text-brand-text-muted italic">
                                    L'IA génère la simulation...
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef}></div>
                    </div>

                    <div className="p-4 bg-brand-surface-2/30 border-t border-white/5 backdrop-blur-sm">
                        <form onSubmit={handleSendMessage} className="relative flex items-center gap-2">
                            <input
                                type="text"
                                value={inputValue}
                                onChange={e => setInputValue(e.target.value)}
                                placeholder="Simule un swap ETH vers USDC..."
                                className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3.5 text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all shadow-inner"
                                disabled={isTyping || !chat}
                            />
                            <button 
                                type="submit" 
                                disabled={isTyping || !inputValue.trim() || !chat} 
                                className="p-3.5 bg-brand-primary text-black rounded-xl disabled:opacity-50 hover:scale-105 active:scale-95 transition-all shadow-lg"
                            >
                                <Send className="w-5 h-5" />
                            </button>
                        </form>
                    </div>
                </aside>
            </div>
        </div>
    );
}

// --- SUB-COMPONENTS REMAIN SAME FOR STYLING CONSISTENCY ---
const AssistantDashboard = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
        <div className="bg-brand-surface-2/50 p-5 rounded-2xl border border-white/5 group hover:border-brand-primary/30 transition-colors">
            <h4 className="text-brand-primary font-black text-[10px] uppercase tracking-widest mb-2">Simulations passées</h4>
            <div className="text-2xl font-black text-white">24</div>
            <p className="text-[10px] text-brand-text-muted mt-2">Toutes les transactions ont été validées sans erreur.</p>
        </div>
        <div className="bg-brand-surface-2/50 p-5 rounded-2xl border border-white/5 group hover:border-brand-secondary/30 transition-colors">
            <h4 className="text-brand-secondary font-black text-[10px] uppercase tracking-widest mb-2">Santé Contrats</h4>
            <div className="text-2xl font-black text-white">A++</div>
            <p className="text-[10px] text-brand-text-muted mt-2">Vos modèles utilisent les dernières normes OpenZeppelin.</p>
        </div>
    </div>
);

const AuditPanel = () => <div className="p-10 text-center text-brand-text-muted italic">Soumettez un code dans le chat pour un audit complet.</div>;
const GasOptimizer = () => <div className="p-10 text-center text-brand-text-muted italic">Analyse du gaz disponible après simulation.</div>;
const AdvancedGenerator = () => <div className="p-10 text-center text-brand-text-muted italic">Générez des contrats multi-chaînes ici.</div>;
const MiniSandbox = () => <div className="p-10 text-center text-brand-text-muted italic">Lien vers la Sandbox Testnet actif.</div>;
const DocResources = () => <div className="p-10 text-center text-brand-text-muted italic">Documentation SDK & API.</div>;
