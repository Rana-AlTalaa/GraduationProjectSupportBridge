export const AUTH_STORAGE_KEYS = {
  token: 'support_bridge_token',
  user: 'support_bridge_user',
};

export const ROLE_HOME = {
  beneficiary: '/beneficiary/home',
  delegate: '/delegate/dashboard',
  representative: '/delegate/dashboard',
  association: '/associations/dashboard',
  institution_admin: '/associations/dashboard',
  admin: '/admin/dashboard',
  platform_admin: '/admin/dashboard',
};

export const getSession = () => {
  const token = localStorage.getItem(AUTH_STORAGE_KEYS.token);
  const rawUser = localStorage.getItem(AUTH_STORAGE_KEYS.user);

  if (!token || !rawUser) {
    return { token: null, user: null };
  }

  try {
    return { token, user: JSON.parse(rawUser) };
  } catch {
    clearSession();
    return { token: null, user: null };
  }
};

export const setSession = ({ token, user }) => {
  localStorage.setItem(AUTH_STORAGE_KEYS.token, token);
  localStorage.setItem(AUTH_STORAGE_KEYS.user, JSON.stringify(user));
};

export const updateSessionUser = (updates) => {
  const { token, user } = getSession();

  if (!token || !user) return null;

  const updatedUser = {
    ...user,
    ...updates,
  };

  setSession({ token, user: updatedUser });

  return updatedUser;
};

export const getHomeForRole = (role) => ROLE_HOME[role] || '/';

export const goBackOrHome = (navigate, fallback = '/') => {
  if (window.history.length > 1) {
    navigate(-1);
    return;
  }

  navigate(fallback);
};

export const clearSession = () => {
  localStorage.removeItem(AUTH_STORAGE_KEYS.token);
  localStorage.removeItem(AUTH_STORAGE_KEYS.user);
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_data');
};
