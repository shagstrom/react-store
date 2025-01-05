import * as React from 'react';
import { ComponentType, createContext, JSX, memo, ReactElement, ReactNode, useCallback, useContext, useState } from 'react';

type MapperType = (state: object) => any | null;

interface StoreProps {
  initialValue: object;
  children: ReactNode;
}

export type DispatchFunction = (prevState: object) => object;

type ContextType = [ object, DispatchFunction ] | null;

const StoreContext = createContext<ContextType>(null);

export function Store({ initialValue, children }: StoreProps) {
  const [ storeState, setStoreState ] = useState<object>(initialValue);
  const dispatch = useCallback((updater: (prevState: object) => object) => setStoreState(updater), []) as DispatchFunction;
  return React.createElement(StoreContext.Provider, { value: [ storeState, dispatch ] }, children) as
      ReactElement<React.ProviderProps<[object, DispatchFunction]>>;
}

export function withStore<T>(mapper: MapperType | null, Component: ComponentType<any>) {
  const MemoComponent = memo(Component);
  function WithStore(props: T) : ReactElement {
    const [ storeState, dispatch ] = useContext(StoreContext) as [ object, DispatchFunction ]; // is not null here
    const mappedState = mapper ? mapper(storeState) : {};
    return React.createElement(MemoComponent, { ...props, ...mappedState, dispatch });
  }
  return WithStore as (props : T & React.Attributes) => JSX.Element;
}
