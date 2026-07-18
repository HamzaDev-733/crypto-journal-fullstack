import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

// Small convenience hook so components can do:
//   const { user, login, logout, isAuthenticated } = useAuth();
// instead of importing AuthContext + useContext everywhere.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an <AuthProvider>');
  }
  return ctx;
}

export default useAuth;
