import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { PriceTrend, StockQuotePayload } from '../models/stock-quote';
import { StockFeedService } from '../services/stock-feed.service';
import { StockCardComponent } from '../stock-card/stock-card.component';
import { environment } from '../../environments/environment';

const SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'TSLA'] as const;

type CardVm = {
  enabled: boolean;
  quote: StockQuotePayload | null;
  lastPrice: number | null;
  direction: Exclude<PriceTrend, 'off'>;
};

@Component({
  selector: 'app-stock-dashboard',
  imports: [StockCardComponent],
  templateUrl: './stock-dashboard.component.html',
  styleUrl: './stock-dashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockDashboardComponent {
  protected readonly symbols = [...SYMBOLS];
  protected readonly feedMode = environment.stockFeed.useMock ? 'Mock feed' : 'Live WebSocket';

  private readonly cards = signal<Record<string, CardVm>>(this.initialCards());

  constructor() {
    const feed = inject(StockFeedService);
    const destroyRef = inject(DestroyRef);
    feed.quotes$.pipe(takeUntilDestroyed(destroyRef)).subscribe((quotes) => this.mergeQuotes(quotes));
  }

  protected snapshot(symbol: string): CardVm {
    return this.cards()[symbol] ?? this.emptyCard();
  }

  protected trend(symbol: string): PriceTrend {
    const c = this.cards()[symbol];
    if (!c?.enabled) {
      return 'off';
    }
    return c.direction;
  }

  protected toggle(symbol: string): void {
    this.cards.update((m) => {
      const cur = m[symbol];
      if (!cur) {
        return m;
      }
      const enabled = !cur.enabled;
      return {
        ...m,
        [symbol]: {
          ...cur,
          enabled,
          lastPrice: enabled ? (cur.quote?.currentPrice ?? null) : cur.lastPrice,
          direction: enabled ? 'flat' : cur.direction,
        },
      };
    });
  }

  private mergeQuotes(quotes: StockQuotePayload[]): void {
    this.cards.update((m) => {
      const next = { ...m };
      for (const q of quotes) {
        const c = next[q.symbol];
        if (!c?.enabled) {
          continue;
        }
        let direction: Exclude<PriceTrend, 'off'> = 'flat';
        const prev = c.lastPrice;
        if (prev != null) {
          if (q.currentPrice > prev) {
            direction = 'up';
          } else if (q.currentPrice < prev) {
            direction = 'down';
          }
        }
        next[q.symbol] = {
          ...c,
          quote: q,
          lastPrice: q.currentPrice,
          direction,
        };
      }
      return next;
    });
  }

  private initialCards(): Record<string, CardVm> {
    return Object.fromEntries(
      SYMBOLS.map((s) => [
        s,
        {
          enabled: true,
          quote: null,
          lastPrice: null,
          direction: 'flat' as const,
        },
      ]),
    );
  }

  private emptyCard(): CardVm {
    return {
      enabled: true,
      quote: null,
      lastPrice: null,
      direction: 'flat',
    };
  }
}
