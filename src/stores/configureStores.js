import { legacy_createStore as createStore, combineReducers, applyMiddleware, compose } from 'redux';
import { thunk } from 'redux-thunk';

import rootReducer from '../reducers';

export default function configureStores(initialState) {
  const composeEnhancers =
    (typeof window !== 'undefined' && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__) || compose;

  const store = createStore(
    combineReducers({
      root: rootReducer,
    }),
    initialState,
    composeEnhancers(applyMiddleware(thunk))
  );

  return store;
}
