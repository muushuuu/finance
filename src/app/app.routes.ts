import { Routes } from '@angular/router';
import { TransactionsComponent } from './transactions/transactions.component';
import { ChartsComponent } from './charts/charts.component';
import { AddTransactionComponent } from './add-transaction/add-transaction.component';
import { RulesComponent } from './rules/rules.component';

export const routes: Routes = [
	{ path: '', pathMatch: 'full', redirectTo: 'transactions' },
	{ path: 'transactions', component: TransactionsComponent },
	{ path: 'charts', component: ChartsComponent },
	{ path: 'add', component: AddTransactionComponent },
	{ path: 'rules', component: RulesComponent },
	{ path: '**', redirectTo: 'transactions' }
];
