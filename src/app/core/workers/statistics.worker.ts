/// <reference lib="webworker" />

import { WorkerMessage, WorkerResponse, StatisticsData } from '../models/crypto.model';

/**
 * Web Worker dedicado a cálculos estadísticos pesados
 * Evita bloquear el hilo principal de la UI
 */

addEventListener('message', ({ data }: MessageEvent<WorkerMessage>) => {
  if (data.type === 'CALCULATE_STATISTICS' && data.payload) {
    const { symbol, prices, period = 20 } = data.payload;

    // Realizar cálculos pesados
    const movingAverage = calculateMovingAverage(prices, period);
    const volatility = calculateVolatility(prices);

    const result: StatisticsData = {
      symbol,
      movingAverage,
      volatility,
      priceHistory: prices.slice(-50) // Solo últimos 50 para optimizar
    };

    const response: WorkerResponse = {
      type: 'STATISTICS_RESULT',
      payload: result
    };

    postMessage(response);
  }
});

/**
 * Calcula el promedio móvil simple (SMA)
 * @param prices Array de precios históricos
 * @param period Período para el cálculo
 * @returns Promedio móvil
 */
function calculateMovingAverage(prices: number[], period: number): number {
  if (prices.length < period) {
    // Si no hay suficientes datos, calcular con lo disponible
    period = prices.length;
  }

  const relevantPrices = prices.slice(-period);
  const sum = relevantPrices.reduce((acc, price) => acc + price, 0);
  
  return sum / period;
}

/**
 * Calcula la volatilidad (desviación estándar)
 * @param prices Array de precios históricos
 * @returns Volatilidad como desviación estándar
 */
function calculateVolatility(prices: number[]): number {
  if (prices.length < 2) {
    return 0;
  }

  // Calcular media
  const mean = prices.reduce((acc, price) => acc + price, 0) / prices.length;

  // Calcular varianza
  const squaredDifferences = prices.map(price => Math.pow(price - mean, 2));
  const variance = squaredDifferences.reduce((acc, val) => acc + val, 0) / prices.length;

  // Desviación estándar
  const standardDeviation = Math.sqrt(variance);

  // Retornar como porcentaje
  return (standardDeviation / mean) * 100;
}

/**
 * Calcula el RSI (Relative Strength Index)
 * Útil para futuros desarrollos
 */
function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) {
    return 50; // Valor neutral
  }

  const changes: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    changes.push(prices[i] - prices[i - 1]);
  }

  const gains = changes.map(change => change > 0 ? change : 0);
  const losses = changes.map(change => change < 0 ? Math.abs(change) : 0);

  const avgGain = gains.slice(-period).reduce((a, b) => a + b, 0) / period;
  const avgLoss = losses.slice(-period).reduce((a, b) => a + b, 0) / period;

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  const rsi = 100 - (100 / (1 + rs));

  return rsi;
}

/**
 * Calcula Bandas de Bollinger
 * Útil para futuros desarrollos
 */
function calculateBollingerBands(prices: number[], period: number = 20, stdDevMultiplier: number = 2): {
  upper: number;
  middle: number;
  lower: number;
} {
  const sma = calculateMovingAverage(prices, period);
  const volatility = calculateVolatility(prices.slice(-period));
  
  const stdDev = (volatility / 100) * sma;

  return {
    upper: sma + (stdDevMultiplier * stdDev),
    middle: sma,
    lower: sma - (stdDevMultiplier * stdDev)
  };
}