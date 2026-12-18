import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/site/navbar";
import { Hero } from "@/components/site/hero";
import { About } from "@/components/site/about";
import { Education } from "@/components/site/education";
import { Experience } from "@/components/site/experience";
import { Skills } from "@/components/site/skills";
import { Projects } from "@/components/site/projects";
import { Journey } from "@/components/site/journey";
import { Contact } from "@/components/site/contact";
import { FinalCta, Footer } from "@/components/site/footer";
import { getHomePayload } from "@/lib/seo.functions";
import { isSeoLang, seoHead, type SeoLang, type SeoMeta } from "@/lib/seo";
import { seedPortfolioQueries } from "@/lib/portfolio";

/** Used only if the server could not build the SEO data (never expected). */
const FALLBACK_TITLE = "Mohamed Dah Agove | Banque & Assurance Student & Software Developer";
const FALLBACK_DESCRIPTION =
  "Mohamed Dah Agove – Third-year Banque et Assurance student at ISCAE and Software Developer building digital solutions in finance, education and enterprise management.";

export const Route = createFileRoute("/")({
  // `?lang=fr|ar` is the crawlable URL of each language version (see hreflang in <head>).
  validateSearch: (search: Record<string, unknown>): { lang?: SeoLang | undefined } =>
    isSeoLang(search["lang"]) ? { lang: search["lang"] } : {},
  loaderDeps: ({ search }) => ({ lang: search.lang ?? "en" }),
  loader: async ({ deps, context }): Promise<{ seo: SeoMeta | null }> => {
    try {
      const payload = await getHomePayload({ data: { lang: deps.lang } });
      seedPortfolioQueries(context.queryClient, payload.content);
      return { seo: payload.seo };
    } catch {
      return { seo: null };
    }
  },
  head: ({ loaderData }) => {
    if (loaderData?.seo) return seoHead(loaderData.seo);
    return {
      meta: [
        { title: FALLBACK_TITLE },
        { name: "description", content: FALLBACK_DESCRIPTION },
        { name: "robots", content: "index, follow" },
      ],
    };
  },
  component: Home,
});

function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero />
        <About />
        <Education />
        <Experience />
        <Skills />
        <Projects />
        <Journey />
        <Contact />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
