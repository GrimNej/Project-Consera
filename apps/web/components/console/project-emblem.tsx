import {
  Aperture,
  Atom,
  AudioWaveform,
  Binary,
  Blocks,
  Bot,
  Box,
  BrainCircuit,
  Braces,
  Cable,
  ChartSpline,
  CircleDotDashed,
  CloudCog,
  CodeXml,
  Compass,
  Cpu,
  DatabaseZap,
  Fingerprint,
  GitBranch,
  Globe2,
  Hexagon,
  Layers3,
  Network,
  Orbit,
  PackageSearch,
  Radar,
  ScanSearch,
  Sparkles,
  Telescope,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import { projectEmblemIndex } from "./project-emblem-assignment";

const emblemIcons: readonly LucideIcon[] = [
  Atom,
  Aperture,
  AudioWaveform,
  Binary,
  Blocks,
  Bot,
  Box,
  BrainCircuit,
  Braces,
  Cable,
  ChartSpline,
  CircleDotDashed,
  CloudCog,
  CodeXml,
  Compass,
  Cpu,
  DatabaseZap,
  Fingerprint,
  GitBranch,
  Globe2,
  Hexagon,
  Layers3,
  Network,
  Orbit,
  PackageSearch,
  Radar,
  ScanSearch,
  Sparkles,
  Telescope,
  Workflow,
];

export function ProjectEmblem({
  label,
  seed,
  size = "regular",
}: Readonly<{
  label: string;
  seed: string;
  size?: "compact" | "regular";
}>) {
  const index = projectEmblemIndex(seed);
  const Icon = emblemIcons[index]!;

  return (
    <span
      aria-label={`${label} project emblem`}
      className={`project-emblem project-emblem--${size} project-emblem--tone-${index % 6}`}
      role="img"
    >
      <span aria-hidden="true">
        <Icon strokeWidth={1.9} />
      </span>
    </span>
  );
}
