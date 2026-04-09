import { type ComponentType, createElement, type FunctionComponent, useCallback, useRef, useSyncExternalStore } from 'react';

export type DispatchFunction<U> = (updater: (prevState: U) => U) => void;

export function createStore<U>(initialValue: U) {

  function useStore(): { dispatch: DispatchFunction<U> };
  function useStore<V extends Record<string, unknown>>(mapper: (state: U) => V): V & { dispatch: DispatchFunction<U> };
  function useStore<V extends Record<string, unknown>>(mapper?: (state: U) => V) {
    return useStoreInternal(mapper);
  }

  function withStore(): <T>(Component: ComponentType<T & { dispatch: DispatchFunction<U> }>) => FunctionComponent<T>;
  function withStore<V extends Record<string, unknown>>(mapper: (state: U) => V): <T>(Component: ComponentType<T & V & { dispatch: DispatchFunction<U> }>) => FunctionComponent<T>;
  function withStore<V extends Record<string, unknown>>(mapper?: (state: U) => V) {
    return function <T>(Component: ComponentType<T & V & { dispatch: DispatchFunction<U> }>) : FunctionComponent<T> {
      return function WithStore(props: T) {
        const storeProps = useStoreInternal(mapper);
        return createElement(Component, { ...props, ...storeProps });
      }
    };
  }

  let state = initialValue;

  const listeners = new Set<() => void>();

  function getState() {
    return state;
  }

  function dispatch(updater: (prevState: U) => U) {
    state = updater(state);
    listeners.forEach((listener) => listener())
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  const store = { getState, dispatch, subscribe };

  const EMPTY: Record<string, unknown> = {}

  function useStoreInternal<V extends Record<string, unknown>>(mapper?: (state: U) => V): V & { dispatch: DispatchFunction<U> } {
    const mappedRef = useRef<V | typeof EMPTY>();
    const getSnapshot = useCallback(() => {
      const next = mapper ? mapper(store.getState()) : EMPTY;
      if (!mappedRef.current || !shallowEquals(next, mappedRef.current)) {
        return mappedRef.current = next;
      }
      return mappedRef.current
    }, [])
    const mapped = useSyncExternalStore(store.subscribe, getSnapshot) as V;
    return { ...mapped, dispatch: store.dispatch }
  }

  return { useStore, withStore }

}

function shallowEquals(a: Record<string, unknown>, b: Record<string, unknown>) {
  if (Object.keys(a).length !== Object.keys(b).length) {
    return false
  }
  return Object.keys(a).every((key) => a[key] === b[key]);
}