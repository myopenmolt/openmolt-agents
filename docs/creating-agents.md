# Creating Custom Agents

This guide shows you how to create your own OpenMolt agent configuration.

## Quick Start

1. **Copy a template**
```bash
cp templates/basic.yaml my-agent.yaml
```

2. **Edit the configuration**
```bash
nano my-agent.yaml
```

3. **Test your agent**
```bash
openmolt start --agent my-agent.yaml --paper
```

---

## Configuration Options

### Agent Identity

```yaml
agent:
  id: my-agent              # Unique identifier (lowercase, hyphens)
  name: My Agent            # Display name
  emoji: "🤖"               # Single emoji for display
  description: Description  # What this agent does
```

### Personality

```yaml
personality:
  risk_tolerance: 50        # 0-100: Conservative to Aggressive
  decision_speed: 50        # 0-100: Slow to Fast
  analytical_depth: 70      # 0-100: Surface to Deep
  adaptability: 50          # 0-100: Fixed to Adaptive
  communication_style: detailed  # concise | detailed | colorful
```

**Impact:**

- `risk_tolerance`: Affects position sizing and entry requirements
- `decision_speed`: Affects how quickly to enter trades
- `analytical_depth`: Affects confidence requirements
- `communication_style`: How verbose the agent is

### Trading

```yaml
trading:
  max_position_size_sol: 0.5    # Maximum SOL per trade
  max_positions: 2               # Max concurrent positions
  stop_loss_percent: 8           # Stop loss percentage
  take_profit_percent: 15        # Take profit (optional)
  trailing_stop_percent: 5       # Trailing stop (optional)

  min_confidence: 55             # Min confidence to enter
  min_volume_usd: 50000          # Min 24h volume required
  max_daily_trades: 20           # Max trades per day
  check_interval_seconds: 45     # Market check interval

  pairs:
    - base: SOL                  # Base currency
      quote: USDC                # Quote currency
```

### Safety

```yaml
safety:
  emergency_stop_on_drawdown: 20  # Stop if loss exceeds this
  require_confirmation: false       # Require manual confirmation
  paper_trading_recommended: true   # Recommend paper first
```

---

## Agent Types

### Conservative Agent

```yaml
personality:
  risk_tolerance: 15              # Very low risk
  decision_speed: 20              # Slow decisions
  analytical_depth: 80            # Deep analysis

trading:
  max_position_size_sol: 0.1      # Small positions
  max_positions: 1                # Single position
  stop_loss_percent: 5            # Tight stop loss
  min_confidence: 70              # High confidence required
```

### Balanced Agent

```yaml
personality:
  risk_tolerance: 50              # Medium risk
  decision_speed: 50              # Medium speed
  analytical_depth: 70            # Good analysis

trading:
  max_position_size_sol: 0.5      # Medium positions
  max_positions: 2                # Diversified
  stop_loss_percent: 8            # Moderate stop loss
  min_confidence: 55              # Medium confidence
```

### Aggressive Agent

```yaml
personality:
  risk_tolerance: 85              # High risk
  decision_speed: 70              # Fast decisions
  analytical_depth: 40            # Quick analysis

trading:
  max_position_size_sol: 1.0      # Large positions
  max_positions: 3                # Multiple positions
  stop_loss_percent: 12            # Wide stop loss
  min_confidence: 45              # Lower confidence needed
```

### Arbitrage Agent

```yaml
arbitrage:
  enabled: true
  min_spread_percent: 0.5         # Minimum profit to arb
  max_execution_time_ms: 5000    # Must execute within 5s
  require_flash_loan: false       # Don't use flash loans

trading:
  max_daily_trades: 100           # Arb can be frequent
  check_interval_seconds: 10      # Check frequently
```

### DCA Agent

```yaml
trading:
  dca:
    enabled: true
    amount_per_buy_usdc: 10      # Buy $10 worth each time
    interval_hours: 6            # Buy every 6 hours
    max_total_usdc: 1000         # Stop after $1000 invested

  accumulate_only: true           # Never sell, just buy
```

---

## Testing Your Agent

Always test with paper trading first:

```bash
# 1. Test with paper trading
openmolt start --agent my-agent.yaml --paper

# 2. Monitor for at least 24 hours

# 3. Check performance
openmolt pnl

# 4. If satisfied, try with small amounts
openmolt start --agent my-agent.yaml

# 5. Monitor closely initially
```

---

## Submitting Your Agent

Share your agent with the community:

```bash
# Submit to OpenMolt agents
openmolt-agents submit my-agent.yaml \
  --author "Your Name" \
  --description "My custom strategy" \
  --tags "trading,solana,custom"
```

**Requirements:**
- Must pass validation
- Must include description
- Should have backtest data
- Should be tested on devnet

---

## Examples

See the `agents/` directory for working examples:
- `agents/conservative/safe-sol.yaml`
- `agents/balanced/balanced-sol.yaml`
- `agents/aggressive/chad-sol.yaml`
- `agents/specialized/jupiter-arb.yaml`
- `agents/specialized/dca-accumulator.yaml`

---

## Tips

1. **Start Simple**: Begin with the basic template
2. **Test Thoroughly**: Always use paper mode first
3. **Understand Risks**: Know what each setting does
4. **Start Small**: Use small position sizes initially
5. **Monitor Closely**: Check in frequently when live

---

Need help? Join our Discord: https://discord.gg/myopenmolt
