import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService, Rule } from '../services/transaction.service';

@Component({
  selector: 'app-rules',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './rules.component.html',
  styleUrls: ['./rules.component.scss']
})
export class RulesComponent implements OnInit {
  rules = signal<Rule[]>([]);
  model: Partial<Rule> = { pattern: '', category: '' };

  constructor(private txService: TransactionService) {}

  async ngOnInit() {
    const list = await this.txService.getRules();
    this.rules.set(list || []);
  }

  async add() {
    if (!this.model.pattern || !this.model.category) return;
   
    const added = await this.txService.addRule(this.model.pattern!, this.model.category!);
    if (added) {
      this.rules.update(r => [added, ...r]);
      this.model = { pattern: '', category: '' };
    }
  }

  async remove(id: number) {
    // optionally implement remove via IPC if supported
    // @ts-ignore
    if (window?.electronAPI?.db?.removeRule) {
      // @ts-ignore
      await window.electronAPI.db.removeRule(id);
      this.rules.update(r => r.filter(x => x.id !== id));
    } else {
      this.rules.update(r => r.filter(x => x.id !== id));
    }
  }
}
