/**
 * Development work by David Lane
 */
export interface PlacePerson {
  id: number;
  name: string;
  birthYear: number | string;
  deathYear: number | string;
  generation: number | null;
}

export interface MigrationPlace {
  id: string;
  name: string;
  state: string;
  region: string;
  lat: number;
  lng: number;
  historicNote: string | null;
  firstYear: number | null;
  lastYear: number | null;
  birthCount: number;
  inboundCount: number;
  outboundCount: number;
  people: PlacePerson[];
}

export interface MigrationFlow {
  id: string;
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  year: number | null;
  childId: number;
  childName: string;
  parentId: number;
  parentName: string;
  distanceMiles: number;
  generation: number | null;
  regionFrom: string;
  regionTo: string;
}

export interface CorridorMove {
  childId: number;
  childName: string;
  parentName: string;
  year: number | null;
}

export interface MigrationCorridor {
  id: string;
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  count: number;
  firstYear: number | null;
  lastYear: number | null;
  distanceMiles: number;
  moves: CorridorMove[];
}

export interface MigrationMeta {
  totalPeople: number;
  resolvedBirthplaces: number;
  totalPlaces: number;
  totalMoves: number;
  totalCorridors: number;
  minYear: number;
  maxYear: number;
  statesReached: number;
  longestMove: {
    fromName: string;
    toName: string;
    childName: string;
    year: number | null;
    distanceMiles: number;
  } | null;
}

export interface MigrationDataset {
  meta: MigrationMeta;
  places: MigrationPlace[];
  flows: MigrationFlow[];
  corridors: MigrationCorridor[];
}

export type WindowMode = 'cumulative' | 'window';
export type CameraPresetId = 'new-england' | 'transatlantic' | 'usa';

export interface ActiveCorridor {
  id: string;
  fromId: string;
  toId: string;
  fromName: string;
  toName: string;
  fromLat: number;
  fromLng: number;
  toLat: number;
  toLng: number;
  count: number;
  firstYear: number | null;
  lastYear: number | null;
  distanceMiles: number;
  moves: CorridorMove[];
  eraYear: number;
}
