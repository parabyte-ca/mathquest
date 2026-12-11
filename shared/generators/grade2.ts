// Grade 2 generators, registered by skill id. Each strand lives in its own file and is spread in here.
import type { Generator } from '../items/types.js';
import { GENERATORS_G2B } from './number2.js';

export const GENERATORS_G2: Record<string, Generator> = {
  ...GENERATORS_G2B,
};
