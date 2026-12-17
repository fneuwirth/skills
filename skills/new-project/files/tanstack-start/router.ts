import { QueryClient } from "@tanstack/react-query";
import { createRouter as createTanStackRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { routeTree } from "~/routeTree.gen";

// Data the server rendered stays fresh this long, so the browser does not fetch it again on load.
const DEFAULT_STALE_TIME_MS = 60_000;

function getRouter() {
  // Created per router, so on the server no request sees another request's cache.
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: DEFAULT_STALE_TIME_MS } },
  });

  const router = createTanStackRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    // TanStack Query owns the cache, so every preload asks it instead of reusing loader data.
    defaultPreloadStaleTime: 0,
  });

  // Sends the server's query cache to the browser and provides the client to the components.
  setupRouterSsrQueryIntegration({ router, queryClient });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}

export { getRouter };
