export type CategoryId =
  | 'study-productivity'
  | 'math-science'
  | 'pdf-documents'
  | 'writing-language'
  | 'learning-revision'
  | 'student-life';

export type ToolStatus = 'available' | 'beta' | 'coming-soon';

export type ToolIconName =
  | 'Timer'
  | 'CalendarCheck'
  | 'Hourglass'
  | 'Calculator'
  | 'GraduationCap'
  | 'Percent'
  | 'ArrowLeftRight'
  | 'FilePlus2'
  | 'Scissors'
  | 'Minimize2'
  | 'ImagePlus'
  | 'FileText'
  | 'Hash'
  | 'Type'
  | 'Layers'
  | 'CheckSquare'
  | 'Wallet'
  | 'UserCheck';

export interface CategoryRecord {
  id: CategoryId;
  name: string;
  slug: CategoryId;
  description: string;
  shortLabel: string;
}

export interface ToolRecord {
  id: string;
  number: string;
  name: string;
  slug: string;
  categoryId: CategoryId;
  description: string;
  longDescription: string;
  icon: ToolIconName;
  keywords: string[];
  status: ToolStatus;
  featured: boolean;
  route: string;
  instructions: string[];
  limitations: string[];
  privacyNote: string;
  relatedToolIds: string[];
}

export interface RecentToolEntry {
  toolId: string;
  visitedAt: number;
}
