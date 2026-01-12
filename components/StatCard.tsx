

import React from 'react';
import type { Stat } from '../types';

const StatCard: React.FC<Stat> = ({ title, value, icon: Icon }) => {
    return (
        <div className="bg-brand-surface p-6 rounded-lg border border-brand-surface-2 transition-all duration-300 hover:border-brand-primary hover:shadow-glow-secondary">
            <div className="flex items-center gap-4">
                <div className="p-3 bg-brand-surface-2 rounded-lg">
                    <Icon className="w-6 h-6 text-brand-primary" />
                </div>
                <div>
                    <p className="text-sm text-brand-text-muted">{title}</p>
                    <p className="text-2xl font-bold text-white">{value}</p>
                </div>
            </div>
        </div>
    );
};

export default StatCard;