import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceData, StatisticsData } from '../../../../core/models/crypto.model';
import { AlertStatus } from '../../../../core/models/alert.model';
import { HighlightChangeDirective } from '../../../../shared/directives/highlight-change.directive';

@Component({
  selector: 'app-crypto-card',
  standalone: true,
  imports: [CommonModule, HighlightChangeDirective],
  templateUrl: './crypto-card.component.html',
  styleUrls: ['./crypto-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CryptoCardComponent {
  @Input({ required: true }) crypto!: PriceData;
  @Input() statistics: StatisticsData | null = null;
  @Input() alertStatus: AlertStatus = AlertStatus.NORMAL;
  @Input() hasActiveAlert: boolean = false;
  
  @Output() alertClick = new EventEmitter<string>();

  // 🔹 Exponer Math para usar en template
  Math = Math;

  get isPositive(): boolean {
    return this.crypto.changePercent >= 0;
  }

  get cardClass(): string {
    switch (this.alertStatus) {
      case AlertStatus.WARNING:
        return 'card-warning';
      case AlertStatus.SUCCESS:
        return 'card-success';
      case AlertStatus.DANGER:
        return 'card-danger';
      default:
        return '';
    }
  }

  onAlertClick(): void {
    this.alertClick.emit(this.crypto.symbol);
  }

  formatNumber(value: number, decimals: number = 2): string {
    return value.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  formatPrice(price: number): string {
    if (price < 1) {
      return price.toFixed(6);
    } else if (price < 100) {
      return price.toFixed(4);
    } else {
      return price.toFixed(2);
    }
  }

  formatVolume(value: number): string {
    if (value >= 1e9) {
      return `$${(value / 1e9).toFixed(2)}B`;
    }
    if (value >= 1e6) {
      return `$${(value / 1e6).toFixed(2)}M`;
    }
    if (value >= 1e3) {
      return `$${(value / 1e3).toFixed(2)}K`;
    }
    return `$${value.toFixed(2)}`;
  }

  // ============================================
  // 🎨 HELPERS VISUALES (SOLO UI)
  // ============================================

  /**
   * Retorna el emoji/icono del crypto
   */
  getCryptoIcon(symbol: string): string {
    const icons: Record<string, string> = {
      'BTC': '₿',
      'ETH': 'Ξ',
      'SOL': '◎',
      'ADA': '₳',
      'BNB': '🔶'
    };
    return icons[symbol] || '●';
  }

  /**
   * Genera un path SVG simulando un mini chart
   * Basado en el historial de precios si está disponible
   */
  getChartPath(): string {
    const priceHistory = this.statistics?.priceHistory || [];
    
    if (priceHistory.length < 2) {
      // Path por defecto si no hay datos
      return this.generateDefaultPath();
    }

    const width = 200;
    const height = 60;
    const padding = 5;
    
    // Normalizar precios al rango del SVG
    const prices = priceHistory.slice(-20); // Últimos 20 puntos
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;
    
    const points = prices.map((price, index) => {
      const x = (index / (prices.length - 1)) * width;
      const normalizedPrice = (price - minPrice) / priceRange;
      const y = height - padding - (normalizedPrice * (height - padding * 2));
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    });
    
    // Crear path: mover al primer punto, luego líneas suaves
    const pathData = `M ${points[0]} ${points.slice(1).map(p => `L ${p}`).join(' ')}`;
    
    // Cerrar el path para el área (fill)
    const lastPoint = points[points.length - 1].split(',')[0];
    const closedPath = `${pathData} L ${lastPoint},${height} L 0,${height} Z`;
    
    return closedPath;
  }

  /**
   * Genera un path SVG por defecto cuando no hay datos
   */
  private generateDefaultPath(): string {
    const isUp = this.isPositive;
    const width = 200;
    const height = 60;
    
    // Generar curva aleatoria pero consistente basada en el símbolo
    const seed = this.crypto.symbol.charCodeAt(0) + this.crypto.symbol.charCodeAt(1);
    const points: string[] = [];
    
    for (let i = 0; i <= 20; i++) {
      const x = (i / 20) * width;
      const noise = Math.sin(seed + i * 0.5) * 10;
      const trend = isUp ? -i * 0.5 : i * 0.5;
      const y = (height / 2) + noise + trend;
      points.push(`${x.toFixed(2)},${Math.max(5, Math.min(height - 5, y)).toFixed(2)}`);
    }
    
    const pathData = `M ${points[0]} ${points.slice(1).map(p => `L ${p}`).join(' ')}`;
    const lastX = points[points.length - 1].split(',')[0];
    return `${pathData} L ${lastX},${height} L 0,${height} Z`;
  }
}