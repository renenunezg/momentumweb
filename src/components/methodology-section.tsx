import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";

export function MethodologySection({ id, title, subtitle, children }: {
  id?: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="min-w-0 scroll-mt-6">
      <Card className="pt-0">
        <CardHeader className="board-heading rounded-none py-4">
          <h2 className="type-section">{title}</h2>
          {subtitle && <CardDescription>{subtitle}</CardDescription>}
        </CardHeader>
        <CardContent className="min-w-0 space-y-3">{children}</CardContent>
      </Card>
    </section>
  );
}

export function FormulaBlock({ children }: { children: ReactNode }) {
  return (
    <div className="my-3 overflow-x-auto rounded-lg border bg-muted px-4 py-3 font-mono text-sm leading-relaxed">
      {children}
    </div>
  );
}
