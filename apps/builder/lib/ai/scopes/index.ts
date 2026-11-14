import { look } from './look';
import { page } from './page';
import { profile } from './profile';
import { section } from './section';
import { site } from './site';
import type { Scope } from './types';

export type { Scope, Target } from './types';

/** Every scope, by id. One file in this folder is one scope: add its line here. */
export const scopes = { section, profile, site, look, page } satisfies Record<string, Scope>;
export type ScopeId = keyof typeof scopes;
