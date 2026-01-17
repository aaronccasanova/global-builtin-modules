// Re-export all types from the generated definitions
export {
  BuiltinModuleName,
  GlobalBuiltinModules,
  InstallGlobalBuiltinModulesOptions,
  installGlobalBuiltinModules,
  uninstallGlobalBuiltinModules,
} from './generated/types.js'

// Re-export the global declaration
export {}

// Augment global scope
import type { GlobalBuiltinModules } from './generated/types.js'

declare global {
  var N: GlobalBuiltinModules
}
