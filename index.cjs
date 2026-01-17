const { installGlobalBuiltinModules } = require('./install.cjs')

// Default behavior: install globalThis.N on require.
installGlobalBuiltinModules()
