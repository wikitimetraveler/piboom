import type { PipeConfig, SavedCreation, SymmetryMode } from '../types/studio';

export interface PipeSpecs {
  lengthInches: number;
  lengthCm: number;
  bowlDiameterMm: number;
  weightGrams: number;
  uvRating: number;
  uvLabel: string;
  summary: string;
}

export interface Point2D {
  x: number;
  y: number;
}

export function computePipeSpecs(config: Partial<PipeConfig>): PipeSpecs;
export function computeSymmetryPoints(
  x: number,
  y: number,
  cx: number,
  cy: number,
  mode?: SymmetryMode
): Point2D[];
export function uvFluoresceHex(hex: string, uvIntensity?: number): string;
export function validateSavedItem(raw: unknown): raw is SavedCreation;
