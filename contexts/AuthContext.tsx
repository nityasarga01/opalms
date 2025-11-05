import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { Permission, PERMISSIONS, checkPermission } from '../services/permissionService';
import { apiClient } from '../utils/apiClient';

export type UserRole = 'super_admin' | 'ngo_admin' | 'project_manager' | 'team_member';
export type ThemePreference = 'light' | 'dark' | 'system';

export interface User {
  _id: string; // Changed from id to _id to match MongoDB
  id: string; // Keep `id` for compatibility if needed, but primary is `_id`
  email: string;
  fullName: string;
  contactNumber?: string;
  role: UserRole;
  organizationName: string;
  organizationStatus?: 'pending' | 'approved' | 'suspended';
  avatarUrl?: string;
  status?: 'active' | 'invited' | 'deactivated';
  notificationPreferences?: {
    newTasks: boolean;
    mentions: boolean;
    weeklySummary: boolean;
  };
  theme?: ThemePreference;
  lastActive?: string; // ISO string
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  can: (permission: Permission, data?: any) => boolean;
  PERMISSIONS: typeof PERMISSIONS;
  login: (email: string, password: string) => Promise<User | null>;
  logout: () => void;
  register: (userData: Omit<User, 'id' | '_id'> & { password?: string }) => Promise<string>;
  updateCurrentUser: (updatedData: Partial<User>) => Promise<User | null>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  deactivateAccount: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const applyTheme = (themePreference?: ThemePreference) => {
    const pref = themePreference || 'system';
    const root = window.document.documentElement;
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (pref === 'dark' || (pref === 'system' && systemPrefersDark)) {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }
};


export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('opaims-token');
      if (token) {
        try {
          // This endpoint should be created on the backend to verify the token and return user data
          // const { user: userData } = await apiClient('/auth/me'); 
          // For now, we'll just decode the token as a placeholder for the /me route
          const decoded: any = JSON.parse(atob(token.split('.')[1]));
          const { data: userData } = await apiClient(`/users/${decoded.id}`);
          
          setUser({ ...userData, id: userData._id });
          applyTheme(userData.theme);
        } catch (error) {
          console.error("Session expired or invalid.", error);
          localStorage.removeItem('opaims-token');
          setUser(null);
        }
      } else {
        applyTheme('system');
      }
      setLoading(false);
    };

    checkLoggedIn();
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
        if (user?.theme === 'system' || !user?.theme) {
            applyTheme('system');
        }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
}, [user]);

  const can = useCallback((permission: Permission, data?: any): boolean => {
    // Backend should enforce this, but client-side check is good for UI rendering.
    return checkPermission(user, permission, data);
  }, [user]);

  const login = async (email: string, password: string): Promise<User | null> => {
    const { token, user: userData } = await apiClient('/auth/login', {
        body: { email, password },
        method: 'POST'
    });

    if (token && userData) {
        localStorage.setItem('opaims-token', token);
        const loggedInUser = { ...userData, id: userData._id };
        setUser(loggedInUser);
        applyTheme(loggedInUser.theme);
        return loggedInUser;
    }
    return null;
  };

  const register = async (userData: Omit<User, 'id' | '_id'> & { password?: string }): Promise<string> => {
    const response = await apiClient('/auth/register', {
        body: userData,
        method: 'POST'
    });
    // The backend now returns a success message in the `data` field
    return response.data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('opaims-token');
    applyTheme('system');
  };
  
  const updateCurrentUser = async (updatedData: Partial<User>): Promise<User | null> => {
    if (!user) return null;
    const { data: updatedUser } = await apiClient(`/users/me`, {
        body: updatedData,
        method: 'PUT'
    });

    const newUserState = { ...updatedUser, id: updatedUser._id };
    setUser(newUserState);
    applyTheme(newUserState.theme);
    return newUserState;
  };

  const changePassword = async (currentPassword: string, newPassword: string): Promise<boolean> => {
    await apiClient('/users/me/password', {
        body: { currentPassword, newPassword },
        method: 'PUT'
    });
    return true;
  };

  const deactivateAccount = async () => {
    // This would be a DELETE or PUT request to a backend route
    // For now, we simulate by just logging out
    logout();
  };

  const deleteAccount = async () => {
    // This would be a DELETE request to a backend route
    // For now, we simulate by just logging out
    logout();
  };


  const value = { user, loading, login, logout, register, updateCurrentUser, changePassword, deactivateAccount, deleteAccount, can, PERMISSIONS };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
