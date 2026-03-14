/**
 * Agent Configuration Validator
 */

import { z } from 'zod';
import { AgentConfig } from './types';

// Validation schemas
const PersonalitySchema = z.object({
  risk_tolerance: z.number().min(0).max(100),
  decision_speed: z.number().min(0).max(100),
  analytical_depth: z.number().min(0).max(100),
  adaptability: z.number().min(0).max(100),
  communication_style: z.enum(['concise', 'detailed', 'colorful'])
});

const TradingPairSchema = z.object({
  base: z.string().min(1),
  quote: z.string().min(1),
  dexes: z.array(z.string()).optional()
});

const TradingSchema = z.object({
  max_position_size_sol: z.number().positive().optional(),
  max_position_size_usdc: z.number().positive().optional(),
  max_positions: z.number().min(1).max(10),
  stop_loss_percent: z.number().min(1).max(50).optional(),
  take_profit_percent: z.number().min(1).max(100).optional(),
  trailing_stop_percent: z.number().min(1).max(20).optional(),
  min_confidence: z.number().min(0).max(100).optional(),
  min_volume_usd: z.number().min(0).optional(),
  max_daily_trades: z.number().min(1).max(100).optional(),
  check_interval_seconds: z.number().min(5).max(3600).optional(),
  pairs: z.array(TradingPairSchema).min(1),
  min_spread_percent: z.number().positive().optional(),
  max_slippage_percent: z.number().positive().optional(),
  take_profit_immediate: z.boolean().optional(),
  reinvest_dividends: z.boolean().optional(),
  accumulate_only: z.boolean().optional(),
  dca: z.object({
    enabled: z.boolean(),
    amount_per_buy_usdc: z.number().positive(),
    interval_hours: z.number().min(1).max(168),
    max_total_usdc: z.number().positive()
  }).optional()
});

const SafetySchema = z.object({
  emergency_stop_on_drawdown: z.number().min(1).max(100),
  require_confirmation: z.boolean(),
  paper_trading_recommended: z.boolean()
});

const PerformanceSchema = z.object({
  max_drawdown_target: z.number().min(0).max(100),
  min_win_rate: z.number().min(0).max(100).optional(),
  sharpe_ratio_target: z.number().nonnegative()
});

const AgentSchema = z.object({
  agent: z.object({
    id: z.string().min(1).regex(/^[a-z0-9-]+$/),
    name: z.string().min(1).max(50),
    emoji: z.string().min(1).max(10), // Emojis can be multi-byte
    description: z.string().min(10).max(200)
  }),
  personality: PersonalitySchema,
  trading: TradingSchema,
  performance: PerformanceSchema.optional(),
  safety: SafetySchema,
  warnings: z.array(z.string()).optional(),
  memecoin_mode: z.object({
    enabled: z.boolean(),
    max_holding_time_hours: z.number().min(1).max(168),
    profit_taking_at: z.array(z.number())
  }).optional(),
  arbitrage: z.object({
    enabled: z.boolean(),
    min_profit_sol: z.number().positive(),
    max_execution_time_ms: z.number().positive(),
    require_flash_loan: z.boolean()
  }).optional(),
  dca: z.object({
    schedule: z.array(z.string()).optional(),
    skip_on_conditions: z.object({
      high_volatility: z.boolean().optional(),
      low_liquidity: z.boolean().optional()
    }).optional()
  }).optional(),
  info: z.array(z.string()).optional()
}).superRefine((config, ctx) => {
  const isArbitrage = config.arbitrage?.enabled === true;
  const isDca = config.trading.dca?.enabled === true;

  if (!isArbitrage && !isDca && config.trading.stop_loss_percent === undefined) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['trading', 'stop_loss_percent'],
      message: 'Required for non-arbitrage strategies'
    });
  }

  if (!isDca) {
    if (config.trading.min_confidence === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['trading', 'min_confidence'],
        message: 'Required for non-DCA strategies'
      });
    }

    if (config.trading.min_volume_usd === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['trading', 'min_volume_usd'],
        message: 'Required for non-DCA strategies'
      });
    }

    if (config.trading.max_daily_trades === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['trading', 'max_daily_trades'],
        message: 'Required for non-DCA strategies'
      });
    }

    if (config.trading.check_interval_seconds === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['trading', 'check_interval_seconds'],
        message: 'Required for non-DCA strategies'
      });
    }
  }

  if (isArbitrage) {
    if (config.trading.min_spread_percent === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['trading', 'min_spread_percent'],
        message: 'Required for arbitrage strategies'
      });
    }

    if (config.trading.max_slippage_percent === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['trading', 'max_slippage_percent'],
        message: 'Required for arbitrage strategies'
      });
    }
  }

  if (isDca && config.dca?.schedule?.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['dca', 'schedule'],
      message: 'If provided, schedule must contain at least one time'
    });
  }
});

export class ValidationError extends Error {
  constructor(
    message: string,
    public errors: string[]
  ) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Validate agent configuration
 */
export function validateAgent(config: unknown): AgentConfig {
  try {
    const validated = AgentSchema.parse(config);
    return validated as AgentConfig;
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
      throw new ValidationError('Invalid agent configuration', errors);
    }
    throw error;
  }
}

/**
 * Validate agent configuration and return detailed report
 */
export function validateAgentDetailed(config: unknown): {
  valid: boolean;
  config?: AgentConfig;
  errors?: string[];
  warnings?: string[];
} {
  try {
    const validated = AgentSchema.parse(config);

    // Additional safety checks
    const warnings: string[] = [];

    if (validated.personality.risk_tolerance >= 80) {
      warnings.push('⚠️  High risk tolerance - ensure user understands risks');
    }

    if ((validated.trading.max_daily_trades ?? 0) > 50) {
      warnings.push('⚠️  High daily trade limit - monitor for API rate limits');
    }

    if (validated.memecoin_mode?.enabled && !validated.safety.paper_trading_recommended) {
      warnings.push('⚠️  Memecoin trading should recommend paper mode first');
    }

    if (validated.arbitrage?.enabled && (validated.trading.check_interval_seconds ?? 0) > 30) {
      warnings.push('⚠️  Arbitrage requires faster checking for best results');
    }

    return {
      valid: true,
      config: validated as AgentConfig,
      warnings
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors = error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
      return {
        valid: false,
        errors
      };
    }
    return {
      valid: false,
      errors: ['Unknown validation error']
    };
  }
}

/**
 * Check if agent configuration is safe for live trading
 */
export function checkSafety(config: AgentConfig): {
  safe: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];

  // Check for memecoin trading
  if (config.memecoin_mode?.enabled) {
    reasons.push('Memecoin trading enabled - high risk of loss');
  }

  // Check position sizes
  const maxSolSize = config.trading.max_position_size_sol ?? 0;
  const maxUsdcSize = config.trading.max_position_size_usdc ?? 0;

  if (maxSolSize > 0.5) {
    reasons.push(`Large SOL position size: ${maxSolSize} SOL`);
  }

  if (maxUsdcSize > 25) {
    reasons.push(`Large USDC position size: ${maxUsdcSize} USDC`);
  }

  // Check stop loss
  if (config.trading.stop_loss_percent !== undefined && config.trading.stop_loss_percent > 15) {
    reasons.push(`Wide stop loss: ${config.trading.stop_loss_percent}%`);
  }

  // Check risk tolerance
  if (config.personality.risk_tolerance >= 85) {
    reasons.push('Very high risk tolerance - not for beginners');
  }

  // Check if paper trading is recommended
  if (!config.safety.paper_trading_recommended) {
    reasons.push('Paper trading not explicitly recommended');
  }

  const safe = reasons.length === 0;

  return {
    safe,
    reasons
  };
}
