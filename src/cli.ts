#!/usr/bin/env node

/**
 * CLI tool for managing OpenMolt agents
 */

import { Command } from 'commander';
import chalk from 'chalk';
import Table from 'cli-table3';
import ora from 'ora';
import { listBuiltinAgents, loadBuiltinAgent } from './loader';
import { validateAgentDetailed, checkSafety } from './validator';

const program = new Command();

program
  .name('openmolt-agents')
  .description('Manage pre-built OpenMolt trading agents')
  .version('1.0.0');

// List command
program
  .command('list')
  .description('List all available agents')
  .option('-r, --risk <level>', 'Filter by risk level (low, medium, high)')
  .option('-c, --category <category>', 'Filter by category')
  .action(async (options) => {
    const spinner = ora('Loading agents...').start();

    try {
      const { validAgents, invalidAgents } = await listBuiltinAgents();

      spinner.stop();

      console.log(chalk.cyan('\n🤖 Available OpenMolt Agents\n'));

      // Create table
      const table = new Table({
        head: [chalk.cyan('Agent'), chalk.cyan('Risk'), chalk.cyan('Category'), chalk.cyan('Description')],
        colWidths: [20, 10, 15, 50]
      });

      for (const agent of validAgents) {
        const risk = agent.personality.risk_tolerance < 35 ? chalk.green('LOW') :
                     agent.personality.risk_tolerance < 70 ? chalk.yellow('MED') :
                     chalk.red('HIGH');

        const category = agent.memecoin_mode?.enabled ? 'Memecoin' :
                        agent.arbitrage?.enabled ? 'Arbitrage' :
                        agent.trading.dca?.enabled ? 'DCA' :
                        agent.personality.risk_tolerance < 35 ? 'Conservative' :
                        agent.personality.risk_tolerance < 70 ? 'Balanced' : 'Aggressive';

        table.push([
          `${agent.agent.emoji} ${agent.agent.id}`,
          risk,
          category,
          agent.agent.description
        ]);
      }

      console.log(table.toString());

      if (invalidAgents.length > 0) {
        console.log(chalk.yellow('\n⚠ Hidden invalid built-in agents:'));
        invalidAgents.forEach((agent) => {
          console.log(chalk.yellow(`   - ${agent.file}`));
        });
      }

      console.log(chalk.gray('\n💡 Usage:'));
      console.log(chalk.gray('   openmolt start --agent @openmolt-agents/safe-sol'));
      console.log(chalk.gray('   openmolt start --agent @openmolt-agents/balanced-sol --paper\n'));

    } catch (error) {
      spinner.fail('Failed to load agents');
      console.error(error);
    }
  });

// Info command
program
  .command('info <agent>')
  .description('Show detailed information about an agent')
  .action(async (agentId) => {
    const spinner = ora(`Loading agent: ${agentId}...`).start();

    try {
      const config = await loadBuiltinAgent(agentId);
      spinner.stop();

      console.log(chalk.cyan(`\n${config.agent.emoji} ${config.agent.name}\n`));

      // Basic info
      console.log(chalk.gray('ID:'), chalk.white(config.agent.id));
      console.log(chalk.gray('Description:'), chalk.white(config.agent.description));

      // Personality
      console.log(chalk.yellow('\n📊 Personality:'));
      console.log(chalk.gray(`   Risk Tolerance: ${config.personality.risk_tolerance}/100`));
      console.log(chalk.gray(`   Decision Speed: ${config.personality.decision_speed}/100`));
      console.log(chalk.gray(`   Analytical Depth: ${config.personality.analytical_depth}/100`));
      console.log(chalk.gray(`   Adaptability: ${config.personality.adaptability}/100`));

      // Trading config
      console.log(chalk.yellow('\n💼 Trading:'));
      console.log(chalk.gray(`   Max Position: ${config.trading.max_position_size_sol || config.trading.max_position_size_usdc || 'N/A'}`));
      console.log(chalk.gray(`   Max Positions: ${config.trading.max_positions}`));
      console.log(chalk.gray(`   Stop Loss: ${config.trading.stop_loss_percent}%`));
      console.log(chalk.gray(`   Take Profit: ${config.trading.take_profit_percent || 'N/A'}%`));
      console.log(chalk.gray(`   Check Interval: ${config.trading.check_interval_seconds}s`));

      // Pairs
      console.log(chalk.yellow('\n📈 Trading Pairs:'));
      config.trading.pairs.forEach(pair => {
        console.log(chalk.gray(`   • ${pair.base}/${pair.quote}`));
      });

      // Safety check
      const safety = checkSafety(config);
      console.log(chalk.yellow('\n🛡️  Safety:'));

      if (config.safety.paper_trading_recommended) {
        console.log(chalk.yellow('   ⚠️  Paper trading recommended for first use'));
      }

      if (safety.reasons.length > 0) {
        console.log(chalk.red('\n⚠️  Warnings:'));
        safety.reasons.forEach(reason => {
          console.log(chalk.red(`   ${reason}`));
        });
      }

      if (config.warnings && config.warnings.length > 0) {
        console.log(chalk.red('\n🚨 Agent Warnings:'));
        config.warnings.forEach(warning => {
          console.log(chalk.red(`   ${warning}`));
        });
      }

      console.log('');

    } catch (error) {
      spinner.fail(`Agent "${agentId}" not found`);
      console.log(chalk.yellow('\n💡 Run "openmolt-agents list" to see available agents\n'));
    }
  });

// Verify command
program
  .command('verify <agent>')
  .description('Verify agent configuration and safety')
  .action(async (agentId) => {
    const spinner = ora(`Verifying agent: ${agentId}...`).start();

    try {
      const config = await loadBuiltinAgent(agentId);

      // Validate
      const validation = validateAgentDetailed(config);

      spinner.stop();

      console.log(chalk.cyan(`\n✅ Agent Verification: ${agentId}\n`));

      if (validation.valid) {
        console.log(chalk.green('✓ Configuration: Valid'));
      } else {
        console.log(chalk.red('✗ Configuration: Invalid'));
        console.log(chalk.red('  Errors:'));
        validation.errors?.forEach(err => {
          console.log(chalk.red(`    - ${err}`));
        });
        return;
      }

      // Safety checks
      const safety = checkSafety(config);

      if (safety.safe) {
        console.log(chalk.green('✓ Safety Check: Passed'));
      } else {
        console.log(chalk.yellow('⚠ Safety Check: Use with caution'));
        console.log(chalk.yellow('  Reasons:'));
        safety.reasons.forEach(reason => {
          console.log(chalk.yellow(`    - ${reason}`));
        });
      }

      // Trading limits check
      const maxSize = config.trading.max_position_size_sol || config.trading.max_position_size_usdc || 0;
      if (maxSize <= 0.1) {
        console.log(chalk.green('✓ Position Size: Conservative (≤0.1 SOL)'));
      } else if (maxSize <= 0.5) {
        console.log(chalk.yellow('⚠ Position Size: Moderate (≤0.5 SOL)'));
      } else {
        console.log(chalk.red('✗ Position Size: Large (>0.5 SOL)'));
      }

      // Stop loss check
      if (config.trading.stop_loss_percent === undefined) {
        console.log(chalk.gray('- Stop Loss: Not used by this strategy'));
      } else if (config.trading.stop_loss_percent <= 5) {
        console.log(chalk.green('✓ Stop Loss: Tight (≤5%)'));
      } else if (config.trading.stop_loss_percent <= 10) {
        console.log(chalk.yellow('⚠ Stop Loss: Moderate (≤10%)'));
      } else {
        console.log(chalk.red('✗ Stop Loss: Wide (>10%)'));
      }

      // Paper trading recommendation
      if (config.safety.paper_trading_recommended) {
        console.log(chalk.yellow('⚠ Paper Trading: Recommended first'));
        console.log(chalk.gray('  Start with: openmolt start --agent @openmolt-agents/' + agentId + ' --paper'));
      } else {
        console.log(chalk.yellow('⚠ Paper Trading: Use caution with live trading'));
      }

      console.log(chalk.green('\n✅ Verification complete\n'));

    } catch (error) {
      spinner.fail(`Failed to verify agent "${agentId}"`);
      console.error(error);
    }
  });

// Search command
program
  .command('search <query>')
  .description('Search for agents by keyword')
  .action(async (query) => {
    const spinner = ora('Searching agents...').start();

    try {
      const { validAgents } = await listBuiltinAgents();

      const lowercaseQuery = query.toLowerCase();
      const results = validAgents.filter(agent =>
        agent.agent.id.includes(lowercaseQuery) ||
        agent.agent.name.toLowerCase().includes(lowercaseQuery) ||
        agent.agent.description.toLowerCase().includes(lowercaseQuery)
      );

      spinner.stop();

      console.log(chalk.cyan(`\n🔍 Search results for "${query}"\n`));

      if (results.length === 0) {
        console.log(chalk.yellow('No agents found\n'));
        console.log(chalk.gray('💡 Try: openmolt-agents list to see all agents\n'));
        return;
      }

      const table = new Table({
        head: [chalk.cyan('Agent'), chalk.cyan('Risk'), chalk.cyan('Description')],
        colWidths: [25, 10, 60]
      });

      results.forEach(agent => {
        const risk = agent.personality.risk_tolerance < 35 ? chalk.green('LOW') :
                     agent.personality.risk_tolerance < 70 ? chalk.yellow('MED') :
                     chalk.red('HIGH');

        table.push([
          `${agent.agent.emoji} ${agent.agent.id}`,
          risk,
          agent.agent.description
        ]);
      });

      console.log(table.toString());
      console.log('');

    } catch (error) {
      spinner.fail('Search failed');
      console.error(error);
    }
  });

// Parse and execute
program.parse();

// Show help if no arguments
if (!process.argv.slice(2).length) {
  program.outputHelp();
}
