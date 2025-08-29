import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";

export default function SimpleApp() {
  return (
    <QueryClientProvider client={queryClient}>
      <div style={{ padding: '20px', fontFamily: 'Arial' }}>
        <h1>Simple App Working!</h1>
        <p>Basic app without routing or complex imports.</p>
      </div>
    </QueryClientProvider>
  );
}