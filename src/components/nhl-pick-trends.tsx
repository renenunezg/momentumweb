import { CumulativeUnitsChart, type UnitsSeries } from "@/components/cumulative-units-chart";
import { HowGraded } from "@/components/how-graded";
import { PageSection } from "@/components/page-layout";
import { PagedTable, type PagedCell } from "@/components/paged-table";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  MARKET_LABELS,
  type NhlClosingRecord,
  type NhlPickDay,
  type NhlPickPrice,
  type NhlPickRule,
  type PickMarket,
} from "@/lib/nhl-picks";
import { cn, formatDate, formatNumber, formatPct, formatSigned } from "@/lib/utils";

const num = "text-right font-mono tabular-nums";
const THIN_SAMPLE = 30;
const TONES = { positive: "text-positive", negative: "text-negative" } as const;

type Day = {
  date: string;
  picks: number;
  wins: number;
  losses: number;
  pushes: number;
  profit: number;
  // Running profit through this date: every market, then each one.
  all: number;
  h2h: number;
  totals: number;
};

function days(byDay: NhlPickDay[]): Day[] {
  const running = { all: 0, h2h: 0, totals: 0 };
  const byDate = new Map<string, Day>();
  for (const row of [...byDay].sort((a, b) => a.date.localeCompare(b.date))) {
    running.all += row.profit_units;
    running[row.market] += row.profit_units;
    const day = byDate.get(row.date) ?? {
      date: row.date,
      picks: 0,
      wins: 0,
      losses: 0,
      pushes: 0,
      profit: 0,
      ...running,
    };
    day.picks += row.picks;
    day.wins += row.wins;
    day.losses += row.losses;
    day.pushes += row.pushes;
    day.profit += row.profit_units;
    byDate.set(row.date, { ...day, ...running });
  }
  return [...byDate.values()];
}

// Units to the cent, green above zero and red below it.
function units(value: number): Exclude<PagedCell, string> {
  const cents = Math.round(value * 100);
  return {
    text: `${formatSigned(value, 2)}u`,
    tone: cents > 0 ? "positive" : cents < 0 ? "negative" : null,
  };
}

function ClosingRecord({ closing }: { closing: NhlClosingRecord[] }) {
  const picks = closing.reduce((sum, row) => sum + row.picks, 0);
  return (
    <PageSection>
      <div className="space-y-2">
        <h2 className="type-section">Against the closing line</h2>
        <HowGraded
          label="How this is measured"
          lead={<>Whether the recorded price was better than the last price before puck drop, on settled predictions whose game has a recorded close.</>}
        >
          <p>
            A moneyline prediction beats the close when its recorded price
            pays more than the closing price on the same side. Its value is
            the return that recorded price would earn if the closing price
            with the vig removed were the true probability. Zero is a fair
            bet, and a prediction with no edge sits below zero by the
            book&apos;s margin.
          </p>
          <p>
            A total beats the close when the line moved toward the
            prediction, or held while the price shortened. The line move is
            in goals, positive when the prediction got the better number.
          </p>
          <p>
            Prices that keep beating the close are an earlier sign of an edge
            than the win-loss record, which needs far more games to settle.
            Results are still graded at the recorded price.
          </p>
        </HowGraded>
      </div>
      <Table>
        <TableCaption className="sr-only">Recorded prices against the closing line by market</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Market</TableHead>
            <TableHead className="text-right">With a close</TableHead>
            <TableHead className="text-right">Beat the close</TableHead>
            <TableHead className="text-right">Share</TableHead>
            <TableHead className="text-right">Average value</TableHead>
            <TableHead className="text-right">Average line move</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {closing.map((row) => (
            <TableRow key={row.market}>
              <TableCell className="font-semibold">
                {MARKET_LABELS[row.market]}
                {row.picks < THIN_SAMPLE && (
                  <span className="ml-2 text-xs font-normal text-muted-foreground">Small sample</span>
                )}
              </TableCell>
              <TableCell className={num}>{row.picks}</TableCell>
              <TableCell className={num}>{row.beat}</TableCell>
              <TableCell className={num}>{formatPct(row.beat / row.picks, 0)}</TableCell>
              <TableCell className={num}>
                {row.average_value == null ? "–" : `${formatSigned(row.average_value * 100, 1)}%`}
              </TableCell>
              <TableCell className={num}>
                {row.average_line_move == null ? "–" : `${formatSigned(row.average_line_move, 2)} goals`}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {picks < THIN_SAMPLE && (
        <p className="text-xs text-muted-foreground">
          Closing lines have been recorded for {picks} settled predictions so
          far, too few to read an edge from.
        </p>
      )}
    </PageSection>
  );
}

// One row per pick rule, oldest first; the last is the rule in force.
function RuleRecord({ rules }: { rules: NhlPickRule[] }) {
  return (
    <PageSection>
      <div className="space-y-2">
        <h2 className="type-section">Record by selection rule</h2>
        <p className="text-sm text-muted-foreground">
          The rule that turns a forecast into a prediction has changed during
          the record. Each row counts only the predictions that rule made.
          Average EV is what the rule expected per unit when it published, so
          read it against the ROI beside it.
        </p>
      </div>
      <Table>
        <TableCaption className="sr-only">Prediction record by selection rule</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Rule</TableHead>
            <TableHead className="text-right">Predictions</TableHead>
            <TableHead className="text-right">W-L-P</TableHead>
            <TableHead className="text-right">Pending</TableHead>
            <TableHead className="text-right">Profit</TableHead>
            <TableHead className="text-right">ROI</TableHead>
            <TableHead className="text-right">Average EV</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rules.map((row, i) => {
            const current = i === rules.length - 1;
            const settled = row.wins + row.losses + row.pushes;
            const profit = units(row.profit_units);
            return (
              <TableRow key={row.rule}>
                <TableCell className="font-mono font-semibold">
                  {row.rule}
                  {(current || settled < THIN_SAMPLE) && (
                    <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">
                      {[current && "Current", settled < THIN_SAMPLE && "Small sample"].filter(Boolean).join(" · ")}
                    </span>
                  )}
                  <span className="block font-sans text-xs font-normal text-muted-foreground">
                    {formatDate(row.first_decision_at)} to {current ? "now" : formatDate(row.last_decision_at)}
                  </span>
                </TableCell>
                <TableCell className={num}>{row.picks}</TableCell>
                <TableCell className={num}>
                  {row.wins}-{row.losses}-{row.pushes}
                </TableCell>
                <TableCell className={num}>{row.pending}</TableCell>
                <TableCell className={cn(num, settled > 0 && profit.tone && TONES[profit.tone])}>
                  {settled ? profit.text : "–"}
                </TableCell>
                <TableCell className={num}>{formatPct(row.roi)}</TableCell>
                <TableCell className={num}>{formatPct(row.average_ev)}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </PageSection>
  );
}

// The current rule's settled moneylines by the price taken. A favorite at
// -300 has to win three in four to break even, so a band's wins are read
// against the wins its own probabilities expected, not against half.
function PriceRecord({ prices }: { prices: NhlPickPrice[] }) {
  return (
    <PageSection>
      <div className="space-y-2">
        <h2 className="type-section">Moneyline by price</h2>
        <p className="text-sm text-muted-foreground">
          Settled moneyline predictions under the current rule
          ({prices[0].rule}), by the price taken. Expected wins add up each
          prediction&apos;s own win probability, and the edge is that
          probability minus the price&apos;s break-even.
        </p>
      </div>
      <Table>
        <TableCaption className="sr-only">Moneyline record by the price taken</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Price</TableHead>
            <TableHead className="text-right">Predictions</TableHead>
            <TableHead className="text-right">W-L</TableHead>
            <TableHead className="text-right">Expected wins</TableHead>
            <TableHead className="text-right">Average edge</TableHead>
            <TableHead className="text-right">Profit</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {prices.map((row) => {
            const profit = units(row.profit_units);
            return (
              <TableRow key={row.ord}>
                <TableCell className="font-mono font-semibold">
                  {row.label}
                  {row.picks < THIN_SAMPLE && (
                    <span className="ml-2 font-sans text-xs font-normal text-muted-foreground">Small sample</span>
                  )}
                </TableCell>
                <TableCell className={num}>{row.picks}</TableCell>
                <TableCell className={num}>
                  {row.wins}-{row.losses}
                </TableCell>
                <TableCell className={num}>{formatNumber(row.expected_wins, 1)}</TableCell>
                <TableCell className={num}>
                  {row.average_edge == null ? "–" : `${formatSigned(row.average_edge * 100, 1)} pts`}
                </TableCell>
                <TableCell className={cn(num, profit.tone && TONES[profit.tone])}>{profit.text}</TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </PageSection>
  );
}

// The settled record over time: running units, the record by game date, how
// the recorded prices compare with the close, the current rule's moneylines
// by price, and the record by pick rule.
export function NhlPickTrends({
  byDay,
  closing,
  prices,
  rules,
  market,
}: {
  byDay: NhlPickDay[];
  closing: NhlClosingRecord[];
  // The rule in force's moneyline rows, shortest price first.
  prices: NhlPickPrice[];
  // The selected market's rows, oldest rule first.
  rules: NhlPickRule[];
  market: PickMarket;
}) {
  const record = days(byDay);
  if (!record.length) return null;
  const series: UnitsSeries[] =
    market === "h2h" || market === "totals"
      ? [{ key: market, name: MARKET_LABELS[market], primary: true }]
      : [
          { key: "all", name: "All predictions", primary: true },
          { key: "h2h", name: MARKET_LABELS.h2h },
          { key: "totals", name: MARKET_LABELS.totals },
        ];
  return (
    <>
      <PageSection>
        <h2 className="type-section">Units over time</h2>
        <p className="text-sm text-muted-foreground">
          Running profit by game date at a flat 1 unit per settled
          prediction, against break-even at zero.
        </p>
        <CumulativeUnitsChart data={record} series={series} />
      </PageSection>
      <PageSection>
        <h2 className="type-section">By day</h2>
        <PagedTable
          caption="Settled prediction record by game date"
          columns={["Date", "Predictions", "W-L-P", "Units", "Running units"]}
          paged
          rows={[...record].reverse().map((day) => ({
            key: day.date,
            cells: [
              formatDate(day.date),
              String(day.picks),
              `${day.wins}-${day.losses}-${day.pushes}`,
              units(day.profit),
              units(day.all),
            ],
          }))}
        />
      </PageSection>
      {closing.length > 0 && <ClosingRecord closing={closing} />}
      {prices.length > 0 && <PriceRecord prices={prices} />}
      {rules.length > 1 && <RuleRecord rules={rules} />}
    </>
  );
}
