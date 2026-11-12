import { ConfigError, renderIssues } from '@portfolioforge/engine';
import { parseConfig } from '@portfolioforge/schema';
import { registry } from '@portfolioforge/sections';
import raw from '../portfolio.config.json';

// Fails the build with every problem and its path, so a broken config never ships.
const result = parseConfig(raw);
if (!result.ok) throw new ConfigError(result.issues);
const issues = renderIssues(result.config, registry);
if (issues.length) throw new ConfigError(issues);

export const config = result.config;
