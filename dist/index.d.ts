import { type ComponentType, type FunctionComponent } from 'react';
export type DispatchFunction<U> = (updater: (prevState: U) => U) => void;
export declare function createStore<U>(initialValue: U): {
    useStore: {
        (): {
            dispatch: DispatchFunction<U>;
        };
        <V extends Record<string, unknown>>(mapper: (state: U) => V): V & {
            dispatch: DispatchFunction<U>;
        };
    };
    withStore: {
        (): <T>(Component: ComponentType<T & {
            dispatch: DispatchFunction<U>;
        }>) => FunctionComponent<T>;
        <V extends Record<string, unknown>>(mapper: (state: U) => V): <T>(Component: ComponentType<T & V & {
            dispatch: DispatchFunction<U>;
        }>) => FunctionComponent<T>;
    };
};
