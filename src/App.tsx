import { useState, useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import { getToken } from "./utils/auth";

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!getToken());

  const handleLogin = () => setIsAuthenticated(true);
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
  };

  return (
    <Provider store={store}>
      <div className="min-h-screen bg-gray-950 text-gray-100">
        {isAuthenticated ? (
          <Dashboard onLogout={handleLogout} />
        ) : (
          <Login onLogin={handleLogin} />
        )}
      </div>
    </Provider>
  );
}
