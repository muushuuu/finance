import { Component, signal, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Rule, Transaction, TransactionService } from '../services/transaction.service';

type SortDirection = 'asc' | 'desc' | null;

@Component({
  selector: 'app-transactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss']
})
export class TransactionsComponent {
  rules = signal<Rule[]>([]);
  transactions = signal<Transaction[]>([]);
  editingCategoryId = signal<number | null>(null);
  selectedCategory = signal<string | null>(null);
  
  // Sorting state
  sortField = signal<keyof Transaction | null>(null);
  sortDirection = signal<SortDirection>(null);
  originalTransactions: Transaction[] = [];

  constructor(private txService: TransactionService) {}

  async ngOnInit() {
    const rulesList = await this.txService.getRules();
    this.rules.set(rulesList || []);
    const transactionsList = await this.txService.getTransactions();
    this.transactions.set(transactionsList || []);
    this.originalTransactions = transactionsList || [];
  }

  // Get unique categories from rules to display in dropdown
  getAvailableCategories(): string[] {
    const categories = this.rules().map(r => r.category);
    return [...new Set(categories)].sort();
  }

  // Start editing category for a transaction
  startEditCategory(txId: number, currentCategory?: string) {
    this.editingCategoryId.set(txId);
    this.selectedCategory.set(currentCategory || null);
  }

  // Cancel editing
  cancelEditCategory() {
    this.editingCategoryId.set(null);
    this.selectedCategory.set(null);
  }

  // Save category change
  async saveCategory(txId: number) {
    const newCategory = this.selectedCategory();
    const result = await this.txService.updateTransaction(txId, newCategory || undefined);
    if (result) {
      // Update the signal with the modified transaction
      this.transactions.update(txs =>
        txs.map(t => t.id === txId ? { ...t, category: newCategory || undefined } : t)
      );
      this.editingCategoryId.set(null);
      this.selectedCategory.set(null);
    }
  }

  trackById(_: number, item: any) {
    return item.id;
  }

  // Sort by field with toggle: asc -> desc -> none -> asc ...
  sortBy(field: keyof Transaction) {
    const currentField = this.sortField();
    const currentDir = this.sortDirection();

    // If clicking the same field, toggle direction
    if (currentField === field) {
      if (currentDir === 'asc') {
        this.sortDirection.set('desc');
      } else if (currentDir === 'desc') {
        this.sortDirection.set(null);
        this.sortField.set(null);
        // Restore original order
        this.transactions.set([...this.originalTransactions]);
        return;
      }
    } else {
      // Clicking a different field, start with asc
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }

    // Apply sort
    this.transactions.update(txs => {
      const sorted = [...txs].sort((a, b) => {
        const aVal = a[field];
        const bVal = b[field];

        // Handle undefined/null values
        if (aVal === undefined || aVal === null) return 1;
        if (bVal === undefined || bVal === null) return -1;

        // Compare values
        if (aVal < bVal) return -1;
        if (aVal > bVal) return 1;
        return 0;
      });

      // Reverse if descending
      if (this.sortDirection() === 'desc') {
        sorted.reverse();
      }

      return sorted;
    });
  }

  // Get sort icon for a column header
  getSortIcon(field: keyof Transaction): string {
    if (this.sortField() !== field) {
      return '⇅'; // neutral arrow
    }
    return this.sortDirection() === 'asc' ? '↑' : '↓'; // up or down
  }
}
   
