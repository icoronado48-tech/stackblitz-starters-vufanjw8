import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PriceData, StatisticsData } from '../../../../core/models/crypto.model';
import { AlertStatus, PriceAlert } from '../../../../core/models/alert.model';
import { CryptoCardComponent } from '../crypto-card/crypto-card.component';

@Component({
  selector: 'app-crypto-list',
  standalone: true,
  imports: [CommonModule, CryptoCardComponent],
  templateUrl: './crypto-list.component.html',
  styleUrls: ['./crypto-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CryptoListComponent {
  @Input({ required: true }) cryptos: PriceData[] = [];
  @Input() statistics: Map<string, StatisticsData> = new Map();
  @Input() alerts: PriceAlert[] = [];
  
  @Output() alertConfigClick = new EventEmitter<string>();

  getStatisticsForSymbol(symbol: string): StatisticsData | null {
    return this.statistics.get(symbol) || null;
  }

  getAlertStatus(crypto: PriceData): AlertStatus {
    const alert = this.alerts.find(a => a.symbol === crypto.symbol && a.isActive);
    
    if (!alert || !alert.triggeredAt) {
      return AlertStatus.NORMAL;
    }

    if (alert.type === 'above' && crypto.price >= alert.threshold) {
      return AlertStatus.SUCCESS;
    }

    if (alert.type === 'below' && crypto.price <= alert.threshold) {
      return AlertStatus.WARNING;
    }

    return AlertStatus.NORMAL;
  }

  hasActiveAlert(symbol: string): boolean {
    return this.alerts.some(a => a.symbol === symbol && a.isActive);
  }

  onAlertClick(symbol: string): void {
    this.alertConfigClick.emit(symbol);
  }

  trackBySymbol(index: number, crypto: PriceData): string {
    return crypto.symbol;
  }
}