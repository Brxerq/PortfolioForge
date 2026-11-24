import { anvil } from './anvil';
import { blocks } from './blocks';
import { cricket } from './cricket';
import { fold } from './fold';
import { football } from './football';
import { pairs } from './pairs';
import { runner } from './runner';
import { snake } from './snake';
import { volleyball } from './volleyball';

/** What the generator calls in the browser: one recorder a game. */
(window as unknown as { record: unknown }).record = {
  football,
  volleyball,
  cricket,
  snake,
  runner,
  fold,
  anvil,
  pairs,
  blocks
};
