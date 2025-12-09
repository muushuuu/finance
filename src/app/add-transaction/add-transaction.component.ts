import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TransactionService } from '../services/transaction.service';

@Component({
  selector: 'app-add-transaction',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-transaction.component.html',
  styleUrls: ['./add-transaction.component.scss']
})
export class AddTransactionComponent {
  model = {
    date: '',
    label: '',
    cost: 0,
    category: ''
  };

  constructor(private txService: TransactionService) {}

  submit() {
    if (!this.model.date || !this.model.label) return;
    this.txService.addTransaction(
      this.model.date,
      this.model.label,
       Number(this.model.cost),
     this.model.category || undefined
    );
    this.model = { date: '', label: '', cost: 0, category: '' };
  }
}
