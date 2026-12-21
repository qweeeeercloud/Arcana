import type { Category } from '../client/domain/types.js';

export interface MemoryAnchor {
  id: string;
  spaceId: string;
  spaceName: string;
  locusId: string;
  locusName: string;
  order: number;
  batchId: string;
  batchTitle: string;
  firstPrincipleFormula: string;
  cognateOrExtension?: string;
  visualSummary: string;
  hudLine1: string;
  hudLine2: string;
  commentary: string;
  hudImagePath?: string;
  rawImagePath?: string;
  anchoredAt: string;
}

export interface Locus {
  id: string;
  order: number;
  name: string;
  description: string;
  referenceImagePath?: string;
}

export interface Space {
  id: string;
  name: string;
  description: string;
  loci: Locus[];
  referenceImagePath?: string;
}

export interface Station {
  id: string;
  order: number;
  cardId?: string;
  locusId: string;
  locusName: string;
  knowledgeType: KnowledgeCategory;
  keyword: string;
  phoneticOrTag?: string;
  coreMeaning: string;
  firstPrincipleFormula: string;
  cognateOrExtension?: string;
  visualSummary: string;
  hudLine1: string;
  hudLine2: string;
  commentary: string;
  rawImagePath?: string;
  hudImagePath?: string;
}

export interface PalaceBatch {
  id: string;
  title: string;
  spaceId: string;
  spaceName: string;
  openingNarration: string;
  stations: Station[];
  createdAt: string;
  archivedNotePath?: string;
}

export interface PalaceState { spaces: Space[]; batches: PalaceBatch[] }

export interface VaultConfig {
  vaultPath: string;
  notesDir: string;
  imagesDir: string;
  spacedRepetitionTag: string;
  spacedRepetitionEnabled: boolean;
}

export const knowledgeCategories = {
  vocab: '词语秘典',
  material: '材料学',
  math: '数学',
  paper: '学术文献',
  mistake: '错题复盘',
} as const satisfies Record<string, Category>;

export type KnowledgeCategory = keyof typeof knowledgeCategories;
