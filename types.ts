
import type React from 'react';

export interface MegaMenuCategory {
  title: string;
  items: MegaMenuItem[];
}

export interface MegaMenuItem {
  title:string;
  subItems?: string[];
  icon?: React.ElementType;
}

export interface DApp {
  id: string;
  name: string;
  description: string;
  status: 'Deployed' | 'In Test' | 'Error' | 'Draft';
  chain: string;
  holders?: number;
  volume?: number;
  contractAddress?: string;
  projectId?: string; // Relation avec un projet
  createdAt?: string; // Date de création
  aiAnalysis?: {
    score: number;
    summary: string;
    riskLevel: 'low' | 'medium' | 'high';
    lastAuditDate: string;
  };
}

export interface Project {
  id: string;
  name: string;
  description: string;
  dappIds: string[];
  createdAt: string;
  color: string;
  status: 'Active' | 'Archived' | 'Building';
}

export interface Stat {
    title: string;
    value: string;
    icon: React.ElementType;
}

export interface Wallet {
    name: string;
    icon: React.ElementType;
}

export interface Blockchain {
    name: string;
    logo: React.ElementType;
}

export interface Transaction {
  txHash: string;
  method: string;
  block: number;
  age: string;
  from: string;
  to: string;
  value: string;
}
