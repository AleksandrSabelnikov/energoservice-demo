import * as migration_20261208_094509_initial from './20261208_094509_initial';
import * as migration_20261208_095000_search_limits from './20261208_095000_search_limits';
import * as migration_20261208_095623_editorial from './20261208_095623_editorial';
import * as migration_20261208_100209_library_audit from './20261208_100209_library_audit';

export const migrations = [
  {
    up: migration_20261208_094509_initial.up,
    down: migration_20261208_094509_initial.down,
    name: '20261208_094509_initial',
  },
  {
    up: migration_20261208_095000_search_limits.up,
    down: migration_20261208_095000_search_limits.down,
    name: '20261208_095000_search_limits',
  },
  {
    up: migration_20261208_095623_editorial.up,
    down: migration_20261208_095623_editorial.down,
    name: '20261208_095623_editorial',
  },
  {
    up: migration_20261208_100209_library_audit.up,
    down: migration_20261208_100209_library_audit.down,
    name: '20261208_100209_library_audit'
  },
];
