import { Injectable, signal, computed } from '@angular/core';
import { interval, map, Observable, shareReplay, tap } from 'rxjs';
import { CryptoAsset, CRYPTO_ASSETS_CONFIG, INITIAL_PRICES, PriceData } from '../models/crypto.model';
import { PriceAlert, AlertConfig } from '../models/alert.model';
import { generatePriceUpdate } from '../../shared/utils/price-generator.util';

@Injectable({
  providedIn: 'root'
})
export class CryptoDataService {
  // 🔥 WritableSignals - Estado base
  readonly rawPrices = signal<PriceData[]>([]);
  readonly alerts = signal<PriceAlert[]>([]);
  readonly priceHistory = signal<Map<string, number[]>>(new Map());

  // 🧮 Computed Signals - Cálculos derivados
  readonly topGainers = computed(() => 
    this.rawPrices()
      .filter(p => p.changePercent > 0)
      .sort((a, b) => b.changePercent - a.changePercent)
      .slice(0, 3)
  );

  readonly topLosers = computed(() => 
    this.rawPrices()
      .filter(p => p.changePercent < 0)
      .sort((a, b) => a.changePercent - b.changePercent)
      .slice(0, 3)
  );

  // ============================================
// AGREGAR/REEMPLAZAR ESTE COMPUTED EN crypto-data.service.ts
// ============================================

readonly averageChange = computed(() => {
  const prices = this.rawPrices();
  
  // Validar que hay precios
  if (!prices || prices.length === 0) {
    return 0;
  }
  
  // Calcular suma de cambios porcentuales
  const sum = prices.reduce((acc, p) => {
    // Asegurar que changePercent es un número válido
    const change = typeof p.changePercent === 'number' && !isNaN(p.changePercent) 
      ? p.changePercent 
      : 0;
    return acc + change;
  }, 0);
  
  // Calcular promedio
  const average = sum / prices.length;
  
  // Retornar con 2 decimales
  return Math.round(average * 100) / 100;
});

  readonly totalMarketCap = computed(() => 
    this.rawPrices().reduce((acc, p) => acc + p.marketCap, 0)
  );

  readonly filteredByAlert = computed(() => {
    const prices = this.rawPrices();
    const activeAlerts = this.alerts().filter(a => a.isActive);
    
    return prices.filter(price => {
      const alert = activeAlerts.find(a => a.symbol === price.symbol);
      if (!alert) return false;
      
      if (alert.type === 'above') {
        return price.price >= alert.threshold;
      } else {
        return price.price <= alert.threshold;
      }
    });
  });

  private priceStream$: Observable<PriceData[]>;
  private previousPrices = new Map<string, number>();

  constructor() {
    this.initializePrices();
    this.priceStream$ = this.createPriceStream();
  }

  /**
   * Inicializa los precios base para cada criptomoneda
   */
  private initializePrices(): void {
    const initialData: PriceData[] = CRYPTO_ASSETS_CONFIG.map(config => {
      const initialPrice = INITIAL_PRICES[config.symbol];
      this.previousPrices.set(config.symbol, initialPrice);
      
      return {
        ...config,
        price: initialPrice,
        previousPrice: initialPrice,
        changePercent: 0,
        changeAbsolute: 0,
        timestamp: Date.now()
      };
    });

    this.rawPrices.set(initialData);
    this.initializePriceHistory(initialData);
  }

  /**
   * Inicializa el historial de precios para cada activo
   */
  private initializePriceHistory(data: PriceData[]): void {
    const history = new Map<string, number[]>();
    data.forEach(asset => {
      history.set(asset.symbol, [asset.price]);
    });
    this.priceHistory.set(history);
  }

  /**
   * Crea el stream de precios simulado usando RxJS interval
   * Simula un WebSocket con actualización cada 200ms
   */
  private createPriceStream(): Observable<PriceData[]> {
    return interval(200).pipe(
      map(() => {
        const currentPrices = this.rawPrices();
        return currentPrices.map(asset => {
          const previousPrice = this.previousPrices.get(asset.symbol) || asset.price;
          const newPrice = generatePriceUpdate(previousPrice, asset.symbol);
          
          const changeAbsolute = newPrice - previousPrice;
          const changePercent = ((changeAbsolute / previousPrice) * 100);

          this.previousPrices.set(asset.symbol, newPrice);
          this.updatePriceHistory(asset.symbol, newPrice);

          return {
            ...asset,
            price: newPrice,
            previousPrice: previousPrice,
            changePercent: changePercent,
            changeAbsolute: changeAbsolute,
            timestamp: Date.now()
          };
        });
      }),
      tap(newPrices => {
        this.rawPrices.set(newPrices);
        this.checkAlerts(newPrices);
      }),
      shareReplay(1)
    );
  }

  /**
   * Actualiza el historial de precios manteniéndolo en un tamaño manejable
   */
  private updatePriceHistory(symbol: string, price: number): void {
    const currentHistory = this.priceHistory();
    const symbolHistory = currentHistory.get(symbol) || [];
    
    const updatedHistory = [...symbolHistory, price];
    // Mantener solo los últimos 100 precios para no saturar memoria
    if (updatedHistory.length > 100) {
      updatedHistory.shift();
    }

    const newHistory = new Map(currentHistory);
    newHistory.set(symbol, updatedHistory);
    this.priceHistory.set(newHistory);
  }

  /**
   * Verifica si alguna alerta fue disparada
   */
  private checkAlerts(prices: PriceData[]): void {
    const currentAlerts = this.alerts();
    const updatedAlerts = currentAlerts.map(alert => {
      const price = prices.find(p => p.symbol === alert.symbol);
      if (!price || !alert.isActive) return alert;

      const triggered = alert.type === 'above' 
        ? price.price >= alert.threshold
        : price.price <= alert.threshold;

      if (triggered && !alert.triggeredAt) {
        return { ...alert, triggeredAt: Date.now() };
      }

      return alert;
    });

    this.alerts.set(updatedAlerts);
  }

  /**
   * Obtiene el stream de precios
   */
  getPriceStream(): Observable<PriceData[]> {
    return this.priceStream$;
  }

  /**
   * Obtiene el historial de precios para un símbolo específico
   */
  getPriceHistory(symbol: string): number[] {
    return this.priceHistory().get(symbol) || [];
  }

  /**
   * Agrega una nueva alerta
   */
  addAlert(config: AlertConfig): void {
    const newAlert: PriceAlert = {
      id: `${config.symbol}-${Date.now()}`,
      symbol: config.symbol,
      threshold: config.threshold,
      type: config.type,
      isActive: true
    };

    this.alerts.update(alerts => [...alerts, newAlert]);
  }

  /**
   * Elimina una alerta
   */
  removeAlert(alertId: string): void {
    this.alerts.update(alerts => alerts.filter(a => a.id !== alertId));
  }

  /**
   * Actualiza el estado de una alerta
   */
  toggleAlert(alertId: string): void {
    this.alerts.update(alerts => 
      alerts.map(alert => 
        alert.id === alertId 
          ? { ...alert, isActive: !alert.isActive, triggeredAt: undefined }
          : alert
      )
    );
  }

  /**
   * Limpia las alertas disparadas
   */
  clearTriggeredAlerts(): void {
    this.alerts.update(alerts => 
      alerts.map(alert => ({ ...alert, triggeredAt: undefined }))
    );
  }
}