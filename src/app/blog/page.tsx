import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { PageShell, PageTitle } from "@/components/page-layout";
import { IntentLink } from "@/components/navigation-link";
import { posts } from "./posts";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Research notes and updates from building open sports prediction models.",
};

export default function BlogPage() {
  return (
    <PageShell width="reading">
      <PageTitle>Blog</PageTitle>
      {posts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nothing published yet.</p>
      ) : (
        <ol className="board-list forward-panel overflow-hidden">
          {posts.map(post => (
            <li key={post.slug}>
              <IntentLink href={`/blog/${post.slug}`}
                className="group block p-5 hover:bg-muted/40 focus-visible:-outline-offset-2 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <time dateTime={post.date} className="type-eyebrow text-muted-foreground">{post.date}</time>
                  <ArrowUpRight aria-hidden className="size-5 text-primary" />
                </div>
                <h2 className="mt-2 text-xl font-semibold tracking-tight group-hover:text-primary sm:text-2xl">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{post.summary}</p>
              </IntentLink>
            </li>
          ))}
        </ol>
      )}
    </PageShell>
  );
}
