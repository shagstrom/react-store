import * as React from 'react';
import { ComponentType, FunctionComponent, memo, ReactElement, PropsWithChildren, useCallback, useContext, useState } from 'react';

export interface DispatchProps<U> {
  dispatch: DispatchFunction<U>;
}

type Updater<U> = (prevState: U) => U

export type MapperType<U,V> = ((state: U) => V) | null;

export type DispatchFunction<U> = (updater: Updater<U>) => void;

export function createStore<U>(initialValue: U) {

  const storeContext = React.createContext<[ U, DispatchFunction<U> ] | null>(null);

  const Store = function Store(initialValue: U, children?: React.ReactNode) {
    const [ storeState, setStoreState ] = useState<U>(initialValue);
    const dispatch = useCallback((updater: Updater<U>) => setStoreState(updater), []);
    return React.createElement(storeContext.Provider, { value: [ storeState, dispatch ] }, children);
  } as FunctionComponent<PropsWithChildren> ;

  function withStore<T,V>(mapper: MapperType<U,V>, Component: ComponentType<T & V & DispatchProps<U>>) {
    const MemoComponent = memo(Component) as ComponentType<T & V & DispatchProps<U>>;
    return function WithStore(props: T) : ReactElement {
      const [ storeState, dispatch ] = useContext(storeContext);
      const mappedState = mapper ? mapper(storeState) : {} as V;
      return React.createElement(MemoComponent, { ...props, ...mappedState, dispatch });
    } as FunctionComponent<T>;
  }

  return {
    Store: (({ children }: PropsWithChildren ) => Store(initialValue, children)),
    withStore: <V>(mapper: MapperType<U,V>) => 
      <T>(Component: ComponentType<T & V & DispatchProps<U>>) => withStore<T,V>(mapper, Component),
  }

}
