import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { apiFetchJson } from "@/lib/http-client";
import { AuthUser } from "@/lib/types";

interface AuthState {
  user: AuthUser | null;
  loggingOut: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  loggingOut: false,
  error: null,
};

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  await apiFetchJson<boolean>("/api/auth/logout", { method: "POST" });
  return true;
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateAuth(state, action: PayloadAction<AuthUser>) {
      state.user = action.payload;
      state.error = null;
    },
    clearAuth(state) {
      state.user = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(logoutUser.pending, (state) => {
        state.loggingOut = true;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.loggingOut = false;
        state.user = null;
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.loggingOut = false;
        state.error = action.error.message ?? "Logout failed";
      });
  },
});

export const { hydrateAuth, clearAuth } = authSlice.actions;
export const authReducer = authSlice.reducer;
