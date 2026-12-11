"use client";

import dynamic from "next/dynamic";
import type { SimulationKey } from "@/data/curriculum";

function SimulationLoadingFallback() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
      กำลังโหลดห้องทดลองเสมือน...
    </div>
  );
}

const ProjectileLab = dynamic(
  () =>
    import("./physics/ProjectileLab").then((mod) => ({
      default: mod.ProjectileLab,
    })),
  { loading: () => <SimulationLoadingFallback /> }
);

const DilutionLab = dynamic(
  () =>
    import("./chemistry/DilutionLab").then((mod) => ({
      default: mod.DilutionLab,
    })),
  { loading: () => <SimulationLoadingFallback /> }
);

const TitrationCurveLab = dynamic(
  () =>
    import("./chemistry/TitrationCurveLab").then((mod) => ({
      default: mod.TitrationCurveLab,
    })),
  { loading: () => <SimulationLoadingFallback /> }
);

interface SimulationRegistryProps {
  simulationKey?: SimulationKey;
}

export function SimulationRegistry({ simulationKey }: SimulationRegistryProps) {
  if (!simulationKey) {
    return null;
  }

  switch (simulationKey) {
    case "projectile-lab":
      return <ProjectileLab />;
    case "dilution-lab":
      return <DilutionLab />;
    case "titration-curve-lab":
      return <TitrationCurveLab />;
    default:
      return null;
  }
}
