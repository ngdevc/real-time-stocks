import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import type { PriceTrend } from '../models/stock-quote';

@Component({
  selector: 'app-stock-card',
  imports: [CurrencyPipe],
  templateUrl: './stock-card.component.html',
  styleUrl: './stock-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockCardComponent {
  readonly symbol = input.required<string>();
  readonly name = input<string>('');
  readonly currentPrice = input<number | null>(null);
  readonly dayHigh = input<number | null>(null);
  readonly dayLow = input<number | null>(null);
  readonly week52High = input<number | null>(null);
  readonly week52Low = input<number | null>(null);
  readonly enabled = input(true);
  readonly trend = input<PriceTrend>('flat');

  readonly toggled = output<void>();

  protected onSwitchClick(event: Event): void {
    event.stopPropagation();
    this.toggled.emit();
  }
}
