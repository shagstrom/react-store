import { createElement, useCallback, useRef, useSyncExternalStore } from 'react';
export function createStore(initialValue) {
    let state = initialValue;
    const listeners = new Set();
    function getState() {
        return state;
    }
    function dispatch(updater) {
        state = updater(state);
        listeners.forEach((listener) => listener());
    }
    function subscribe(listener) {
        listeners.add(listener);
        return () => listeners.delete(listener);
    }
    const store = { getState, dispatch, subscribe };
    function useStore(mapper) {
        return useStoreInternal(mapper);
    }
    function withStore(mapper) {
        return function (Component) {
            return function WithStore(props) {
                const storeProps = useStoreInternal(mapper);
                return createElement(Component, { ...props, ...storeProps });
            };
        };
    }
    const EMPTY = {};
    function useStoreInternal(mapper) {
        const mappedRef = useRef();
        const getSnapshot = useCallback(() => {
            const next = mapper ? mapper(store.getState()) : EMPTY;
            if (!mappedRef.current || !shallowEquals(next, mappedRef.current)) {
                return mappedRef.current = next;
            }
            return mappedRef.current;
        }, []);
        const mapped = useSyncExternalStore(store.subscribe, getSnapshot);
        return { ...mapped, dispatch: store.dispatch };
    }
    return { useStore, withStore };
}
function shallowEquals(a, b) {
    if (Object.keys(a).length !== Object.keys(b).length) {
        return false;
    }
    return Object.keys(a).every((key) => a[key] === b[key]);
}
