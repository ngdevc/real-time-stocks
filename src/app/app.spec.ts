import { TestBed } from '@angular/core/testing';
import { EMPTY } from 'rxjs';
import { App } from './app';
import { StockFeedService } from './services/stock-feed.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [{ provide: StockFeedService, useValue: { quotes$: EMPTY } }],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render dashboard title', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('Real-time stocks');
  });
});
