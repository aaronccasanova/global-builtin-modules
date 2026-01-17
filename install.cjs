const { builtinsMap, builtinNames } = require('./generated/builtins-map.cjs')

function defineLazy(obj, prop, load) {
  Object.defineProperty(obj, prop, {
    enumerable: true,
    configurable: true,
    get() {
      const value = load()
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
 * @param {object} [options]
 * @param {string} [options.name="N"]
 * @param {string[]} [options.allowlist]
 * @param {(id: string) => any} [options.require]
 * @param {boolean} [options.overwrite=false]
 * @param {boolean} [options.preventExtensions=true]
 */
function installGlobalBuiltinModules(options = {}) {
  const {
    name = 'N',
    allowlist = builtinNames,
    require: requireOpt,
    overwrite = false,
    preventExtensions = true,
  } = options

  const existing = globalThis[name]
  if (existing && !overwrite) return existing

  const requireFn = requireOpt ?? require

  const N = Object.create(null)

  for (const propName of allowlist) {
    const moduleSpecifier = builtinsMap[propName]
    if (!moduleSpecifier) {
      // Unknown name - skip silently
      continue
    }
    defineLazy(N, propName, () => requireFn(moduleSpecifier))
  }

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
    configurable: true,
    enumerable: false,
  })

  return N
}

module.exports = { installGlobalBuiltinModules }
