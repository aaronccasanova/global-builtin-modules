function uninstallGlobalBuiltinModules(name = 'N') {
  return delete globalThis[name]
}

module.exports = { uninstallGlobalBuiltinModules }
