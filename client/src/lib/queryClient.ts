import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    
    // Check if we got HTML instead of JSON
    if (text.trim().startsWith('<')) {
      console.error('Received HTML response instead of JSON:', {
        status: res.status,
        url: res.url,
        responseStart: text.substring(0, 200)
      });
      throw new Error(`Server returned HTML page instead of JSON. This usually indicates the API endpoint doesn't exist or there's a routing conflict.`);
    }
    
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  try {
    console.log(`Making API request: ${method} ${url}`, data ? { data } : {});
    
    const res = await fetch(url, {
      method,
      headers: data ? { "Content-Type": "application/json" } : {},
      body: data ? JSON.stringify(data) : undefined,
      credentials: "include",
    });

    console.log(`API response: ${method} ${url}`, {
      status: res.status,
      statusText: res.statusText,
      contentType: res.headers.get('Content-Type')
    });

    if (!res.ok) {
      const text = await res.text();
      console.error(`API Request Failed: ${method} ${url}`, {
        status: res.status,
        statusText: res.statusText,
        responseText: text.substring(0, 500) + (text.length > 500 ? '...' : '')
      });
      
      // Check if we got HTML instead of JSON
      if (text.trim().startsWith('<')) {
        throw new Error(`Server returned HTML instead of JSON. This usually means the endpoint doesn't exist or there's a routing issue.`);
      }
      
      throw new Error(`${res.status}: ${text || res.statusText}`);
    }

    return res;
  } catch (error) {
    console.error(`Network Error: ${method} ${url}`, error);
    throw error;
  }
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "returnNull" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
