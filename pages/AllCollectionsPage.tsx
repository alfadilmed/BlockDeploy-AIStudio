
import React, { useState, useMemo, useEffect } from 'react';
import { Search, ChevronLeft, ChevronRight, Loader, Tag } from '../components/icons';
import { ALL_COLLECTIONS_DATA, BLOCKCHAINS, COLLECTION_CATEGORIES } from '../constants';
import Link from '../components/Link';

const CollectionCard: React.FC<any> = ({ id, name, creator, image, floor, volume, sales, category, onCategoryClick }) => {
    return (
        <div className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden group transition-all duration-500 hover:border-brand-primary/40 hover:shadow-enterprise hover:-translate-y-2">
            <div className="relative overflow-hidden h-40">
                <Link href={`/collections/${id}`} className="block h-full">
                    <img 
                        src={image} 
                        alt={name} 
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-surface/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-end p-4">
                        <span className="text-[10px] font-black uppercase text-brand-primary tracking-widest bg-brand-bg/80 backdrop-blur-sm px-2 py-1 rounded">Vue Rapide</span>
                    </div>
                </Link>
                {/* Category Tag on Card */}
                <button 
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); onCategoryClick(category); }}
                    className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-brand-bg/90 backdrop-blur-md border border-white/10 rounded-lg text-[8px] font-black uppercase tracking-widest text-brand-secondary hover:text-white hover:border-brand-primary/50 transition-all flex items-center gap-1.5"
                >
                    <Tag className="w-2.5 h-2.5" />
                    {category}
                </button>
            </div>
            <div className="p-5">
                <h4 className="font-bold text-white truncate text-lg group-hover:text-brand-primary transition-colors duration-300">{name}</h4>
                <p className="text-sm text-brand-text-muted">par <span className="font-mono text-brand-secondary/80 group-hover:text-brand-secondary transition-colors">{creator.slice(0, 6)}...{creator.slice(-4)}</span></p>
                <div className="flex justify-between mt-4 text-sm bg-brand-bg/40 p-3 rounded-xl border border-white/5 group-hover:border-brand-primary/10 transition-colors">
                    <div>
                        <p className="text-[10px] uppercase font-black text-brand-text-muted mb-0.5">Plancher</p>
                        <p className="font-mono font-bold text-brand-primary">{floor} ETH</p>
                    </div>
                    <div className="text-right">
                        <p className="text-[10px] uppercase font-black text-brand-text-muted mb-0.5">Volume</p>
                        <p className="font-mono font-bold text-white">{volume} ETH</p>
                    </div>
                </div>
                <div className="mt-2 px-1 text-[9px] text-brand-text-muted/60 font-mono uppercase tracking-tighter">
                   {sales.toLocaleString()} ventes réalisées
                </div>
                 <Link href={`/collections/${id}`} className="block text-center w-full mt-4 py-2.5 text-xs font-black uppercase tracking-widest text-white bg-brand-surface-2 rounded-xl hover:bg-brand-primary hover:text-black transition-all duration-300 shadow-sm active:scale-95">
                    Inspecter la Collection
                </Link>
            </div>
        </div>
    )
};


const Pagination: React.FC<{
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    itemsPerPage: number;
    onItemsPerPageChange: (items: number) => void;
    totalItems: number;
}> = ({ currentPage, totalPages, onPageChange, itemsPerPage, onItemsPerPageChange, totalItems }) => {
    
    const [pageInput, setPageInput] = useState(currentPage.toString());

    useEffect(() => {
        setPageInput(currentPage.toString());
    }, [currentPage]);

    const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPageInput(e.target.value);
    };

    const handleGoToPage = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const pageNum = parseInt(pageInput, 10);
        if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
            onPageChange(pageNum);
        } else {
            setPageInput(currentPage.toString());
        }
    };

    if (totalPages <= 0) {
        return null;
    }

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 text-sm">
            <div className="flex items-center gap-2">
                <span className="text-brand-text-muted font-bold uppercase text-[10px] tracking-widest">Items / Page :</span>
                <div className="flex items-center gap-1 bg-brand-surface p-1 rounded-lg border border-white/5">
                    {[12, 24, 48].map(value => (
                        <button
                            key={value}
                            onClick={() => onItemsPerPageChange(value)}
                            className={`px-3 py-1 rounded-md font-black transition-all text-[10px] ${value === itemsPerPage ? 'bg-brand-primary text-black shadow-glow-primary' : 'text-brand-text-muted hover:text-white hover:bg-white/5'}`}
                            aria-pressed={value === itemsPerPage}
                        >
                            {value}
                        </button>
                    ))}
                </div>
                
            </div>

            {totalPages > 1 && (
                <div className="flex items-center gap-2">
                    <button onClick={() => onPageChange(1)} disabled={currentPage === 1} className="p-2 bg-brand-surface rounded-md disabled:opacity-30 border border-white/5 hover:border-brand-primary transition-all" aria-label="Première page">
                        <ChevronLeft className="w-4 h-4 text-brand-text-muted" />
                        <ChevronLeft className="w-4 h-4 -ml-2 text-brand-text-muted" />
                    </button>
                    <button onClick={() => onPageChange(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="p-2 bg-brand-surface rounded-md disabled:opacity-30 border border-white/5 hover:border-brand-primary transition-all" aria-label="Page précédente">
                        <ChevronLeft className="w-4 h-4 text-brand-text-muted"/>
                    </button>

                    <form onSubmit={handleGoToPage} className="flex items-center gap-2 mx-2">
                        <input
                            id="page-input"
                            type="text"
                            value={pageInput}
                            onChange={handlePageInputChange}
                            onBlur={() => {
                                const pageNum = parseInt(pageInput, 10);
                                if (!isNaN(pageNum) && pageNum >= 1 && pageNum <= totalPages) {
                                    onPageChange(pageNum);
                                } else {
                                    setPageInput(currentPage.toString());
                                }
                            }}
                            className="w-12 bg-brand-surface border border-white/10 rounded-md px-2 py-1 text-white text-center font-mono font-bold text-xs focus:border-brand-primary focus:outline-none"
                        />
                        <span className="text-brand-text-muted font-black text-[10px] uppercase tracking-tighter" aria-hidden="true">sur {totalPages}</span>
                    </form>
                    
                    <button onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="p-2 bg-brand-surface rounded-md disabled:opacity-30 border border-white/5 hover:border-brand-primary transition-all" aria-label="Page suivante">
                        <ChevronRight className="w-4 h-4 text-brand-text-muted"/>
                    </button>
                    <button onClick={() => onPageChange(totalPages)} disabled={currentPage === totalPages} className="p-2 bg-brand-surface rounded-md disabled:opacity-30 border border-white/5 hover:border-brand-primary transition-all" aria-label="Dernière page">
                        <ChevronRight className="w-4 h-4 text-brand-text-muted" />
                        <ChevronRight className="w-4 h-4 -ml-2 text-brand-text-muted" />
                    </button>
                </div>
            )}
        </div>
    );
};

export default function AllCollectionsPage() {
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('volume_desc');
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(12);
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [selectedChain, setSelectedChain] = useState('all');
    const [isSearching, setIsSearching] = useState(false);

    const processedCollections = useMemo(() => {
        const lowerCaseSearchTerm = searchTerm.toLowerCase();
        let filtered = ALL_COLLECTIONS_DATA
            .filter(collection => {
                const matchesSearch = collection.name.toLowerCase().includes(lowerCaseSearchTerm) ||
                                      collection.creator.toLowerCase().includes(lowerCaseSearchTerm);
                const matchesCategory = selectedCategory === 'all' || collection.category === selectedCategory;
                const matchesChain = selectedChain === 'all' || collection.chain === selectedChain;
                return matchesSearch && matchesCategory && matchesChain;
            });

        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'volume_desc':
                    return b.volume - a.volume;
                case 'volume_asc':
                    return a.volume - b.volume;
                case 'sales_desc':
                    return (b as any).sales - (a as any).sales;
                case 'sales_asc':
                    return (a as any).sales - (b as any).sales;
                case 'floor_desc':
                    return b.floor - a.floor;
                case 'floor_asc':
                    return a.floor - b.floor;
                case 'name_asc':
                    return a.name.localeCompare(b.name);
                case 'name_desc':
                    return b.name.localeCompare(a.name);
                default:
                    return 0;
            }
        });

        return filtered;

    }, [sortBy, searchTerm, selectedCategory, selectedChain]);

    useEffect(() => {
        setIsSearching(true);
        const timer = setTimeout(() => setIsSearching(false), 300);
        setCurrentPage(1);
        return () => clearTimeout(timer);
    }, [searchTerm, sortBy, itemsPerPage, selectedCategory, selectedChain]);
    
    const totalPages = Math.ceil(processedCollections.length / itemsPerPage);
    const paginatedCollections = processedCollections.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

    return (
        <div className="animate-fadeIn space-y-8 max-w-screen-2xl mx-auto">
            <header className="flex flex-col md:flex-row justify-between items-end gap-6 bg-brand-surface p-8 rounded-3xl border border-white/5 shadow-enterprise enterprise-gradient">
                <div>
                    <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white tracking-tighter">Registre <span className="text-brand-primary">Sentinel</span></h1>
                    <p className="text-sm text-brand-text-muted mt-2 font-mono uppercase tracking-widest opacity-70">Surveillance et Découverte des Actifs Digitaux Unifiés</p>
                </div>
                <div className="bg-brand-bg/40 backdrop-blur-md p-4 rounded-2xl border border-white/5 text-right hidden sm:block">
                    <p className="text-[10px] font-black uppercase text-brand-primary tracking-widest mb-1">Indexé en Direct</p>
                    <p className="text-2xl font-mono font-bold text-white">{ALL_COLLECTIONS_DATA.length}</p>
                </div>
            </header>

            {/* Filter Bar */}
            <div className="bg-brand-surface p-6 rounded-3xl border border-white/5 shadow-xl space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="relative md:col-span-2">
                        <Search className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-text-muted transition-all duration-300 ${isSearching ? 'text-brand-primary animate-pulse' : ''}`} />
                        <input
                            type="text"
                            placeholder="Rechercher par nom de collection ou adresse..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full bg-brand-bg border border-white/10 rounded-xl pl-12 pr-4 py-3.5 text-sm text-white focus:border-brand-primary/50 focus:outline-none focus:ring-0 transition-all placeholder:text-brand-text-muted/50"
                        />
                    </div>
                    <select
                        value={selectedChain}
                        onChange={e => setSelectedChain(e.target.value)}
                        className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3.5 text-xs font-bold text-brand-text focus:border-brand-primary/50 focus:outline-none appearance-none cursor-pointer hover:border-white/20 transition-all"
                    >
                        <option value="all">Infrastructures Globales</option>
                        {BLOCKCHAINS.map(chain => <option key={chain.name} value={chain.name}>{chain.name}</option>)}
                    </select>
                    <select
                        value={sortBy}
                        onChange={e => setSortBy(e.target.value)}
                        className="w-full bg-brand-bg border border-white/10 rounded-xl px-4 py-3.5 text-xs font-bold text-brand-text focus:border-brand-primary/50 focus:outline-none appearance-none cursor-pointer hover:border-white/20 transition-all"
                    >
                        <option value="volume_desc">Volume de ventes (Décroissant)</option>
                        <option value="volume_asc">Volume de ventes (Croissant)</option>
                        <option value="sales_desc">Nombre de ventes (Décroissant)</option>
                        <option value="sales_asc">Nombre de ventes (Croissant)</option>
                        <option value="floor_desc">Prix Plancher (Décroissant)</option>
                        <option value="floor_asc">Prix Plancher (Croissant)</option>
                        <option value="name_asc">Nom (A-Z)</option>
                        <option value="name_desc">Nom (Z-A)</option>
                    </select>
                </div>

                {/* Pill-based Category Filter */}
                <div className="flex flex-wrap gap-2 pt-2 border-t border-white/5">
                    <button 
                        onClick={() => setSelectedCategory('all')}
                        className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border ${selectedCategory === 'all' ? 'bg-brand-primary text-black border-brand-primary shadow-glow-primary' : 'bg-brand-bg text-brand-text-muted border-white/10 hover:border-brand-primary/50'}`}
                    >
                        Tous les Secteurs
                    </button>
                    {COLLECTION_CATEGORIES.map(cat => (
                        <button 
                            key={cat}
                            onClick={() => setSelectedCategory(cat)}
                            className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all border ${selectedCategory === cat ? 'bg-brand-primary text-black border-brand-primary shadow-glow-primary' : 'bg-brand-bg text-brand-text-muted border-white/10 hover:border-brand-primary/50'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>
            
            <div className={`transition-all duration-500 ${isSearching ? 'opacity-40 blur-[1px]' : 'opacity-100 blur-0'}`}>
                <div className="mb-6 flex items-center justify-between px-2">
                    <p className="font-mono text-[11px] font-black uppercase tracking-widest text-brand-text-muted">
                        Résultat de la requête : <span className="text-white">{processedCollections.length} entrées TROUVÉES</span>
                    </p>
                </div>
                
                {processedCollections.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                        {paginatedCollections.map(collection => (
                            <CollectionCard 
                                key={collection.id} 
                                {...collection} 
                                onCategoryClick={setSelectedCategory}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-32 bg-brand-surface rounded-3xl border border-dashed border-white/10">
                        <div className="inline-flex p-6 bg-brand-bg rounded-full mb-6">
                            <Search className="w-12 h-12 text-brand-text-muted" />
                        </div>
                        <p className="font-orbitron font-bold text-xl text-white mb-2">Aucune donnée trouvée</p>
                        <p className="text-sm text-brand-text-muted">Ajustez vos filtres d'infrastructure ou réinitialisez les paramètres de secteur.</p>
                        <button 
                            onClick={() => {setSearchTerm(''); setSelectedCategory('all'); setSelectedChain('all');}}
                            className="mt-8 px-6 py-2.5 bg-brand-primary text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:shadow-glow-primary transition-all"
                        >
                            Réinitialiser les Filtres
                        </button>
                    </div>
                )}
            </div>

            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                itemsPerPage={itemsPerPage}
                onItemsPerPageChange={setItemsPerPage}
                totalItems={processedCollections.length}
            />
        </div>
    );
}
