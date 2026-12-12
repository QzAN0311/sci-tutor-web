"use client";

import dynamic from "next/dynamic";
import type { SimulationKey, SubjectId } from "@/data/curriculum";

function SimulationLoadingFallback() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
      กำลังโหลดห้องทดลองเสมือน...
    </div>
  );
}

const ForceEquilibriumLab = dynamic(
  () =>
    import("./physics/ForceEquilibriumLab").then((mod) => ({
      default: mod.ForceEquilibriumLab,
    })),
  { loading: () => <SimulationLoadingFallback /> }
);

const TorqueBalanceLab = dynamic(
  () =>
    import("./physics/TorqueBalanceLab").then((mod) => ({
      default: mod.TorqueBalanceLab,
    })),
  { loading: () => <SimulationLoadingFallback /> }
);

const RollerCoasterEnergyLab = dynamic(
  () =>
    import("./physics/RollerCoasterEnergyLab").then((mod) => ({
      default: mod.RollerCoasterEnergyLab,
    })),
  { loading: () => <SimulationLoadingFallback /> }
);

const CollisionLab = dynamic(
  () =>
    import("./physics/CollisionLab").then((mod) => ({
      default: mod.CollisionLab,
    })),
  { loading: () => <SimulationLoadingFallback /> }
);

const ProjectileLab = dynamic(
  () =>
    import("./physics/ProjectileLab").then((mod) => ({
      default: mod.ProjectileLab,
    })),
  { loading: () => <SimulationLoadingFallback /> }
);

const CircularMotionLab = dynamic(
  () =>
    import("./physics/CircularMotionLab").then((mod) => ({
      default: mod.CircularMotionLab,
    })),
  { loading: () => <SimulationLoadingFallback /> }
);

const MoleConverterLab = dynamic(
  () =>
    import("./chemistry/MoleConverterLab").then((mod) => ({
      default: mod.MoleConverterLab,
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

const ColligativeLab = dynamic(
  () =>
    import("./chemistry/ColligativeLab").then((mod) => ({
      default: mod.ColligativeLab,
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

const SECTION_SIMULATION_MAP: Record<string, SimulationKey> = {
  "physics/mechanical-equilibrium/4.3": "force-equilibrium-lab",
  "physics/mechanical-equilibrium/4.4": "torque-balance-lab",
  "physics/work-and-energy/5.4": "roller-coaster-energy-lab",
  "physics/momentum-and-collisions/6.5": "collision-lab",
  "physics/projectile-motion/7.1": "projectile-lab",
  "physics/projectile-motion/7.2": "circular-motion-lab",
  "chemistry/mole-and-chemical-formulas/4.3.2": "mole-converter-lab",
  "chemistry/solutions/5.2.2": "dilution-lab",
  "chemistry/solutions/5.3": "colligative-lab",
};

export function getSectionSimulationKey(
  subjectId: SubjectId,
  lessonSlug: string,
  sectionId: string
): SimulationKey | null {
  return (
    SECTION_SIMULATION_MAP[`${subjectId}/${lessonSlug}/${sectionId}`] ?? null
  );
}

function SingleSimulation({ simulationKey }: { simulationKey: SimulationKey }) {
  switch (simulationKey) {
    case "force-equilibrium-lab":
      return <ForceEquilibriumLab />;
    case "torque-balance-lab":
      return <TorqueBalanceLab />;
    case "roller-coaster-energy-lab":
      return <RollerCoasterEnergyLab />;
    case "collision-lab":
      return <CollisionLab />;
    case "projectile-lab":
      return <ProjectileLab />;
    case "circular-motion-lab":
      return <CircularMotionLab />;
    case "mole-converter-lab":
      return <MoleConverterLab />;
    case "dilution-lab":
      return <DilutionLab />;
    case "colligative-lab":
      return <ColligativeLab />;
    case "titration-curve-lab":
      return <TitrationCurveLab />;
    default:
      return null;
  }
}

interface SimulationRegistryProps {
  simulationKey?: SimulationKey;
  simulationKeys?: SimulationKey[];
}

export function SimulationRegistry({
  simulationKey,
  simulationKeys,
}: SimulationRegistryProps) {
  const keys =
    simulationKeys && simulationKeys.length > 0
      ? simulationKeys
      : simulationKey
        ? [simulationKey]
        : [];

  if (keys.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {keys.map((key) => (
        <SingleSimulation key={key} simulationKey={key} />
      ))}
    </div>
  );
}
