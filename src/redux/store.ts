// Atlas Mobile - Redux Store Configuration
// Copied from the web app's src/redux/

import { combineSlices, configureStore } from '@reduxjs/toolkit';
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

// Every RTK Query API. Add a new slice here once: its reducer, its middleware and
// resetAllApiState all come from this list.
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

// Persist config: API caches are NOT persisted (they refetch); add local slices here later.
const persistConfig = {
  key: 'root',
  storage: AsyncStorage,
  whitelist: [] as string[],
};

const appReducers = combineSlices(...apiSlices);

const persistedReducer = persistReducer(persistConfig, appReducers);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(apiSlices.map((api) => api.middleware)),
  devTools: __DEV__,
});

export const persistor = persistStore(store);

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Clears every RTK Query cache, like the web's resetAllApiState. Call it after sign-in
// or log-out so cart, orders and profile refetch with the new session.
export function resetAllApiState(dispatch: AppDispatch): void {
  apiSlices.forEach((api) => dispatch(api.util.resetApiState()));
}
