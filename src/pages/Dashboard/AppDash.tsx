import { api } from "../../demo";
import React, { useState, useEffect } from "react";
import OrganizerDashBoard from "./OrganizerDashBoard";
import LoginPage from "./LoginPage";
import RegisterPage from "./RegisterPage";

// Simplified dashboard router: shows login, register or organizer dashboard.
const AppDash: React.FC = () => {
  // initialize from sessionStorage to avoid a mount effect
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showRegister, setShowRegister] = useState<boolean>(false);

  const handleLogin = () => setIsAuthenticated(true);
  const handleLogout = () => {
    sessionStorage.removeItem("role");
    sessionStorage.removeItem("authToken");
    setIsAuthenticated(false);
  };

  useEffect(() => {
    if (!sessionStorage.getItem("authToken")) return;
    let active = true;
    api("auth/session")
      .then((user) => {
        if (active) {
          sessionStorage.setItem("role", user.is_admin ? "Admin" : "Organizer");
          handleLogin();
        }
      })
      .catch(() => {
        if (active) handleLogout();
      });
    return () => {
      active = false;
    };
  }, []);

  // Toggle register/login view
  const goToRegister = () => setShowRegister(true);
  const goToLogin = () => setShowRegister(false);
  const handleRegister = () => setShowRegister(false);

  if (isAuthenticated) return <OrganizerDashBoard onLogout={handleLogout} />;
  if (showRegister)
    return <RegisterPage onRegister={handleRegister} goToLogin={goToLogin} />;
  return <LoginPage onLogin={handleLogin} goToRegister={goToRegister} />;
};

export default AppDash;
