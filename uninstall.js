/**
 * Removes the global created by installGlobalBuiltinModules (default "N").
 * @param {string} [name="N"]
 * @returns {boolean} true if removed, false otherwise
 */
export function uninstallGlobalBuiltinModules(name = 'N') {
  return delete globalThis[name]
}
