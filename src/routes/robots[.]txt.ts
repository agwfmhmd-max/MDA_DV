import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const [{ loadHomeContent, resolveOrigin }, { buildRobots }] = await Promise.all([
          import("@/lib/seo.server"),
          import("@/lib/seo"),
        ]);
        const content = await loadHomeContent();
        const url = new URL(request.url);
        const origin = resolveOrigin(
          content.settings,
          url,
          request.headers.get("x-forwarded-host") ?? undefined,
          request.headers.get("x-forwarded-proto") ?? undefined,
        );
        return new Response(buildRobots(origin), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
          },
        });
      },
    },
  },
});
