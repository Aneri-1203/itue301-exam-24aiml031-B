import { createContext, useCallback, useContext, useState } from 'react';

const AUTH_STORAGE_KEY = 'swiftparcel_auth';

const readStoredAuth = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return { customer: null, token: null };
    }
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.token !== 'string' || !parsed.token) {
      return { customer: null, token: null };
    }
    const safeCustomer = parsed.customer
      ? (({ password: _password, ...rest }) => rest)(parsed.customer)
      : null;
    return { customer: safeCustomer, token: parsed.token };
  } catch {
    return { customer: null, token: null };
  }
};

export const AuthContext = createContext({
  customer: null,
  token: null,
  role: null,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [authState, setAuthState] = useState(readStoredAuth);

  const login = useCallback((customerData, authToken) => {
    const nextCustomerRaw =
      customerData && customerData.customer ? customerData.customer : customerData;
    const nextToken =
      authToken || (customerData && customerData.token ? customerData.token : null);

    if (!nextToken || !nextCustomerRaw) {
      return;
    }

    // Never persist password fields in localStorage
    const { password: _removed, ...safeCustomer } = nextCustomerRaw;
    const nextState = { customer: safeCustomer, token: nextToken };

    setAuthState(nextState);
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextState));
    } catch {
      // Ignore storage quota/privacy-mode errors
    }
  }, []);

  const logout = useCallback(() => {
    setAuthState({ customer: null, token: null });
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const value = {
    customer: authState.customer,
    token: authState.token,
    role: authState.customer?.role ?? null,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
