import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceData } from '../../../../core/models/crypto.model';

@Component({
  selector: 'app-top-gainers',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './top-gainers.component.html',
  styleUrls: ['./top-gainers.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TopGainersComponent {
  @Input({ required: true }) gainers: PriceData[] = [];
  @Input({ required: true }) losers: PriceData[] = [];
  @Input({ required: true }) averageChange: number = 0;

  // Exponer Math para usar en template
  Math = Math;

  trackBySymbol(index: number, crypto: PriceData): string {
    return crypto.symbol;
  }

  formatPercent(value: number): string {
    return value.toFixed(2);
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

  /**
   * Calcula el ancho de la barra de progreso
   * Escala logarítmica para mejor visualización
   */
  getBarWidth(value: number): number {
    const absValue = Math.abs(value);
    
    // Si es 0, retornar 0
    if (absValue === 0) {
      return 0;
    }
    
    // Escalado para que valores pequeños sean visibles
    // y valores grandes no excedan 100%
    let width: number;
    
    if (absValue < 1) {
      // Para cambios pequeños (< 1%), escalar más agresivamente
      width = absValue * 50; // 1% = 50%
    } else if (absValue < 5) {
      // Para cambios medianos (1-5%), escalar moderadamente
      width = 50 + (absValue - 1) * 10; // 1% = 50%, 5% = 90%
    } else {
      // Para cambios grandes (> 5%), limitar al 95%
      width = Math.min(95, 50 + (absValue - 1) * 10);
    }
    
    return Math.max(2, Math.min(100, width)); // Entre 2% y 100%
  }
}