import * as React from 'react';
import { FunctionComponent, PropsWithChildren, useCallback, useContext } from 'react';

export type Mapper<U, V> = null | ((state: U) => V);
export type DispatchProps<U> = { dispatch: DispatchFunction<U> }
export type DispatchFunction<U> = (updater: Updater<U>) => void;
export type Updater<U> = (prevState: U) => U

export function createStore<U>(initialValue: U) {

  let state = initialValue;

  const listeners = new Set<() => void>();

  function getState() {
    return state;
  }

  function dispatch(updater: Updater<U>) {
    state = updater(state);
    listeners.forEach((listener) => listener())
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }

  const store = { getState, dispatch, subscribe };

  const StoreContext = React.createContext<typeof store>(null);
  
  const Store : FunctionComponent<PropsWithChildren> = function Store({ children }: PropsWithChildren) {
    const storeRef = React.useRef(store)
    return React.createElement(StoreContext.Provider, { value: storeRef.current }, children);
  };

  function useStore(): { dispatch: DispatchFunction<U> };
  function useStore<V extends object>(mapper: Mapper<U, V>): V & { dispatch: DispatchFunction<U> };

  function useStore<V extends object>(mapper?: Mapper<U, V>) {
    const store = useContext(StoreContext)
    const mappedRef = React.useRef<V>(null);
    const getSnapshot = useCallback(() => {
      if (!mapper) {
        return {} as object
      }
      const next = mapper(store.getState())
      if (mappedRef.current && shallowEquals(next, mappedRef.current)) { // TODO fix any
        return mappedRef.current
      } else {
        mappedRef.current = next;
        return next;
      }
    }, [ store ])
    const mapped = React.useSyncExternalStore(store.subscribe, getSnapshot);
    return { ...mapped, dispatch: store.dispatch }
  }

  return { Store, useStore }

}

function shallowEquals(a: object, b: object) {
  if (Object.keys(a).length !== Object.keys(b).length) {
    return false
  }
  return Object.keys(a).every((key) => a[key] === b[key]);
}