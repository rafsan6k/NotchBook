import React from 'react';
import {
  ArrowLeftRight,
  Calculator,
  CalendarCheck,
  CheckSquare,
  FilePlus2,
  FileText,
  GraduationCap,
  Hash,
  Hourglass,
  ImagePlus,
  Layers,
  Minimize2,
  Percent,
  Scissors,
  Timer,
  Type,
  UserCheck,
  Wallet,
} from 'lucide-react';
import type { ToolIconName } from '../../types/tools';

const ICON_MAP: Record<ToolIconName, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  Timer,
  CalendarCheck,
  Hourglass,
  Calculator,
  GraduationCap,
  Percent,
  ArrowLeftRight,
  FilePlus2,
  Scissors,
  Minimize2,
  ImagePlus,
  FileText,
  Hash,
  Type,
  Layers,
  CheckSquare,
  Wallet,
  UserCheck,
};

export function ToolIcon({ name, className = 'w-5 h-5' }: { name: ToolIconName; className?: string }) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} aria-hidden={true} />;
}
