import * as migration_20261128_112341_inicial from './20261128_112341_inicial';

export const migrations = [
  {
    up: migration_20261128_112341_inicial.up,
    down: migration_20261128_112341_inicial.down,
    name: '20261128_112341_inicial'
  },
];
