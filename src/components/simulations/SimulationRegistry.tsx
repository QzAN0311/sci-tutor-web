"use client";

import type { SimulationKey } from "@/data/curriculum";
import { DilutionLab } from "./chemistry/DilutionLab";
import { TitrationCurveLab } from "./chemistry/TitrationCurveLab";
import { ProjectileLab } from "./physics/ProjectileLab";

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
