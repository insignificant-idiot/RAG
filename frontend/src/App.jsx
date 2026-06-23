// App.jsx
import { useEffect } from "react";
import AppRoutes from "./routes/AppRoutes";
import useAuth from "./hooks/useAuth";
import useNotification from "./hooks/useNotification";
import Navbar from "./components/navigation/Navbar";

export default function App() {
  const { initialize, isInitialized } = useAuth();

  // Initialise authentication
  useEffect(() => {
    if (!isInitialized) {
      initialize();
    }
  }, [initialize, isInitialized]);

  // Start listening to WebSocket notifications
  useNotification();

  return (
    <div className="min-h-screen bg-background text-(--color-foreground) transition-colors duration-200">
      <Navbar />

      <main className="fade-in">
        <AppRoutes />
      </main>
    </div>
  );
}
