import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import {
  registerServiceWorker,
  setupNetworkStatusHandlers,
  requestPersistentStorage,
} from "./utils/service-worker-registration";

// Register service worker for offline support (production only)
registerServiceWorker();

// Setup network status monitoring
setupNetworkStatusHandlers();

// Request persistent storage for better offline support
requestPersistentStorage();

createRoot(document.getElementById("root")!).render(<App />);
