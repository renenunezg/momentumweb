"use client";

import { SITE_TIME_ZONE } from "@/lib/site-time";

import { useState } from "react";
import { DownloadCardLink } from "@/components/download-card-link";
import { HowGraded } from "@/components/how-graded";
import { MlbPlayoffBracket } from "@/components/mlb-playoff-bracket";
import { ViewTabs, ViewTabPanel } from "@/components/view-tabs";
import { PLAYOFF_STAGE_NAMES, type PlayoffEdition, type PlayoffStage } from "@/lib/mlb-playoffs";


// One tab per round: the bracket as the model saw it going into that round.
// Earlier tabs stay as they were published, so each prediction can be judged
// against what happened next.
export function MlbPlayoffEditions({
  editions,
}: {
  editions: PlayoffEdition[];
}) {
  const latest = editions[editions.length - 1].stage;
  const [stage, setStage] = useState<PlayoffStage>(latest);

  return (
    <ViewTabs
      label="Forecast before each round"
      options={editions.map((edition) => ({
        key: edition.stage,
        label: PLAYOFF_STAGE_NAMES[edition.stage],
      }))}
      value={stage}
      onValueChange={setStage}
    >
      {editions.map(({ stage: key, forecast }) => (
        <ViewTabPanel key={key} value={key} className="space-y-section">
          <div className="space-y-heading">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="type-section">
                Before the {PLAYOFF_STAGE_NAMES[key]}
              </h2>
              <DownloadCardLink
                href={`/mlb/playoffs/card/${key.toLowerCase()}`}
                landscapeHref={`/mlb/playoffs/card/wide-${key.toLowerCase()}`}
                filename={`mlb-projected-bracket-${forecast.season}-${key.toLowerCase()}.png`}
              />
            </div>
            <HowGraded label="How this works"
              lead={<>{key === latest ? "The latest forecast. It stays fixed once the round begins." : "Frozen before this round and not updated with later results."}</>}
            >
              <p>
                {key === "WC"
                  ? "The original bracket, forecast before the first postseason game."
                  : `Results through the previous round are locked. The rest of the bracket is the forecast going into the ${PLAYOFF_STAGE_NAMES[key]}.`}
              </p>
            </HowGraded>
            <p className="text-xs text-muted-foreground">
              Published{" "}
              {new Date(forecast.generated_at).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
                timeZone: SITE_TIME_ZONE,
              })}
              .
            </p>
          </div>
          <MlbPlayoffBracket forecast={forecast} initialRound={key} />
        </ViewTabPanel>
      ))}
    </ViewTabs>
  );
}
