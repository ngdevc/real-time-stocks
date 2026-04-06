import { Injectable } from '@angular/core';
import { Observable, Subject, interval, map } from 'rxjs';
import { environment } from '../../environments/environment';
import type { StockQuotePayload } from '../models/stock-quote';

type MockRow = {
  name: string;
  p: number;
  dh: number;
  dl: number;
  w52h: number;
  w52l: number;
};

@Injectable({ providedIn: 'root' })
export class StockFeedService {
  private readonly quotesSubject = new Subject<StockQuotePayload[]>();
  readonly quotes$: Observable<StockQuotePayload[]> = this.quotesSubject.asObservable();

  private readonly mockRows: Record<string, MockRow> = {
    AAPL: { name: 'Apple Inc.', p: 212.5, dh: 216, dl: 208, w52h: 260, w52l: 169 },
    GOOGL: { name: 'Alphabet Inc.', p: 165.2, dh: 168.5, dl: 162, w52h: 207, w52l: 140 },
    MSFT: { name: 'Microsoft Corp.', p: 378.4, dh: 382, dl: 374, w52h: 468, w52l: 344 },
    TSLA: { name: 'Tesla Inc.', p: 248.1, dh: 252, dl: 244, w52h: 488, w52l: 214 },
  };

  constructor() {
    if (environment.stockFeed.useMock) {
      this.startMockFeed();
    } else {
      this.startWebSocketFeed();
    }
  }

  private startMockFeed(): void {
    interval(2200)
      .pipe(map(() => this.buildMockQuotes()))
      .subscribe((q) => this.quotesSubject.next(q));
  }

  private buildMockQuotes(): StockQuotePayload[] {
    const now = Date.now();
    return Object.entries(this.mockRows).map(([symbol, m]) => {
      const delta = (Math.random() - 0.5) * 1.4;
      m.p = Math.max(m.dl * 0.97, Math.min(m.dh * 1.03, m.p + delta));
      return {
        symbol,
        name: m.name,
        currentPrice: Math.round(m.p * 100) / 100,
        dayHigh: m.dh,
        dayLow: m.dl,
        week52High: m.w52h,
        week52Low: m.w52l,
        updatedAt: now,
      };
    });
  }

  private startWebSocketFeed(): void {
    const connect = () => {
      const ws = new WebSocket(environment.stockFeed.wsUrl);
      ws.onmessage = (ev: MessageEvent) => {
        try {
          const msg = JSON.parse(String(ev.data)) as {
            type?: string;
            payload?: StockQuotePayload[];
          };
          if (msg.type === 'quotes' && Array.isArray(msg.payload)) {
            this.quotesSubject.next(msg.payload);
          }
        } catch {
          /* ignore malformed */
        }
      };
      ws.onclose = () => {
        setTimeout(connect, 3000);
      };
      ws.onerror = () => {
        try {
          ws.close();
        } catch {
          /* noop */
        }
      };
    };
    connect();
  }
}
