import { createRequire } from 'node:module'
import { builtinsMap, builtinNames } from './generated/builtins-map.js'

function defineLazy(obj, prop, load) {
  Object.defineProperty(obj, prop, {
    enumerable: true,
    configurable: true,
    get() {
      const value = load()
      // Replace getter with a plain, non-configurable value property.
      Object.defineProperty(obj, prop, {
        enumerable: true,
        configurable: false,
        writable: false,
        value,
      })
      return value
    },
  })
}

/**
 * Installs a global "N" (configurable name) whose properties lazily load Node.js builtins.
 * Supports both original names (child_process) and camelCase variants (childProcess).
 *
 * @param {import('./generated/types.js').InstallGlobalBuiltinModulesOptions} [options]
 * @returns {import('./generated/types.js').GlobalBuiltinModules}
 */
export function installGlobalBuiltinModules(options = {}) {
  const {
    name = 'N',
    allowlist = builtinNames,
    require: requireOpt,
    overwrite = false,
    preventExtensions = true,
  } = options

  const existing = globalThis[name]
  if (existing && !overwrite) return existing

  // createRequire works in ESM; user can also supply a custom loader.
  const requireFn = requireOpt ?? createRequire(import.meta.url)

  const N = Object.create(null)

  for (const propName of allowlist) {
    const moduleSpecifier = builtinsMap[propName]
    if (!moduleSpecifier) {
      // Unknown name - skip silently (user may have passed invalid allowlist entry)
      continue
    }
    defineLazy(N, propName, () => requireFn(moduleSpecifier))
  }

  // Expose the allowlist for debugging/introspection
  Object.defineProperty(N, '__allowlist', {
    enumerable: false,
    configurable: false,
    writable: false,
    value: Object.freeze([...allowlist]),
  })

  if (preventExtensions) Object.preventExtensions(N)

  Object.defineProperty(globalThis, name, {
    value: N,
    writable: false,
    configurable: true, // allow uninstall/replace in tests or alternate installers
    enumerable: false,
  })

  return N
}
