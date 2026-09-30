export interface Step {
  id: string;
  name: string;
  note: string | null;
  lat: number;
  lng: number;
}

export interface StepRequest {
  name: string;
  note?: string;
  lat: number;
  lng: number;
}

export interface Trip {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  steps: Step[];
}

export interface TripRequest {
  name: string;
  startDate: string;
  endDate: string;
}
