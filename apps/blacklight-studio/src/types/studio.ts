export type StudioTab = 'poster' | 'pipe' | 'shelf';

export type SymmetryMode = 'none' | 'mirror-x' | 'quad' | 'radial-8' | 'radial-12';

export type BackgroundPattern =
  | 'sunburst'
  | 'tunnel'
  | 'lava'
  | 'nebula'
  | 'checker-wave'
  | 'velvet-void';

export type CenterpieceKind =
  | 'shroom'
  | 'wizard'
  | 'dragon'
  | 'mandala'
  | 'skull-roses'
  | 'custom-pipe';

export type BorderKind =
  | 'none'
  | 'art-nouveau'
  | 'checker-melt'
  | 'neon-double'
  | 'celestial';

export type PosterFont = 'Bungee Shade' | 'Righteous' | 'Monoton' | 'Creepster';

export type StampKind =
  | 'mushroom'
  | 'peace'
  | 'crescent'
  | 'bolt'
  | 'leaf'
  | 'spiral'
  | 'star'
  | 'eye'
  | 'smoke'
  | 'flame'
  | 'skull'
  | 'crystal';

export interface PosterPoint {
  x: number;
  y: number;
}

export interface PosterStroke {
  id: string;
  color: string;
  size: number;
  symmetry: SymmetryMode;
  points: PosterPoint[];
}

export interface PosterStamp {
  id: string;
  kind: StampKind;
  x: number;
  y: number;
  size: number;
  color: string;
  rotation: number;
}

export interface PosterPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  highlight: string;
  ink: string;
}

export interface PosterConfig {
  id: string;
  presetName: string;
  headline: string;
  subhead: string;
  font: PosterFont;
  archedText: boolean;
  background: BackgroundPattern;
  bgDensity: number;
  centerpiece: CenterpieceKind;
  border: BorderKind;
  velvetFlock: boolean;
  palette: PosterPalette;
  strokes: PosterStroke[];
  stamps: PosterStamp[];
}

export type PipeStyle =
  | 'spoon'
  | 'sherlock'
  | 'churchwarden'
  | 'billiard'
  | 'chillum'
  | 'steamroller';

export type PipeMaterial =
  | 'borosilicate'
  | 'uranium'
  | 'illuminati'
  | 'heady-swirl'
  | 'briar'
  | 'ceramic';

export type PipePattern =
  | 'solid'
  | 'spiral'
  | 'wigwag'
  | 'raked'
  | 'dichro'
  | 'dots'
  | 'briar-wood';

export type CarbSide = 'left' | 'right' | 'front' | 'none';

export interface PipeConfig {
  id: string;
  presetName: string;
  style: PipeStyle;
  material: PipeMaterial;
  pattern: PipePattern;
  bodyColor: string;
  swirlColor: string;
  rimColor: string;
  length: number;
  bowlSize: number;
  curve: number;
  thickness: number;
  uvReactive: boolean;
  mariaRings: boolean;
  horns: boolean;
  opalMarble: boolean;
  smokeWisps: boolean;
  carbSide: CarbSide;
}

export interface SavedCreation {
  id: string;
  kind: 'poster' | 'pipe';
  name: string;
  thumbnail: string;
  createdAt: number;
  subtitle: string;
  config: PosterConfig | PipeConfig;
}
