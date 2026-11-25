export interface ServiceOfferedDTO {
  serviceId: string;
  name: string;
  icon?: string;
  advanceFee: number | null;
  status?: string;
  vehicleTypes: string[];
  serviceModes: string[];
}

export interface ServiceCenterProfileDTO {
  id: string;
  email: string;
  garageName: string;
  ownerName: string;
  phone: string;
  garageProfileImage: { url: string; public_id: string }[];
  location?: { type: "Point"; coordinates: number[] };
  formattedAddress?: string;
  availability?: {
    workingDays: string[];
    workingHours: { start: string; end: string };
  };
  vehicleTypesHandled: string[];
  servicesOffered: ServiceOfferedDTO[];
  verificationStatus?: string;
   rating?:number;
  reviewCount:number;
}


