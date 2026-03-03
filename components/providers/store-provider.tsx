"use client";

import { useState } from "react";
import { Provider } from "react-redux";
import { makeStore, AppStore } from "@/lib/store/store";
import { DashboardInitialData } from "@/lib/store/slices/dashboard-slice";
import { AuthUser } from "@/lib/types";

export function StoreProvider({
  children,
  initialData,
  user,
}: {
  children: React.ReactNode;
  initialData: DashboardInitialData;
  user: AuthUser;
}) {
  const [store] = useState<AppStore>(() => makeStore({ dashboard: initialData, user }));
  return <Provider store={store}>{children}</Provider>;
}
