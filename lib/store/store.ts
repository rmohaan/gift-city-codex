import { configureStore } from "@reduxjs/toolkit";
import { authReducer, hydrateAuth } from "@/lib/store/slices/auth-slice";
import { dashboardReducer, DashboardInitialData, hydrateDashboard } from "@/lib/store/slices/dashboard-slice";
import { AuthUser } from "@/lib/types";

interface StoreBootstrap {
  dashboard?: DashboardInitialData;
  user?: AuthUser;
}

export function makeStore(initialData?: StoreBootstrap) {
  const store = configureStore({
    reducer: {
      dashboard: dashboardReducer,
      auth: authReducer,
    },
  });

  if (initialData?.dashboard) {
    store.dispatch(hydrateDashboard(initialData.dashboard));
  }

  if (initialData?.user) {
    store.dispatch(hydrateAuth(initialData.user));
  }

  return store;
}

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
