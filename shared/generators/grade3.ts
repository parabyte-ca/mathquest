// Grade 3 generators, registered by skill id. Each strand lives in its own file and is spread in here.
import type { Generator } from '../items/types.js';
import { GENERATORS_G3B } from './number3.js';
import { GENERATORS_G3C } from './algebra3.js';
import { GENERATORS_G3D } from './data3.js';
import { GENERATORS_G3E } from './spatial3.js';
import { GENERATORS_G3F } from './finance3.js';

export const GENERATORS_G3: Record<string, Generator> = {
  ...GENERATORS_G3B,
  ...GENERATORS_G3C,
  ...GENERATORS_G3D,
  ...GENERATORS_G3E,
  ...GENERATORS_G3F,
};
