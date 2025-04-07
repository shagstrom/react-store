import * as React from 'react';
import { ComponentType, PropsWithChildren } from 'react';
export interface DispatchProps<U> {
    dispatch: DispatchFunction<U>;
}
export type MapperType<U, V> = ((state: U) => V) | null;
export type DispatchFunction<U> = (updater: (prevState: U) => U) => void;
export declare function createStore<U>(initialValue: U): {
    Store: ({ children }: PropsWithChildren) => React.FunctionComponentElement<React.ProviderProps<[U, DispatchFunction<U>]>>;
    withStore: <V>(mapper: MapperType<U, V>) => <T>(Component: ComponentType<T & V & DispatchProps<U>>) => React.FunctionComponent<T>;
};
