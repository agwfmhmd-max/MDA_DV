import { QueryClient, dehydrate, hydrate, type DehydratedState } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // Ship the server-fetched query cache inside the HTML so the first render matches the server.
    // The cache only holds plain JSON (rows from Supabase), so it is safe to serialise as-is.
    dehydrate: () => ({ queryState: dehydrate(queryClient) as never }),
    hydrate: (dehydrated: { queryState: unknown }) => {
      hydrate(queryClient, dehydrated.queryState as DehydratedState);
    },
  });

  return router;
};
