// Atlas Mobile - Redux Store Configuration
// Migrated from /Users/kero/Work/o-projects/atlas/src/redux/

import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CustomerSlice } from './slices/CustomerSlice';
import { ProductsSlice } from './slices/ProductsSlice';
import { HomeSlice } from './slices/HomeSlice';
import { NavbarSlice } from './slices/NavbarSlice';
import { CartSlice } from './slices/CartSlice';
import { OrderSlice } from './slices/OrderSlice';
import { AddressesSlice } from './slices/AddressesSlice';
import { BranchesSlice } from './slices/BranchesSlice';
import { ProfileSlice } from './slices/ProfileSlice';
import { SearchSlice } from './slices/SearchSlice';
import { PaymentSlice } from './slices/PaymentSlice';
import { AuthSlice } from './slices/AuthSlice';
import { CatalogSlice } from './slices/CatalogSlice';

// Persist config: API caches are NOT persisted (they refetch); add local slices here later.
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: [] as string[],
};

// API reducers don't need to be persisted (they fetch fresh data)
const appReducers = combineReducers({
  [CustomerSlice.reducerPath]: CustomerSlice.reducer,
  [ProductsSlice.reducerPath]: ProductsSlice.reducer,
  [HomeSlice.reducerPath]: HomeSlice.reducer,
  [NavbarSlice.reducerPath]: NavbarSlice.reducer,
  [CartSlice.reducerPath]: CartSlice.reducer,
  [OrderSlice.reducerPath]: OrderSlice.reducer,
  [AddressesSlice.reducerPath]: AddressesSlice.reducer,
  [BranchesSlice.reducerPath]: BranchesSlice.reducer,
  [ProfileSlice.reducerPath]: ProfileSlice.reducer,
  [SearchSlice.reducerPath]: SearchSlice.reducer,
  [PaymentSlice.reducerPath]: PaymentSlice.reducer,
  [AuthSlice.reducerPath]: AuthSlice.reducer,
  [CatalogSlice.reducerPath]: CatalogSlice.reducer,
});

const persistedReducer = persistReducer(persistConfig, appReducers);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(
      CustomerSlice.middleware,
      ProductsSlice.middleware,
      HomeSlice.middleware,
      NavbarSlice.middleware,
      CartSlice.middleware,
      OrderSlice.middleware,
      AddressesSlice.middleware,
      BranchesSlice.middleware,
      ProfileSlice.middleware,
      SearchSlice.middleware,
      PaymentSlice.middleware,
      AuthSlice.middleware,
      CatalogSlice.middleware,
    ),
  devTools: __DEV__,
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Clears every RTK Query cache, like the web's resetAllApiState. Call it after sign-in
// or log-out so cart, orders and profile refetch with the new session.
const apiSlices = [
  CustomerSlice,
  ProductsSlice,
  HomeSlice,
  NavbarSlice,
  CartSlice,
  OrderSlice,
  AddressesSlice,
  BranchesSlice,
  ProfileSlice,
  SearchSlice,
  PaymentSlice,
  AuthSlice,
  CatalogSlice,
] as const;

export function resetAllApiState(dispatch: AppDispatch): void {
  apiSlices.forEach((api) => dispatch(api.util.resetApiState()));
}
