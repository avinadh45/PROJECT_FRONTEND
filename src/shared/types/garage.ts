export interface PublicGarage {
  id: string;
  garageName: string;
  images: string[];
  formattedAddress?: string;
  location?: { lat: number; lng: number };
  availability?: { workingDays: string[]; workingHours: { start: string; end: string } };
  vehicleTypes: string[];
  services: {
    serviceId: string;
    name: string;
    icon?: string;
    advanceFee: number | null;
    vehicleTypes: string[];
    serviceModes: string[];
  }[];
  rating?:number, 
  reviewCount:number
}