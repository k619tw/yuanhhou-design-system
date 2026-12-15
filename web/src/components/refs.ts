import type { Ref, RefCallback } from 'react'

/**
 * One callback ref that sets every ref it is given (object refs and callbacks), for a component that needs its own ref
 * on an element and passes the app's `ref` through too. React 19 calls the returned cleanup when the element goes.
 * Not public: wrap it in `useMemo` so the callback only changes when a ref does.
 */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): RefCallback<T> {
  return (node) => {
    const cleanups = refs.map((ref) => {
      if (typeof ref === 'function') {
        const cleanup = ref(node)
        return typeof cleanup === 'function' ? cleanup : () => ref(null)
      }
      if (ref) {
        ref.current = node
        return () => {
          ref.current = null
        }
      }
      return undefined
    })
    return () => cleanups.forEach((cleanup) => cleanup?.())
  }
}
