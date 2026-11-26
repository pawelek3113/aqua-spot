import { useEffect, useState } from "react";

import {
  getCurrentUser,
  subscribeToAuthState,
  type AuthUser,
} from "@/services/auth.service";

export function useAuth() {
  const [user, setUser] = useState<AuthUser | null>(() => getCurrentUser());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((nextUser) => {
      setUser(nextUser);
      setIsLoading(false);
    });

    return unsubscribe;
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: user !== null,
  };
}
