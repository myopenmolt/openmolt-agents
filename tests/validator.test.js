const test = require('node:test');
const assert = require('node:assert/strict');

const {
  validateAgent,
  validateAgentDetailed,
  checkSafety,
  ValidationError
} = require('../dist/validator.js');

const validConfig = {
  agent: {
    id: 'test-agent',
    name: 'Test Agent',
    emoji: '🤖',
    description: 'A test agent for validation'
  },
  personality: {
    risk_tolerance: 50,
    decision_speed: 70,
    analytical_depth: 60,
    adaptability: 50,
    communication_style: 'concise'
  },
  trading: {
    max_position_size_sol: 0.5,
    max_positions: 2,
    stop_loss_percent: 8,
    take_profit_percent: 15,
    min_confidence: 60,
    min_volume_usd: 10000,
    max_daily_trades: 10,
    check_interval_seconds: 60,
    pairs: [{ base: 'SOL', quote: 'USDC' }]
  },
  safety: {
    emergency_stop_on_drawdown: 20,
    require_confirmation: true,
    paper_trading_recommended: true
  }
};

test('validateAgent accepts a correct config', () => {
  assert.deepEqual(validateAgent(validConfig), validConfig);
});

test('validateAgent rejects invalid agent ID', () => {
  const invalidConfig = structuredClone(validConfig);
  invalidConfig.agent.id = 'Invalid_ID';
  assert.throws(() => validateAgent(invalidConfig), ValidationError);
});

test('validateAgentDetailed warns on high risk tolerance', () => {
  const config = structuredClone(validConfig);
  config.personality.risk_tolerance = 85;

  const result = validateAgentDetailed(config);
  assert.equal(result.valid, true);
  assert.ok(result.warnings.some((warning) => warning.includes('High risk tolerance')));
});

test('validateAgentDetailed allows arbitrage configs without stop loss', () => {
  const config = structuredClone(validConfig);
  delete config.trading.stop_loss_percent;
  config.trading.min_spread_percent = 0.5;
  config.trading.max_slippage_percent = 0.3;
  config.arbitrage = {
    enabled: true,
    min_profit_sol: 0.01,
    max_execution_time_ms: 5000,
    require_flash_loan: false
  };

  const result = validateAgentDetailed(config);
  assert.equal(result.valid, true);
});

test('validateAgentDetailed allows DCA configs with DCA-specific fields', () => {
  const config = {
    ...structuredClone(validConfig),
    trading: {
      max_position_size_sol: 10,
      max_positions: 1,
      pairs: [{ base: 'SOL', quote: 'USDC' }],
      dca: {
        enabled: true,
        amount_per_buy_usdc: 10,
        interval_hours: 6,
        max_total_usdc: 1000
      },
      reinvest_dividends: false,
      accumulate_only: true
    },
    dca: {
      schedule: ['00:00', '12:00']
    },
    performance: {
      max_drawdown_target: 15,
      sharpe_ratio_target: 2
    },
    safety: {
      emergency_stop_on_drawdown: 50,
      require_confirmation: false,
      paper_trading_recommended: false
    }
  };

  const result = validateAgentDetailed(config);
  assert.equal(result.valid, true);
});

test('checkSafety flags memecoin and oversize configs', () => {
  const config = structuredClone(validConfig);
  config.trading.max_position_size_sol = 5;
  config.memecoin_mode = {
    enabled: true,
    max_holding_time_hours: 24,
    profit_taking_at: []
  };

  const result = checkSafety(config);
  assert.equal(result.safe, false);
  assert.ok(result.reasons.some((reason) => reason.includes('Memecoin trading')));
  assert.ok(result.reasons.some((reason) => reason.includes('Large SOL position size')));
});

test('checkSafety passes conservative config', () => {
  const config = structuredClone(validConfig);
  config.personality.risk_tolerance = 20;
  config.trading.max_position_size_sol = 0.1;
  config.trading.stop_loss_percent = 5;

  const result = checkSafety(config);
  assert.equal(result.safe, true);
  assert.deepEqual(result.reasons, []);
});
