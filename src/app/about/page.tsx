import { PageSection, PageShell } from "@/components/page-layout";
import type { Metadata } from "next";
import { ArrowUpRight, FileText, Mail, MapPin } from "lucide-react";
import Image from "next/image";
import { IntentLink } from "@/components/navigation-link";
import { JsonLd } from "@/components/json-ld";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL, SOCIAL_LINKS } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "René Núñez is a Data & AI Engineer working on statistical modeling, forecasting, data engineering, AI evaluation, and sports analytics.",
};

const strengths = [
  {
    title: "Probabilistic modeling",
    body: "I fit hierarchical Bayesian models with NUTS in PyMC and NumPyro, use JAX for computation and carry parameter uncertainty through Monte Carlo simulations.",
  },
  {
    title: "Forecast evaluation",
    body: "I check calibration, Brier scores and log loss with walk-forward validation. I report which data I held out and compare forecasts with closing lines where available.",
  },
  {
    title: "Data engineering",
    body: "I use Python, SQL and Postgres to build data pipelines, schedule jobs with GitHub Actions and control which jobs can write to Supabase.",
  },
  {
    title: "Reporting",
    body: "I build SQL reporting systems and dashboards in Power BI and Tableau. This site runs on Next.js and TypeScript.",
  },
];

const experience = [
  {
    role: "Data & AI Engineer",
    org: "Group U",
    when: "2026 – present",
    body: "I rebuilt nightly Python forecasts for a contact center handling about 46,000 calls per week. Evening updates reduced Tuesday–Friday weighted absolute percentage error (WAPE) from 3.68% to 3.15% in an 83-week evaluation. I also model how staffing affects missed calls to inform hiring decisions.",
    detail: "I automate executive KPI reporting and built an internal operations app that cut supervisor dashboard load time from 56 to 2.9 seconds. I used a Python and Claude evaluation harness on 258 human-reviewed calls to validate a model upgrade that increased agreement with human reviewers from 61% to 70%, reduced cost per call by 33%, and cut latency from 58 to 24 seconds.",
  },
  {
    role: "Data Science Research Volunteer",
    org: "Salk Institute for Biological Studies",
    when: "Jul 2025 – Mar 2026",
    body: "In a behavioral neuroscience study, I labeled tube-test videos for a SLEAP pose-estimation model. I corrected inconsistencies across cohorts and used cross-validation to identify which displacement classifications were reliable.",
  },
  {
    role: "Data Analyst",
    org: "Tijuana City Council",
    when: "Jan – Jul 2025",
    body: "I built a beneficiary lookup dashboard for elected officials and staff on an air-gapped network. Query changes cut lookup time by 22% during live sessions. Automating the data pipeline reduced manual handling by 30%.",
  },
  {
    role: "Data Analyst",
    org: "Executive Offices",
    when: "2022 – 2024",
    body: "I built SQL reports on billing, occupancy and fiscal activity for Mexican companies entering the U.S. market. Fixing duplicate records, entry errors and malformed dates reduced the error rate by 26%.",
  },
];

const models = [
  {
    name: "MLB",
    href: "/mlb/methodology",
    body: "Hitter and pitcher grades, skill profiles, projected production, and trade value, alongside a Bayesian plate-appearance model and game simulator.",
  },
  {
    name: "College football",
    href: "/cfb/methodology",
    body: "Team and unit ratings, position-specific player grades, and player comparisons, with possession-level modeling and public forecast evaluation.",
  },
  {
    name: "NFL",
    href: "/nfl/methodology",
    body: "Team ratings from drive-level EPA, player grades, projected production, and position-specific comparisons, with season and awards analysis.",
  },
  {
    name: "NHL",
    href: "/nhl/methodology",
    body: "Team ratings from goals and expected goals and a Poisson goal model, with attack and defense strengths and public evaluation of win probabilities against the market.",
  },
  {
    name: "LMB",
    href: "/lmb/methodology",
    body: "Liga Mexicana de Béisbol game forecasts from Bayesian player skills and a lineup simulation, blended with and benchmarked against the Kalshi market.",
  },
];

function ProfileSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <PageSection className="grid gap-4 space-y-0 border-t py-7 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-8 sm:py-9">
      <h2 className="study-label type-eyebrow pt-1.5">{title}</h2>
      <div className="min-w-0">{children}</div>
    </PageSection>
  );
}

export default function AboutPage() {
  return (
    <PageShell className="max-w-4xl gap-0 sm:pt-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: SITE_NAME,
          url: SITE_URL,
          image: `${SITE_URL}/portrait.jpeg`,
          jobTitle: "Data & AI Engineer",
          sameAs: SOCIAL_LINKS.map(link => link.href),
        }}
      />
      <header className="grid grid-cols-[minmax(0,1fr)_4.75rem] items-center gap-x-3 gap-y-5 pb-6 sm:grid-cols-[minmax(0,1fr)_9.5rem] sm:gap-x-10 sm:pb-8">
        <div>
          <p className="study-label type-eyebrow text-muted-foreground">Data &amp; AI Engineer</p>
          <h1 className="type-display mt-2 tracking-[-0.04em] sm:text-[3.5rem] sm:leading-[1.08]">
            Ren&eacute; N&uacute;&ntilde;ez
          </h1>
          <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPin aria-hidden className="size-3.5" /> San Diego &middot; Tijuana
          </p>
        </div>
        <Image
          src="/portrait.jpeg"
          alt={SITE_NAME}
          width={880}
          height={1280}
          className="h-auto w-full rounded-[var(--panel-radius)] sm:row-span-2"
          unoptimized
          priority
        />
        <div className="col-span-full max-w-[60ch] space-y-3 text-base leading-relaxed sm:col-span-1">
          <p>
            I build Momentum, where I publish original sports research, player grades, team ratings
            and game forecasts. I keep a public record of how each model performs, with comparisons
            to closing lines when available.
          </p>
          <p className="text-muted-foreground">
            At Group U, I build operational forecasting, reporting, and AI evaluation systems.
            My background includes behavioral neuroscience research and municipal data systems.
          </p>
        </div>
      </header>

      <nav aria-label="Contact and profiles" className="flex flex-col border-t py-2 text-sm font-semibold sm:flex-row sm:items-center sm:justify-between">
        <a href={`mailto:${CONTACT_EMAIL}`} className="inline-flex min-h-11 items-center gap-2 text-primary hover:underline">
          <Mail aria-hidden className="size-4" /> {CONTACT_EMAIL}
        </a>
        <div className="flex items-center justify-between gap-2 sm:gap-5">
          <a href="/resume.pdf" target="_blank" rel="noopener noreferrer" aria-label="Résumé (PDF)"
            className="inline-flex min-h-11 items-center gap-1.5 hover:text-primary">
            <FileText aria-hidden className="size-4" /> R&eacute;sum&eacute;
          </a>
          {SOCIAL_LINKS.map(({ label, href }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 hover:text-primary">
              {label}<ArrowUpRight aria-hidden className="size-3.5 text-muted-foreground" />
            </a>
          ))}
        </div>
      </nav>

      <ProfileSection title="Experience">
        <ol className="space-y-6">
          {experience.map(({ role, org, when, body, detail }) => (
            <li key={org}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h3 className="type-subsection">{org}</h3>
                <span className="type-meta tabular-nums text-muted-foreground">{when}</span>
              </div>
              <p className="mt-0.5 text-sm font-semibold text-primary">{role}</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
              {detail && <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{detail}</p>}
            </li>
          ))}
        </ol>
      </ProfileSection>

      <ProfileSection title="Education">
        <h3 className="type-subsection">CETYS Universidad</h3>
        <p className="mt-0.5 text-sm font-semibold text-primary">B.S. in Computer Science &middot; 2025</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          I earned the EGEL-CENEVAL Sobresaliente distinction in Intelligent Computing and spent
          an exchange semester at Universit&agrave; di Bergamo studying data science and machine learning.
        </p>
      </ProfileSection>

      <ProfileSection title="Methods">
        <dl className="grid gap-x-7 gap-y-5 md:grid-cols-2">
          {strengths.map(({ title, body }) => (
            <div key={title}>
              <dt className="font-semibold">{title}</dt>
              <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</dd>
            </div>
          ))}
        </dl>
      </ProfileSection>

      <ProfileSection title="Momentum">
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
          I use these models for sports analysis, fantasy and DFS research. Each link opens the model methodology.
        </p>
        <ul className="board-list forward-panel overflow-hidden">
          {models.map(({ name, href, body }) => (
            <li key={href}>
              <IntentLink href={href} className="group grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 p-4 hover:bg-muted focus-visible:-outline-offset-2">
                <span className="font-semibold group-hover:text-primary">{name}</span>
                <ArrowUpRight aria-hidden className="size-4 self-center text-primary" />
                <span className="col-span-full text-sm leading-relaxed text-muted-foreground">{body}</span>
              </IntentLink>
            </li>
          ))}
        </ul>
      </ProfileSection>

      <ProfileSection title="Looking for">
        <div className="space-y-3 leading-relaxed">
          <p>
            I&apos;m looking for opportunities in baseball and football analytics, including
            applied research, player evaluation and decision science. I&apos;m also interested
            in data science, quantitative modeling, forecasting, analytics engineering and
            applied AI across industries.
          </p>
          <p>
            I&apos;m open to San Diego-based and U.S.-remote roles, and would consider relocating
            for the right opportunity in sports. I&apos;m especially drawn to work that combines
            statistical modeling, rigorous evaluation and practical decisions.
          </p>
        </div>
      </ProfileSection>
    </PageShell>
  );
}
