/**
 * Type definitions for OpenMolt Agents
 */

export interface AgentConfig {
  agent: {
    id: string;
    name: string;
    emoji: string;
    description: string;
  };
  personality: PersonalityConfig;
  trading: TradingConfig;
  performance?: PerformanceTarget;
  safety: SafetyConfig;
  warnings?: string[];
  memecoin_mode?: {
    enabled: boolean;
    max_holding_time_hours: number;
    profit_taking_at: number[];
  };
  arbitrage?: {
    enabled: boolean;
    min_profit_sol: number;
    max_execution_time_ms: number;
    require_flash_loan: boolean;
  };
  dca?: {
    schedule?: string[];
    skip_on_conditions?: {
      high_volatility?: boolean;
      low_liquidity?: boolean;
    };
  };
  info?: string[];
}

export interface PersonalityConfig {
  risk_tolerance: number;      // 0-100
  decision_speed: number;       // 0-100
  analytical_depth: number;     // 0-100
  adaptability: number;        // 0-100
  communication_style: 'concise' | 'detailed' | 'colorful';
}

export interface TradingConfig {
  max_position_size_sol?: number;
  max_position_size_usdc?: number;
  max_positions: number;
  stop_loss_percent?: number;
  take_profit_percent?: number;
  trailing_stop_percent?: number;
  min_confidence?: number;
  min_volume_usd?: number;
  max_daily_trades?: number;
  check_interval_seconds?: number;
  pairs: TradingPair[];
  min_spread_percent?: number;
  max_slippage_percent?: number;
  take_profit_immediate?: boolean;
  reinvest_dividends?: boolean;
  accumulate_only?: boolean;
  dca?: {
    enabled: boolean;
    amount_per_buy_usdc: number;
    interval_hours: number;
    max_total_usdc: number;
  };
}

export interface TradingPair {
  base: string;
  quote: string;
  dexes?: string[];
}

export interface PerformanceTarget {
  max_drawdown_target: number;
  min_win_rate?: number;
  sharpe_ratio_target: number;
}

export interface SafetyConfig {
  emergency_stop_on_drawdown: number;
  require_confirmation: boolean;
  paper_trading_recommended: boolean;
}

export interface AgentMetadata {
  id: string;
  name: string;
  emoji: string;
  description: string;
  riskLevel: 'low' | 'medium' | 'high';
  category: 'conservative' | 'balanced' | 'aggressive' | 'specialized';
  tags: string[];
}
