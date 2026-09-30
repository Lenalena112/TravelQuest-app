export interface Trip {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

export interface TripRequest {
  name: string;
  startDate: string;
  endDate: string;
}
