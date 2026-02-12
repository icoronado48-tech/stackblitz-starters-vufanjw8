import { Component, OnInit, OnDestroy, signal, computed, effect, Renderer2, Inject } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { CryptoDataService } from '../../../../core/services/crypto-data.service';
import { WorkerManagerService } from '../../../../core/services/worker-manager.service';
import { StatisticsData, PriceData } from '../../../../core/models/crypto.model';
import { AlertConfig } from '../../../../core/models/alert.model';
import { CryptoListComponent } from '../../components/crypto-list/crypto-list.component';
import { AlertPanelComponent } from '../../components/alert-panel/alert-panel.component';
import { TopGainersComponent } from '../../components/top-gainers/top-gainers.component';

@Component({
  selector: 'app-dashboard-container',
  standalone: true,
  imports: [
    CommonModule,
    CryptoListComponent,
    AlertPanelComponent,
    TopGainersComponent
  ],
  templateUrl: './dashboard-container.component.html',
  styleUrls: ['./dashboard-container.component.scss']
})
export class DashboardContainerComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  // 🔹 Math disponible en template
  Math = Math;

  // 🔹 Signals locales
  readonly statistics = signal<Map<string, StatisticsData>>(new Map());
  
  // 🎨 Signal para el tema (NUEVO - solo para UI)
  readonly currentTheme = signal<'light' | 'dark'>('dark');

  // 🧮 Computed para formato de market cap
  readonly formattedMarketCap = computed(() => {
    const value = this.totalMarketCap(); // 🔒 acceder al valor del signal
    if (value >= 1e12) {
      return `$${(value / 1e12).toFixed(2)}T`;
    }
    if (value >= 1e9) {
      return `$${(value / 1e9).toFixed(2)}B`;
    }
    return `$${value.toFixed(2)}`;
  });

  constructor(
    private cryptoService: CryptoDataService,
    private workerManager: WorkerManagerService,
    private renderer: Renderer2,
    @Inject(DOCUMENT) private document: Document
  ) {
    // Effect para sincronizar estadísticas del worker
    effect(() => {
      const prices = this.cryptos(); // 🔒 acceder al valor del signal
      if (prices.length > 0) {
        this.requestStatistics();
      }
    });

    // Cargar tema guardado del localStorage (NUEVO)
    this.loadThemePreference();
  }

  // 🔹 Getters que reemplazan propiedades para evitar TS2729
  get cryptos() { return this.cryptoService.rawPrices; }
  get alerts() { return this.cryptoService.alerts; }
  get topGainers() { return this.cryptoService.topGainers; }
  get topLosers() { return this.cryptoService.topLosers; }
  get averageChange() { return this.cryptoService.averageChange; }
  get totalMarketCap() { return this.cryptoService.totalMarketCap; }

  ngOnInit(): void {
    // Suscribirse al stream de precios
    this.cryptoService.getPriceStream()
      .pipe(takeUntil(this.destroy$))
      .subscribe();

    // Suscribirse a resultados del worker
    this.workerManager.getStatistics$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(stats => {
        this.updateStatistics(stats);
      });
  }

  /**
   * Solicita cálculos al Web Worker para cada criptomoneda
   */
  private requestStatistics(): void {
    const prices: PriceData[] = this.cryptos(); // 🔒 acceder al valor
    prices.forEach((crypto: PriceData) => {      // 🔒 tipo explícito
      const history = this.cryptoService.getPriceHistory(crypto.symbol);
      if (history.length >= 10) {
        this.workerManager.calculateStatistics(crypto.symbol, history, 20);
      }
    });
  }

  /**
   * Actualiza el mapa de estadísticas con los resultados del worker
   */
  private updateStatistics(stats: StatisticsData): void {
    this.statistics.update(current => {
      const updated = new Map(current);
      updated.set(stats.symbol, stats);
      return updated;
    });
  }

  /**
   * Handlers para alertas
   */
  onAddAlert(config: AlertConfig): void {
    this.cryptoService.addAlert(config);
  }

  onRemoveAlert(alertId: string): void {
    this.cryptoService.removeAlert(alertId);
  }

  onToggleAlert(alertId: string): void {
    this.cryptoService.toggleAlert(alertId);
  }

  onAlertConfigClick(symbol: string): void {
    console.log('Configure alert for:', symbol);
    // Aquí podrías abrir un modal o scroll al panel de alertas
  }

  // ============================================
  // 🎨 FUNCIONALIDAD DE TEMA (NUEVO - SOLO UI)
  // ============================================

  /**
   * Toggle entre dark y light theme
   */
  toggleTheme(): void {
    const newTheme = this.currentTheme() === 'dark' ? 'light' : 'dark';
    this.currentTheme.set(newTheme);
    this.applyTheme(newTheme);
    this.saveThemePreference(newTheme);
  }

  /**
   * Aplica el tema al documento
   */
  private applyTheme(theme: 'light' | 'dark'): void {
    if (theme === 'light') {
      this.renderer.setAttribute(this.document.documentElement, 'data-theme', 'light');
    } else {
      this.renderer.removeAttribute(this.document.documentElement, 'data-theme');
    }
  }

  /**
   * Guarda la preferencia del tema en localStorage
   */
  private saveThemePreference(theme: 'light' | 'dark'): void {
    try {
      localStorage.setItem('crypto-monitor-theme', theme);
    } catch (e) {
      console.warn('Could not save theme preference:', e);
    }
  }

  /**
   * Carga la preferencia del tema desde localStorage
   */
  private loadThemePreference(): void {
    try {
      const savedTheme = localStorage.getItem('crypto-monitor-theme') as 'light' | 'dark' | null;
      if (savedTheme) {
        this.currentTheme.set(savedTheme);
        this.applyTheme(savedTheme);
      }
    } catch (e) {
      console.warn('Could not load theme preference:', e);
    }
  }

  /**
   * Calcula "tiempo atrás" para el activity feed
   */
  getTimeAgo(timestamp: number): string {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    
    if (seconds < 60) return `${seconds}s ago`;
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}