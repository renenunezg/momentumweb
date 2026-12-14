import { PageShell, PageTitle } from "@/components/page-layout";
import { HowGraded } from "@/components/how-graded";
import {
  CoachArchetypesFigure,
  DefensiveDeadZoneFigure,
  DelayOfGameCurveFigure,
  TimeoutCostBreakdownFigure,
} from "@/components/blog-timeout-figures";
import type { Metadata } from "next";
import type { ComponentType } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { posts } from "../posts";
import { JsonLd } from "@/components/json-ld";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Built in the server module because plain object maps exported from "use client"
// files arrive as opaque client-reference proxies and fail key lookup on the server.
const BLOG_FIGURE_COMPONENTS: Record<string, ComponentType> = {
  "/blog/figures/timeout-cost-breakdown": TimeoutCostBreakdownFigure,
  "/blog/figures/timeout-delay-of-game-curve": DelayOfGameCurveFigure,
  "/blog/figures/timeout-dead-zone": DefensiveDeadZoneFigure,
  "/blog/figures/timeout-coach-archetypes": CoachArchetypesFigure,
};

// Markdown tables follow the same booktabs rules as the app's own tables:
// rule above the header, rule below it, rule at the foot, nothing between rows.
const PROSE_CLASSES =
  "space-y-4 [&_p]:leading-relaxed [&_h2]:type-section [&_h2]:text-foreground [&_h2]:mt-8 [&_h2]:mb-2 [&_h3]:type-subsection [&_h3]:text-foreground [&_h3]:mt-6 [&_h3]:mb-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:space-y-1 [&_strong]:font-semibold [&_code]:font-mono [&_table]:w-full [&_table]:type-label [&_table]:border-collapse [&_thead]:border-y [&_thead]:border-rule-strong [&_tbody]:border-b [&_tbody]:border-rule-strong [&_th]:px-2 [&_th]:py-1.5 [&_th]:text-left [&_th]:type-eyebrow [&_th]:text-muted-foreground [&_th]:whitespace-nowrap [&_td]:px-2 [&_td]:py-1.5 [&_td]:font-mono [&_td]:whitespace-nowrap [&_img]:my-5 [&_img]:border [&_img]:border-border [&_img]:max-w-full";

const markdownComponents: Components = {
  // Markdown wraps standalone images in <p>; unwrap when the image resolves to
  // a <figure> component so the output stays valid HTML without hydration warnings.
  p({ node, children }) {
    const first = node?.children?.length === 1 ? node.children[0] : null;
    if (
      first &&
      first.type === "element" &&
      first.tagName === "img" &&
      typeof first.properties?.src === "string" &&
      first.properties.src in BLOG_FIGURE_COMPONENTS
    ) {
      return <>{children}</>;
    }
    return <p>{children}</p>;
  },
  img({ src, alt }) {
    const key = typeof src === "string" ? src : "";
    const Figure = key ? BLOG_FIGURE_COMPONENTS[key] : undefined;
    if (Figure) {
      return <Figure />;
    }
    // eslint-disable-next-line @next/next/no-img-element -- static markdown blog images use native <img>
    return <img src={key} alt={alt ?? ""} />;
  },
  table({ children }) {
    return (
      <div className="my-5 overflow-x-auto">
        <table>{children}</table>
      </div>
    );
  },
};

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    // A nested openGraph replaces the root one wholesale, so the shared
    // fields are repeated here.
    openGraph: {
      type: "article",
      url: "./",
      siteName: SITE_NAME,
      locale: "en_US",
      publishedTime: post.date,
      authors: [SITE_URL],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <PageShell width="reading">
      <Link
        href="/blog"
        className="type-eyebrow text-muted-foreground hover:text-foreground transition-colors"
      >
        &larr; Blog
      </Link>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.summary,
          datePublished: post.date,
          author: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
          mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
        }}
      />
      <article>
        <p className="font-mono text-xs text-muted-foreground">{post.date}</p>
        <PageTitle className="mt-heading">
          {post.title}
        </PageTitle>
        <p className="mt-4 max-w-[68ch] text-base text-muted-foreground leading-relaxed border-l border-rule-strong pl-4">
          {post.summary}
        </p>
        <div
          className={`mt-8 max-w-[68ch] text-base text-foreground leading-relaxed ${PROSE_CLASSES}`}
        >
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={markdownComponents}
          >
            {post.body}
          </ReactMarkdown>
        </div>
        {post.methodNotes && (
          <div className="mt-8 max-w-[68ch] border-t border-border pt-4">
            <HowGraded label="Method notes">
              <div className="[&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-2 [&_strong]:font-semibold [&_strong]:text-foreground [&_code]:font-mono">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {post.methodNotes}
                </ReactMarkdown>
              </div>
            </HowGraded>
          </div>
        )}
      </article>
    </PageShell>
  );
}
