import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterModule } from '@angular/router';

declare global {
  interface Window {
  electronAPI: {
    sendMessage: (message: string) => void;
    db?: {
      getTransactions?: () => Promise<any>;
      addTransaction?: (tx: any) => Promise<any>;
      getRules?: () => Promise<any>;
      addRule?: (rule: any) => Promise<any>;
      removeRule?: (id: number) => Promise<any>;
    }
  }
  }
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterModule],
  templateUrl: './app.html',
  styleUrls: ['./app.scss']
})

export class App {
  protected readonly title = signal('finance');
    sendMessage() { window.electronAPI.sendMessage("Hello from Angular!"); }

}
