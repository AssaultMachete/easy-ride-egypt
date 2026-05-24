export interface Location {
  name: string;
  lat: number;
  lng: number;
}

export const LOCATIONS: Location[] = [
  { name: "الإسماعيلية", lat: 30.5965, lng: 32.2715 },
  { name: "فايد", lat: 30.3187, lng: 32.3019 },
  { name: "القنطرة شرق", lat: 30.8584, lng: 32.3306 },
  { name: "القنطرة غرب", lat: 30.8636, lng: 32.3170 },
  { name: "التل الكبير", lat: 30.5500, lng: 31.8167 },
  { name: "أبو صوير", lat: 30.5500, lng: 32.0833 },
  { name: "القصاصين", lat: 30.5667, lng: 31.9333 },
];

export const findLocation = (name: string): Location | undefined =>
  LOCATIONS.find((l) => l.name === name);
