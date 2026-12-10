export type ParkingSpot = {
  id: string;
  state: 'Libre' | 'Occupée' | 'Hors ligne';
  distance: string;
};