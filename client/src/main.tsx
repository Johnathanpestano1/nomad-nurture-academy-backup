import { createRoot } from "react-dom/client";
import MinimalApp from "./MinimalApp";
// import "./index.css"; // Temporarily disabled to test mounting"
// Temporarily disabled service worker to debug mounting issues
// import { registerServiceWorker, setupNetworkStatusHandlers, requestPersistentStorage } from "./utils/service-worker-registration";

// Register service worker for offline support (production only)
// registerServiceWorker();

// Setup network status monitoring
// setupNetworkStatusHandlers();

// Request persistent storage for better offline support
// requestPersistentStorage();

createRoot(document.getElementById("root")!).render(<MinimalApp />);
