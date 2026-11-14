import { anthropic } from './anthropic';
import { claude } from './claude';
import { codex } from './codex';
import { fake } from './fake';
import { gemini } from './gemini';
import { openai } from './openai';
import { openaiCompatible } from './openai-compatible';
import type { Provider } from './types';

export type { ModelList, Provider, ProviderSettings } from './types';

/** Every provider a person can pick. One file in this folder is one provider: add its line here. */
const LISTED: Provider[] = [claude, codex, anthropic, openai, gemini, openaiCompatible];

/** The providers on offer now. The fake one is there only for tests (`PF_AI_FAKE=1`), and then it comes first. */
export const providers = (): Provider[] => (process.env.PF_AI_FAKE === '1' ? [fake, ...LISTED] : LISTED);

export const providerById = (id: unknown): Provider | undefined => providers().find((p) => p.id === id);
