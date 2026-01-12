import React, { useState } from 'react';
import { Library, Code, ShieldCheck, Droplets, CheckCircle2 } from '../components/icons';
import Modal from '../components/Modal';

const mockCourses = [
    { title: "Introduction à Solidity", category: "Solidity", level: "Débutant", modules: 12, image: "https://placehold.co/600x400/ED4747/000000/png?text=Solidity" },
    { title: "Sécurité des Smart Contracts", category: "Sécurité", level: "Intermédiaire", modules: 8, image: "https://placehold.co/600x400/9b59b6/FFFFFF/png?text=Security" },
    { title: "Développer une DApp DeFi", category: "DeFi", level: "Avancé", modules: 15, image: "https://placehold.co/600x400/0f0f0f/FFFFFF/png?text=DeFi" },
    { title: "Maîtriser l'ERC-721", category: "NFTs", level: "Intermédiaire", modules: 7, image: "https://placehold.co/600x400/00A0D2/000000/png?text=NFTs" },
    { title: "Les fondamentaux de la DeFi", category: "DeFi", level: "Débutant", modules: 10, image: "https://placehold.co/600x400/0f0f0f/FFFFFF/png?text=DeFi+2" },
    { title: "Optimisation du gaz en Solidity", category: "Solidity", level: "Avancé", modules: 6, image: "https://placehold.co/600x400/ED4747/000000/png?text=Gas" },
];

const CourseCard: React.FC<{ course: typeof mockCourses[0], onStart: (course: any) => void }> = ({ course, onStart }) => {
    const { title, level, modules, image } = course;
    return (
        <div className="bg-brand-surface rounded-2xl border border-brand-surface-2 overflow-hidden group transition-all duration-300 hover:shadow-glow-primary hover:-translate-y-1">
            <img src={image} alt={title} className="w-full h-48 object-cover"/>
            <div className="p-6">
                <div className="flex justify-between items-center text-sm mb-2">
                    <span className="font-semibold text-brand-primary">{level}</span>
                    <span className="text-brand-text-muted">{modules} modules</span>
                </div>
                <h3 className="text-xl font-bold text-white h-16">{title}</h3>
                <button onClick={() => onStart(course)} className="w-full mt-4 py-2.5 bg-brand-surface-2 text-white font-bold rounded-lg group-hover:bg-brand-primary group-hover:text-black transition-colors">
                    Commencer le cours
                </button>
            </div>
        </div>
    );
};

const FilterButton: React.FC<{ label: string, active: boolean, onClick: () => void }> = ({ label, active, onClick }) => (
    <button onClick={onClick} className={`px-4 py-2 rounded-lg font-semibold transition-colors ${active ? 'bg-brand-primary text-black' : 'bg-brand-surface-2 text-white hover:bg-brand-surface-2/50'}`}>
        {label}
    </button>
);

export default function Web3AcademyPage() {
    const [activeFilter, setActiveFilter] = useState('Tous');
    const [isModalOpen, setModalOpen] = useState(false);
    const [selectedCourse, setSelectedCourse] = useState<any | null>(null);

    const handleStartCourse = (course: any) => {
        setSelectedCourse(course);
        setModalOpen(true);
    };

    const filteredCourses = activeFilter === 'Tous'
        ? mockCourses
        : mockCourses.filter(course => course.category === activeFilter);

    return (
        <div className="animate-fadeIn">
            <header className="mb-12 text-center">
                <h1 className="text-4xl md:text-5xl font-bold font-orbitron text-white">Web3 <span className="text-brand-primary">Academy</span></h1>
                <p className="text-lg text-brand-text-muted mt-2">Apprenez à construire l'avenir du web avec nos cours interactifs.</p>
            </header>

            <div className="flex justify-center flex-wrap gap-4 mb-12">
                <FilterButton label="Tous" active={activeFilter === 'Tous'} onClick={() => setActiveFilter('Tous')} />
                <FilterButton label="Solidity" active={activeFilter === 'Solidity'} onClick={() => setActiveFilter('Solidity')} />
                <FilterButton label="DeFi" active={activeFilter === 'DeFi'} onClick={() => setActiveFilter('DeFi')} />
                <FilterButton label="NFTs" active={activeFilter === 'NFTs'} onClick={() => setActiveFilter('NFTs')} />
                <FilterButton label="Sécurité" active={activeFilter === 'Sécurité'} onClick={() => setActiveFilter('Sécurité')} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                {filteredCourses.map(course => <CourseCard key={course.title} course={course} onStart={handleStartCourse} />)}
            </div>
            
            {selectedCourse && (
                 <Modal isOpen={isModalOpen} onClose={() => setModalOpen(false)} title="Inscription confirmée !">
                    <div className="text-center p-4">
                        <CheckCircle2 className="w-16 h-16 mx-auto text-brand-secondary mb-4" />
                        <h4 className="text-xl font-bold text-white">Vous êtes inscrit au cours</h4>
                        <p className="text-2xl font-bold text-brand-primary mt-2 mb-6">"{selectedCourse.title}"</p>
                        <button onClick={() => setModalOpen(false)} className="w-full max-w-xs mx-auto py-3 bg-brand-primary text-black font-bold rounded-lg hover:bg-opacity-80 transition-opacity">
                            Commencer à apprendre
                        </button>
                    </div>
                </Modal>
            )}
        </div>
    );
}
