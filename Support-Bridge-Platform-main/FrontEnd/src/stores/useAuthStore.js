import { create } from 'zustand';
import { clearSession, getSession, setSession } from '../lib/auth';

const session = getSession();

const useAuthStore = create((set) => ({
  user: session.user,
  token: session.token,
  setAuth: ({ user, token }) => {
    setSession({ user, token });
    set({ user, token });
  },
  clearAuth: () => {
    clearSession();
    set({ user: null, token: null });
  },
}));

export default useAuthStore;
