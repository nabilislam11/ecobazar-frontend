
import { createContext, useContext, useEffect, useState } from "react";
import * as adminService from "../services/adminService";

const AdminAuthContext = createContext(null);

const ADMIN_KEY = "ecobazar_admin_auth";
const TOKEN_KEY = "ecobazar_admin_token";

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore admin session
  useEffect(() => {
    try {
      const savedAdmin = localStorage.getItem(ADMIN_KEY);
      const savedToken = localStorage.getItem(TOKEN_KEY);

      if (savedAdmin && savedToken) {
        setAdmin(JSON.parse(savedAdmin));
      } else {
        localStorage.removeItem(ADMIN_KEY);
        localStorage.removeItem(TOKEN_KEY);
      }
    } catch (error) {
      console.error("Admin session restore failed:", error);
      localStorage.removeItem(ADMIN_KEY);
      localStorage.removeItem(TOKEN_KEY);
    } finally {
      setLoading(false);
    }
  }, []);

  // Admin login
  const login = async (email, password) => {
    const response = await adminService.adminLogin(email, password);

    const adminData = response.user;
    const token = response.token;

    if (!adminData || !token || adminData.role !== "admin") {
      throw new Error("Invalid admin login response.");
    }

    localStorage.setItem(ADMIN_KEY, JSON.stringify(adminData));
    localStorage.setItem(TOKEN_KEY, token);

    setAdmin(adminData);

    return adminData;
  };

  // Admin logout
  const logout = () => {
    localStorage.removeItem(ADMIN_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setAdmin(null);
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        isAuthenticated: !!admin,
        login,
        logout,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export const useAdminAuth = () => useContext(AdminAuthContext);
