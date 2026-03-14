/**
 * Agent Config Loader
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { AgentConfig } from './types';
import { validateAgent } from './validator';

const AGENTS_DIR = path.join(__dirname, '..', 'agents');

/**
 * Load agent configuration from file
 */
export async function loadAgent(agentPath: string): Promise<AgentConfig> {
  // Handle package reference
  if (agentPath.startsWith('@openmolt-agents/')) {
    const agentId = agentPath.replace('@openmolt-agents/', '');
    return loadBuiltinAgent(agentId);
  }

  // Handle absolute path
  if (path.isAbsolute(agentPath)) {
    const content = await fs.readFile(agentPath, 'utf-8');
    return validateAgent(yaml.load(content));
  }

  // Handle relative path
  const fullPath = path.resolve(process.cwd(), agentPath);
  const content = await fs.readFile(fullPath, 'utf-8');
  return validateAgent(yaml.load(content));
}

/**
 * Load a built-in agent by ID
 */
export async function loadBuiltinAgent(agentId: string): Promise<AgentConfig> {
  const agentPath = path.join(AGENTS_DIR, `${agentId}.yaml`);
  let lastError: Error | null = null;

  try {
    const content = await fs.readFile(agentPath, 'utf-8');
    return validateAgent(yaml.load(content));
  } catch (error) {
    if (error instanceof Error) {
      lastError = error;
    }

    // Try in subdirectories
    const categories = ['conservative', 'balanced', 'aggressive', 'specialized'];

    for (const category of categories) {
      try {
        const categoryPath = path.join(AGENTS_DIR, category, `${agentId}.yaml`);
        const content = await fs.readFile(categoryPath, 'utf-8');
        return validateAgent(yaml.load(content));
      } catch (categoryError) {
        if (categoryError instanceof Error) {
          lastError = categoryError;
        }
      }
    }

    if (lastError) {
      throw lastError;
    }

    throw new Error(`Agent "${agentId}" not found`);
  }
}

/**
 * List all available built-in agents
 */
export async function listBuiltinAgents(): Promise<{
  validAgents: AgentConfig[];
  invalidAgents: { file: string; reason: string }[];
}> {
  const validAgents: AgentConfig[] = [];
  const invalidAgents: { file: string; reason: string }[] = [];
  const categories = ['conservative', 'balanced', 'aggressive', 'specialized'];

  for (const category of categories) {
    const categoryPath = path.join(AGENTS_DIR, category);

    try {
      const files = await fs.readdir(categoryPath);

      for (const file of files) {
        if (file.endsWith('.yaml')) {
          try {
            const content = await fs.readFile(path.join(categoryPath, file), 'utf-8');
            const config = validateAgent(yaml.load(content));
            validAgents.push(config);
          } catch (error) {
            const reason = error instanceof Error ? error.message : 'Unknown validation error';
            invalidAgents.push({
              file: path.join(category, file),
              reason
            });
          }
        }
      }
    } catch {
      // Category directory doesn't exist
    }
  }

  return { validAgents, invalidAgents };
}

/**
 * Get agent metadata (lighter than full config)
 */
export async function getAgentMetadata(agentId: string): Promise<{
  id: string;
  name: string;
  emoji: string;
  description: string;
  riskLevel: string;
  category: string;
} | null> {
  try {
    const config = await loadBuiltinAgent(agentId);

    const riskTolerance = config.personality.risk_tolerance;
    const riskLevel = riskTolerance < 35 ? 'low' : riskTolerance < 70 ? 'medium' : 'high';

    // Determine category from personality
    let category = 'balanced';
    if (riskTolerance < 35) category = 'conservative';
    else if (riskTolerance >= 70) category = 'aggressive';
    else if (config.arbitrage?.enabled) category = 'arbitrage';
    else if (config.memecoin_mode?.enabled) category = 'memecoin';
    else if (config.trading.dca?.enabled) category = 'dca';

    return {
      id: config.agent.id,
      name: config.agent.name,
      emoji: config.agent.emoji,
      description: config.agent.description,
      riskLevel,
      category
    };
  } catch {
    return null;
  }
}
