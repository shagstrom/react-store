"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createStore = createStore;
var React = require("react");
var react_1 = require("react");
function createStore(initialValue) {
    var context = React.createContext(null);
    return {
        Store: function (_a) {
            var children = _a.children;
            return Store(context, initialValue, children);
        },
        withStore: function (mapper) {
            return function (Component) { return withStore(context, mapper, Component); };
        },
    };
}
function Store(StoreContext, initialValue, children) {
    var _a = (0, react_1.useState)(initialValue), storeState = _a[0], setStoreState = _a[1];
    var dispatch = (0, react_1.useCallback)(function (updater) { return setStoreState(updater); }, []);
    return React.createElement(StoreContext.Provider, { value: [storeState, dispatch] }, children);
}
;
function withStore(Context, mapper, Component) {
    var MemoComponent = (0, react_1.memo)(Component);
    function WithStore(props) {
        var _a = (0, react_1.useContext)(Context), storeState = _a[0], dispatch = _a[1];
        var mappedState = mapper ? mapper(storeState) : {};
        return React.createElement(MemoComponent, __assign(__assign(__assign({}, props), mappedState), { dispatch: dispatch }));
    }
    return WithStore;
}
