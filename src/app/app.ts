import { Component } from '@angular/core';
import { StockDashboardComponent } from './stock-dashboard/stock-dashboard.component';

@Component({
  selector: 'app-root',
  imports: [StockDashboardComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}
