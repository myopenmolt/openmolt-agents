# OpenMolt Agents 🤖

<div align="center">

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)
[![Agents](https://img.shields.io/badge/Agents-6-blue.svg)](agents/)

**Agent Configuration Templates for OpenMolt Terminal**

Trading strategy templates for Solana DEXs

[Website](https://myopenmolt.com) | [GitHub](https://github.com/myopenmolt) | [Discord](https://discord.gg/myopenmolt) | [Twitter](https://x.com/myopenmolt)

</div>

---

## ⚡ What is OpenMolt Agents?

OpenMolt Agents is a collection of **YAML configuration templates** for algorithmic trading agents compatible with OpenMolt Terminal. These templates provide pre-defined risk profiles and trading strategies.

### What's Included:

- 📝 **6 Agent configurations** ready to use
- 🎯 **Pre-defined risk profiles** from conservative to aggressive
- 🛡️ **Safety limits** configured for each agent
- 📖 **Documentation** explaining each setting
- 🧪 **Ready to test** on Solana devnet

---

## 🚀 Quick Start

### Installation

```bash
# Install the agents package
npm install -g openmolt-agents
```

### List Available Agents

```bash
openmolt-agents list
```

### Use an Agent

```bash
# View agent details
openmolt-agents info safe-sol

# Verify configuration is safe
openmolt-agents verify safe-sol

# Copy agent config to OpenMolt Terminal config directory
cp ~/.openmolt-agents/agents/conservative/safe-sol.yaml ~/.openmolt/agents/

# Start OpenMolt Terminal with the agent
openmolt start --config ~/.openmolt/agents/safe-sol.yaml --paper
```

**Note:** OpenMolt Terminal will need to support loading external YAML configs. This is a configuration template package.

---

## 📋 Available Agents

### 🛡️ Conservative Agents

| Agent | Risk | Max Trade | Description |
|-------|------|-----------|-------------|
| `safe-sol` | 🟢 Low | 0.1 SOL | Conservative SOL trading, 5% stop loss |

### ⚖️ Balanced Agents

| Agent | Risk | Max Trade | Description |
|-------|------|-----------|-------------|
| `balanced-sol` | 🟡 Medium | 0.5 SOL | Balanced risk/reward approach |

### 🚀 Aggressive Agents

| Agent | Risk | Max Trade | Description |
|-------|------|-----------|-------------|
| `chad-sol` | 🔴 High | 1.0 SOL | Aggressive SOL trading with higher risk |

### 🎯 Specialized Agents

| Agent | Focus | Description |
|-------|-------|-------------|
| `bonk-hunter` | Memecoins | Specialized BONK memecoin trading |
| `jupiter-arb` | Arbitrage | DEX arbitrage opportunities |
| `dca-accumulator` | DCA | Dollar cost averaging accumulator |

---

## 📖 Agent Details

### safe-sol 🛡️

**Best for:** Beginners, risk-averse traders

**Configuration:**
```yaml
personality: conservative
max_position_size: 0.1 SOL
stop_loss: 5%
take_profit: 10%
max_positions: 1
```

**Strategy:** Only enters high-confidence trades, tight stop loss, single position max.

**Expected Performance:** Lower volatility, consistent small gains, lower drawdowns.

---

### balanced-sol ⚖️

**Best for:** Intermediate traders, moderate risk tolerance

**Configuration:**
```yaml
personality: balanced
max_position_size: 0.5 SOL
stop_loss: 8%
take_profit: 15%
max_positions: 2
```

**Strategy:** Balanced risk/reward, moderate diversification.

**Expected Performance:** Moderate volatility, balanced win rate.

---

### chad-sol 🚀

**Best for:** Experienced traders, high risk tolerance

**Configuration:**
```yaml
personality: aggressive
max_position_size: 1.0 SOL
stop_loss: 12%
take_profit: 25%
max_positions: 3
```

**Strategy:** Aggressive entries, holds for larger moves.

**Expected Performance:** High volatility, bigger swings, potential for larger gains.

---

### jupiter-arb 💎

**Best for:** Arbitrage trading

**Configuration:**
```yaml
personality: quant
strategy: arbitrage
min_spread: 0.5%
max_positions: 1 (simultaneous)
```

**Strategy:** Monitors Jupiter routes for arbitrage opportunities.

**Expected Performance:** Frequent small gains, low risk per trade.

---

## 🔧 Creating Custom Agents

Use the included templates to create your own agent:

```bash
# Copy a template
cp templates/basic.yaml my-custom-agent.yaml

# Edit the configuration
nano my-custom-agent.yaml

# Validate your configuration
openmolt-agents verify my-custom-agent.yaml

# Test with OpenMolt Terminal (paper mode!)
openmolt start --config my-custom-agent.yaml --paper
```

See [docs/creating-agents.md](docs/creating-agents.md) for detailed instructions.

---

## 📊 Performance Targets (Not Actual Results)

Each agent configuration includes target metrics for backtesting validation:

| Agent | Target Win Rate | Target Max Drawdown | Strategy Type |
|-------|----------------|-------------------|--------------|
| safe-sol | 55%+ | ≤8% | Conservative |
| balanced-sol | 50%+ | ≤12% | Balanced |
| chad-sol | 45%+ | ≤20% | Aggressive |
| jupiter-arb | 80%+ | ≤5% | Arbitrage |

**⚠️ IMPORTANT:** These are TARGETS, not actual results. No live trading has occurred with these configurations. Always test with paper trading first.

---

## 🧪 Testing Your Agent

Before using with real money:

```bash
# 1. View agent configuration
openmolt-agents info safe-sol

# 2. Verify safety settings
openmolt-agents verify safe-sol

# 3. Test in paper mode
openmolt start --config ~/.openmolt-agents/agents/conservative/safe-sol.yaml --paper

# 4. Monitor for at least 1 week before using real funds
```

---

## 🤝 Community

**Coming Soon:** Community agent sharing

We're working on features to share and discover agent configurations from the community.

---

## 🛡️ Safety First

**Before using any agent with real money:**

1. ✅ Test in paper mode first
2. ✅ Start with minimum position sizes
3. ✅ Monitor the agent closely
4. ✅ Understand the strategy
5. ✅ Set appropriate limits

**All agents include:**
- Maximum position size limits
- Stop loss protection
- Daily trade limits
- Emergency stop capability

---

## 📁 Package Structure

```
openmolt-agents/
├── agents/                  # Agent configuration templates
│   ├── conservative/
│   │   └── safe-sol.yaml
│   ├── balanced/
│   │   └── balanced-sol.yaml
│   ├── aggressive/
│   │   └── chad-sol.yaml
│   └── specialized/
│       ├── bonk-hunter.yaml
│       ├── dca-accumulator.yaml
│       └── jupiter-arb.yaml
├── templates/               # Agent creation templates
│   ├── arbitrage.yaml
│   ├── basic.yaml
│   └── dca.yaml
├── src/
│   ├── cli.ts               # CLI commands
│   ├── index.ts             # Package entry
│   ├── loader.ts            # Config loader
│   ├── types.ts             # TypeScript types
│   └── validator.ts         # Safety validation
└── docs/
    ├── creating-agents.md
    └── performance-metrics.md
```

---

## 🔍 Agent Verification

Each built-in agent can be validated with the CLI before use:

```bash
# Verify an agent's configuration
openmolt-agents verify safe-sol

# Output:
# ✓ Configuration: Valid
# ✓ Safety Check: Passed
# ✓ Position Size: Conservative (≤0.1 SOL)
# ✓ Stop Loss: Tight (≤5%)
# ⚠ Paper Trading: Recommended first
```

---

## 📚 Documentation

- [Creating Custom Agents](docs/creating-agents.md)
- `openmolt-agents list`
- `openmolt-agents info <agent>`
- `openmolt-agents verify <agent>`

---

## 🚨 Risk Disclaimer

**⚠️ IMPORTANT:**

- Pre-configured agents do NOT guarantee profits
- Past performance does NOT indicate future results
- Always start with paper trading mode
- Never trade more than you can afford to lose
- You are responsible for your trading decisions

See [RISKS.md](RISKS.md) for full disclosure.

---

## 🙏 Contributing

We welcome community agent submissions!

**What we're looking for:**
- Unique strategies
- Well-documented configs
- Proven test results
- Safety-first approach

---

## 📜 License

MIT License - See [LICENSE](LICENSE)

---

## 🔗 Links

- **Website:** https://myopenmolt.com
- **GitHub:** https://github.com/myopenmolt
- **Docs:** https://docs.myopenmolt.com/agents
- **Twitter:** [@myopenmolt](https://x.com/myopenmolt)
- **Discord:** https://discord.gg/myopenmolt

---

<div align="center">

**Trade smarter, not harder.**

Made with ❤️ by the OpenMolt community

</div>
