import { MeasureBar } from "./measure-bar";

export function GradeBar({ grade }: { grade: number | null }) {
  return <MeasureBar percent={grade == null ? null : ((grade - 20) / 60) * 100} className="inline-block w-14 align-middle" />;
}
