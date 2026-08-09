// Safe cross-environment development-mode detection.
// Works in Vite / modern bundlers (import.meta.env.DEV) and Node / CJS
// (process.env.NODE_ENV). Accessing `import.meta` can throw a ReferenceError
// in plain CJS / SSR contexts, so everything is wrapped in try/catch.
export function isDev() {
  let bundlerDev = false;
  try {
    bundlerDev = Boolean(import.meta?.env?.DEV);
  } catch {
    bundlerDev = false;
  }

  let nodeDev = false;
  try {
    nodeDev = typeof process !== 'undefined' && process.env.NODE_ENV === 'development';
  } catch {
    nodeDev = false;
  }

  return bundlerDev || nodeDev;
}
