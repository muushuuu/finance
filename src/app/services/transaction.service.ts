import { Injectable, signal, Signal } from '@angular/core';

export interface Transaction {
  id: number;
  date: string;
  label: string;
  cost: number;
  category?: string;
}

export interface Rule {
  id: number;
  pattern: string;
  category: string;
}

@Injectable({ providedIn: 'root' })
export class TransactionService {
 

   async getTransactions(): Promise<Transaction[]> {
    try {
      if (typeof window !== 'undefined') {
        const w = window as any;
        if (w?.electronAPI?.db?.getTransactions) {
          const rows = await w.electronAPI.db.getTransactions();
          try { localStorage.setItem('finance:transactions', JSON.stringify(rows)); } catch {}
          return rows as Transaction[];
        }

        try {
          const raw = localStorage.getItem('finance:transactions');
          if (raw) return JSON.parse(raw) as Transaction[];
        } catch (e) {
          console.warn('Could not read transactions from localStorage', e);
        }
      }
    } catch (err) {
      console.error('getTransactions error', err);
    }
    return [];
  }

   async addTransaction( date: string,
  label: string,
  cost: number,
  category?: string) {
    // Helpful diagnostics and a short polling wait for the preload API.
    if (typeof window === 'undefined') {
      console.warn('addTransaction: window is undefined (probably server-side rendering)');
      return null;
    }

    const w = window as any;
    // Electron path
    if (w?.electronAPI?.db?.addTransaction) {
      try {
        const row = await w.electronAPI.db.addTransaction({ date, label, cost, category });
        return row as Transaction;
      } catch (err) {
        console.error('addTransaction error (electron)', err);
        return null;
      }
    }

    // Browser fallback: persist to localStorage and return created rule-like object
    try {
      const current: Transaction[] = (() => {
        try { return JSON.parse(localStorage.getItem('finance:transactions') || '[]') as Transaction[]; } catch { return []; }
      })();
      const nextId = current.reduce((m, r) => Math.max(m, r.id), 0) + 1;
      const newTransaction: Transaction = { id: nextId, date, label, cost, category };
      const updated = [newTransaction, ...current];
      try { localStorage.setItem('finance:transactions', JSON.stringify(updated)); } catch {}
      return newTransaction;
    } catch (err) {
      console.error('addTransaction error (browser fallback)', err);
    }

    return null;
  }

  // Rules management (stored in SQLite rules table)
  async getRules(): Promise<Rule[]> {
    try {
      if (typeof window !== 'undefined') {
        const w = window as any;
        if (w?.electronAPI?.db?.getRules) {
          const rows = await w.electronAPI.db.getRules();
          try { localStorage.setItem('finance:rules', JSON.stringify(rows)); } catch {}
          return rows as Rule[];
        }

        try {
          const raw = localStorage.getItem('finance:rules');
          if (raw) return JSON.parse(raw) as Rule[];
        } catch (e) {
          console.warn('Could not read rules from localStorage', e);
        }
      }
    } catch (err) {
      console.error('getRules error', err);
    }
    return [];
  }

  async addRule(pattern: string, category: string) {
    // Helpful diagnostics and a short polling wait for the preload API.
    if (typeof window === 'undefined') {
      console.warn('addRule: window is undefined (probably server-side rendering)');
      return null;
    }

    const w = window as any;
    // Electron path
    if (w?.electronAPI?.db?.addRule) {
      try {
        const row = await w.electronAPI.db.addRule({ pattern, category });
        return row as Rule;
      } catch (err) {
        console.error('addRule error (electron)', err);
        return null;
      }
    }

    // Browser fallback: persist to localStorage and return created rule-like object
    try {
      const current: Rule[] = (() => {
        try { return JSON.parse(localStorage.getItem('finance:rules') || '[]') as Rule[]; } catch { return []; }
      })();
      const nextId = current.reduce((m, r) => Math.max(m, r.id), 0) + 1;
      const newRule: Rule = { id: nextId, pattern, category };
      const updated = [newRule, ...current];
      try { localStorage.setItem('finance:rules', JSON.stringify(updated)); } catch {}
      return newRule;
    } catch (err) {
      console.error('addRule error (browser fallback)', err);
    }

    return null;
  }

  async updateTransaction(id: number, category?: string) {
    // Update a transaction's category
    if (typeof window === 'undefined') {
      console.warn('updateTransaction: window is undefined (probably server-side rendering)');
      return null;
    }

    const w = window as any;
    // Electron path
    if (w?.electronAPI?.db?.updateTransaction) {
      try {
        const row = await w.electronAPI.db.updateTransaction(id, category);
        return row as Transaction;
      } catch (err) {
        console.error('updateTransaction error (electron)', err);
        return null;
      }
    }

    // Browser fallback: update localStorage
    try {
      const current: Transaction[] = (() => {
        try { return JSON.parse(localStorage.getItem('finance:transactions') || '[]') as Transaction[]; } catch { return []; }
      })();
      const updated = current.map(t => t.id === id ? { ...t, category } : t);
      try { localStorage.setItem('finance:transactions', JSON.stringify(updated)); } catch {}
      const tx = updated.find(t => t.id === id);
      return tx || null;
    } catch (err) {
      console.error('updateTransaction error (browser fallback)', err);
    }

    return null;
  }
}
