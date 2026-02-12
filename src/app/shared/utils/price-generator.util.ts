/**
 * Utilidad para generar variaciones de precio realistas
 * Implementa Random Walk con características específicas por activo
 */

interface VolatilityConfig {
  baseVolatility: number;
  maxChange: number;
  trendBias: number;
}

const VOLATILITY_CONFIGS: Record<string, VolatilityConfig> = {
  'BTC': {
    baseVolatility: 0.0008,  // 0.08% base
    maxChange: 0.015,         // 1.5% máximo
    trendBias: 0.0001        // Leve tendencia alcista
  },
  'ETH': {
    baseVolatility: 0.0012,  // 0.12% base
    maxChange: 0.02,          // 2% máximo
    trendBias: 0.00008
  },
  'SOL': {
    baseVolatility: 0.002,   // 0.2% base - más volátil
    maxChange: 0.03,          // 3% máximo
    trendBias: 0.00005
  },
  'ADA': {
    baseVolatility: 0.0015,
    maxChange: 0.025,
    trendBias: 0.00003
  },
  'BNB': {
    baseVolatility: 0.001,
    maxChange: 0.018,
    trendBias: 0.00006
  }
};

/**
 * Genera una nueva actualización de precio usando Random Walk
 * @param currentPrice Precio actual
 * @param symbol Símbolo del activo
 * @returns Nuevo precio
 */
export function generatePriceUpdate(currentPrice: number, symbol: string): number {
  const config = VOLATILITY_CONFIGS[symbol] || VOLATILITY_CONFIGS['BTC'];
  
  // Generar cambio aleatorio con distribución normal (Box-Muller)
  const u1 = Math.random();
  const u2 = Math.random();
  const randStdNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.sin(2.0 * Math.PI * u2);
  
  // Aplicar volatilidad y bias
  let changePercent = (randStdNormal * config.baseVolatility) + config.trendBias;
  
  // Limitar cambio máximo
  changePercent = Math.max(-config.maxChange, Math.min(config.maxChange, changePercent));
  
  // Calcular nuevo precio
  let newPrice = currentPrice * (1 + changePercent);
  
  // Asegurar que el precio no sea negativo
  newPrice = Math.max(0.000001, newPrice);
  
  // Redondear según el rango del precio
  if (newPrice < 1) {
    return parseFloat(newPrice.toFixed(6));
  } else if (newPrice < 100) {
    return parseFloat(newPrice.toFixed(4));
  } else {
    return parseFloat(newPrice.toFixed(2));
  }
}

/**
 * Genera un conjunto de precios históricos simulados
 * Útil para inicialización
 */
export function generateHistoricalPrices(
  initialPrice: number,
  symbol: string,
  count: number = 100
): number[] {
  const prices: number[] = [initialPrice];
  
  for (let i = 1; i < count; i++) {
    const newPrice = generatePriceUpdate(prices[i - 1], symbol);
    prices.push(newPrice);
  }
  
  return prices;
}