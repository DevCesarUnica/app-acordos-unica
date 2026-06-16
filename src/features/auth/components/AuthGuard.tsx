import React, { useEffect } from 'react';
import { useAuthStore } from '../../../store/authStore';
import { authService } from '../../../services/firebase/auth.service';
import { Loading } from '../../../components/common/Loading';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { setUser, isLoading } = useAuthStore();

  useEffect(() => {
    const unsubscribe = authService.onAuthStateChange((user) => {
      setUser(user);
    });
    return unsubscribe;
  }, [setUser]);

  if (isLoading) {
    return <Loading fullScreen message="Verificando autenticação..." />;
  }

  return <>{children}</>;
}
