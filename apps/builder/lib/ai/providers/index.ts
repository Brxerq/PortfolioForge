import { anthropic } from './anthropic';
import { fake } from './fake';
import { openai } from './openai';
import type { Provider } from './types';

export type { ModelList, Provider, ProviderSettings } from './types';

/** Every provider a person can pick. One file in this folder is one provider: add its line here. */
const LISTED: Provider[] = [anthropic, openai];

/** The providers on offer now. The fake one is there only for tests (`PF_AI_FAKE=1`), and then it comes first. */
export const providers = (): Provider[] => (process.env.PF_AI_FAKE === '1' ? [fake, ...LISTED] : LISTED);

export const providerById = (id: unknown): Provider | undefined => providers().find((p) => p.id === id);
