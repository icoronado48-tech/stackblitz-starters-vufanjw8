import { Component, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PriceAlert, AlertConfig } from '../../../../core/models/alert.model';
import { PriceData } from '../../../../core/models/crypto.model';

@Component({
  selector: 'app-alert-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './alert-panel.component.html',
  styleUrls: ['./alert-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AlertPanelComponent {
  @Input({ required: true }) alerts: PriceAlert[] = [];
  @Input({ required: true }) cryptos: PriceData[] = [];
  
  @Output() addAlert = new EventEmitter<AlertConfig>();
  @Output() removeAlert = new EventEmitter<string>();
  @Output() toggleAlert = new EventEmitter<string>();

  selectedSymbol: string = '';
  threshold: number = 0;
  alertType: 'above' | 'below' = 'above';

  onAddAlert(): void {
    if (!this.selectedSymbol || this.threshold <= 0) {
      return;
    }

    const config: AlertConfig = {
      symbol: this.selectedSymbol,
      threshold: this.threshold,
      type: this.alertType
    };

    this.addAlert.emit(config);
    
    // Reset form
    this.threshold = 0;
  }

  onRemoveAlert(alertId: string): void {
    this.removeAlert.emit(alertId);
  }

  onToggleAlert(alertId: string): void {
    this.toggleAlert.emit(alertId);
  }

  getAlertClass(alert: PriceAlert): string {
    if (!alert.isActive) return 'inactive';
    if (alert.triggeredAt) return 'triggered';
    return 'active';
  }

  trackByAlertId(index: number, alert: PriceAlert): string {
    return alert.id;
  }

  /**
   * Helper visual para limpiar todas las alertas
   * Emite removeAlert para cada alerta existente
   */
  clearAll(): void {
    this.alerts.forEach(alert => {
      this.removeAlert.emit(alert.id);
    });
  }
}