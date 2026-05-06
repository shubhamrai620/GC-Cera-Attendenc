// Debounce utility for search inputs
export function debounce(fn, delay = 300) {
  let timeoutId
  return function(...args) {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => fn.apply(this, args), delay)
  }
}

// Memoization for expensive computed properties
export function memoize(fn, keyFn = (...args) => JSON.stringify(args)) {
  const cache = new Map()
  return function(...args) {
    const key = keyFn(...args)
    if (cache.has(key)) return cache.get(key)
    const result = fn.apply(this, args)
    cache.set(key, result)
    return result
  }
}

// Simple hash for object comparison
export function simpleHash(obj) {
  return JSON.stringify(obj)
}

// Virtual scrolling helper
export function getVisibleItems(items, startIndex, endIndex) {
  return items.slice(startIndex, endIndex)
}
