
import React, { useState, useMemo } from 'react';
import { 
    Plus, Search, Briefcase, Folder, Layers3, ChevronRight, 
    MoreVertical, Trash2, Edit, Play, Filter, Box
} from '../components/icons';
import { DUMMY_PROJECTS, DUMMY_DAPPS } from '../constants';
import Link from '../components/Link';
import Modal from '../components/Modal';
import { useAppContext } from '../contexts/AppContext';
import type { Project, DApp } from '../types';

const ProjectCard: React.FC<{ project: Project; onEdit: () => void; onDelete: () => void }> = ({ project, onEdit, onDelete }) => {
    const projectDapps = DUMMY_DAPPS.filter(d => d.projectId === project.id);
    
    return (
        <div className="bg-brand-surface border border-white/5 rounded-2xl p-6 hover:border-brand-primary/50 hover:bg-brand-surface-2/40 hover:-translate-y-1.5 transition-all duration-300 group shadow-enterprise relative overflow-hidden cursor-default">
            <div className="absolute top-0 left-0 w-1 h-full transition-all duration-500 group-hover:w-2" style={{ backgroundColor: project.color }}></div>
            
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10 transition-transform group-hover:scale-110 duration-300">
                        <Folder className="w-6 h-6" style={{ color: project.color }} />
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-lg leading-none group-hover:text-brand-primary transition-colors">{project.name}</h3>
                        <p className="text-[10px] text-brand-text-muted mt-1 uppercase font-mono tracking-widest">{project.status}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={onEdit} className="p-2 hover:bg-white/5 rounded-lg transition-colors text-brand-text-muted hover:text-white">
                        <Edit className="w-4 h-4" />
                    </button>
                    <button onClick={onDelete} className="p-2 hover:bg-brand-primary/10 rounded-lg transition-colors text-brand-text-muted hover:text-brand-primary">
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <p className="text-sm text-brand-text-muted line-clamp-2 mb-6 h-10 leading-relaxed italic opacity-80 group-hover:opacity-100 transition-opacity">"{project.description}"</p>

            <div className="space-y-3 mb-6">
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-text-muted opacity-60">Assets Associés</p>
                <div className="space-y-1.5">
                    {projectDapps.length > 0 ? projectDapps.slice(0, 3).map(d => (
                        <div key={d.id} className="flex items-center justify-between text-xs py-1.5 border-b border-white/5 last:border-0 group/asset">
                            <span className="text-white font-medium flex items-center gap-2 group-hover/asset:text-brand-secondary transition-colors">
                                <Box className="w-3 h-3 text-brand-secondary opacity-50" />
                                {d.name}
                            </span>
                            <span className="text-[10px] font-mono text-brand-text-muted">{d.chain}</span>
                        </div>
                    )) : (
                        <p className="text-xs text-brand-text-muted italic opacity-40">Aucune DApp liée</p>
                    )}
                    {projectDapps.length > 3 && (
                        <p className="text-[10px] text-brand-secondary font-black pt-1">+{projectDapps.length - 3} autres assets</p>
                    )}
                </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <div className="text-xs text-brand-text-muted font-mono">
                    Créé: {project.createdAt}
                </div>
                <Link href="/MyDappsPage" className="text-[10px] font-black uppercase text-brand-primary flex items-center gap-1 hover:gap-2 transition-all">
                    Ouvrir Projet <ChevronRight className="w-4 h-4" />
                </Link>
            </div>
        </div>
    );
};

export default function MyProjectsPage() {
    const { showNotification } = useAppContext();
    const [searchTerm, setSearchTerm] = useState('');
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [projects, setProjects] = useState<Project[]>(DUMMY_PROJECTS);

    const filteredProjects = useMemo(() => {
        return projects.filter(p => 
            p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
            p.description.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [projects, searchTerm]);

    const handleCreateProject = (e: React.FormEvent) => {
        e.preventDefault();
        const form = e.target as HTMLFormElement;
        const name = (form.elements.namedItem('name') as HTMLInputElement).value;
        const desc = (form.elements.namedItem('description') as HTMLTextAreaElement).value;

        const newProject: Project = {
            id: `proj_${Date.now()}`,
            name: name || 'Nouveau Projet',
            description: desc || 'Pas de description.',
            dappIds: [],
            createdAt: new Date().toISOString().split('T')[0],
            color: '#' + Math.floor(Math.random()*16777215).toString(16),
            status: 'Active'
        };

        setProjects([newProject, ...projects]);
        setIsCreateModalOpen(false);
        showNotification(`Projet "${newProject.name}" créé avec succès !`, 'success');
    };

    return (
        <div className="animate-fadeIn max-w-screen-2xl mx-auto space-y-8">
            <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h1 className="text-4xl font-orbitron font-bold text-white tracking-tighter flex items-center gap-4">
                        <Briefcase className="w-10 h-10 text-brand-primary" />
                        Mes <span className="text-brand-primary">Projets</span>
                    </h1>
                    <p className="text-sm text-brand-text-muted mt-2 font-mono uppercase tracking-[0.3em] opacity-60">Structurez votre Infrastructure • Gestion Multiniveau</p>
                </div>
                <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-brand-primary text-black font-black uppercase text-xs tracking-widest rounded-xl shadow-glow-primary transition-all hover:scale-105 active:scale-95 group"
                >
                    <Plus className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" /> Nouveau Projet
                </button>
            </header>

            <div className="bg-brand-surface p-4 rounded-3xl border border-white/5 shadow-xl">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-grow">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-muted transition-colors group-focus-within:text-brand-primary" />
                        <input 
                            type="text" 
                            placeholder="Rechercher par nom de projet ou contenu..." 
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full bg-brand-bg border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-sm text-white focus:border-brand-primary outline-none transition-all placeholder:opacity-50" 
                        />
                    </div>
                    <div className="flex gap-2">
                        <select className="bg-brand-bg border border-white/10 rounded-2xl px-4 py-3 text-[10px] font-black uppercase text-brand-text-muted focus:border-brand-primary outline-none cursor-pointer hover:border-white/20 transition-all">
                            <option>Toute les Priorités</option>
                            <option>Statut: Actif</option>
                            <option>Statut: En Construction</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProjects.map(project => (
                    <ProjectCard 
                        key={project.id} 
                        project={project} 
                        onEdit={() => showNotification("Édition non disponible dans la démo")}
                        onDelete={() => setProjects(prev => prev.filter(p => p.id !== project.id))}
                    />
                ))}

                <button 
                    onClick={() => setIsCreateModalOpen(true)}
                    className="border-2 border-dashed border-white/5 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 text-brand-text-muted hover:border-brand-primary/30 hover:bg-brand-surface-2/20 hover:text-white transition-all duration-300 group min-h-[300px] hover:scale-[1.01]"
                >
                    <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-brand-primary/10 transition-all duration-300">
                        <Plus className="w-8 h-8 group-hover:text-brand-primary transition-colors" />
                    </div>
                    <p className="font-orbitron font-bold uppercase tracking-widest text-sm">Ajouter un dossier projet</p>
                </button>
            </div>

            <Modal 
                isOpen={isCreateModalOpen} 
                onClose={() => setIsCreateModalOpen(false)} 
                title="Définir une nouvelle Unité"
                icon={<Briefcase className="text-brand-primary" />}
            >
                <form onSubmit={handleCreateProject} className="space-y-6 p-2">
                    <div>
                        <label className="text-[10px] font-black uppercase text-brand-text-muted mb-2 block tracking-widest">Nom de l'Unité</label>
                        <input name="name" required type="text" placeholder="Ex: Cluster Trading Bots" className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none" />
                    </div>
                    <div>
                        <label className="text-[10px] font-black uppercase text-brand-text-muted mb-2 block tracking-widest">Manifeste (Description)</label>
                        <textarea name="description" rows={3} placeholder="Objectifs et périmètre du projet..." className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:border-brand-primary transition-all outline-none resize-none"></textarea>
                    </div>
                    <div className="flex justify-end gap-3 pt-4">
                        <button type="button" onClick={() => setIsCreateModalOpen(false)} className="px-6 py-2.5 bg-brand-surface-2 border border-white/5 text-white font-black uppercase text-[10px] tracking-widest rounded-xl transition-all hover:bg-white/5">Avorter</button>
                        <button type="submit" className="px-8 py-2.5 bg-brand-primary text-black font-black uppercase text-[10px] tracking-widest rounded-xl shadow-glow-primary transition-all hover:scale-105 active:scale-95">Initialiser Projet</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}
