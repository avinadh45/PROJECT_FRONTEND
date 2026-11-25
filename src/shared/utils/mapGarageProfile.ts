import type { ServiceCenterProfileDTO } from "../../features/ServiceCenter/types/serviceCenterProfileTypes";
import type { GarageProfile, } from "../../features/ServiceCenter/pages/Profile";

const DAYS = [
  { short: "Mon", full: "Monday" },
  { short: "Tue", full: "Tuesday" },
  { short: "Wed", full: "Wednesday" },
  { short: "Thu", full: "Thursday" },
  { short: "Fri", full: "Friday" },
  { short: "Sat", full: "Saturday" },
  { short: "Sun", full: "Sunday" },
]; 

 export function getOffDays(workingDays: string[] = []): string[] {
  if (workingDays.length === 0) return [];
  return DAYS.filter(
    (d) => !workingDays.includes(d.short) && !workingDays.includes(d.full),
  ).map((d) => d.full);
}
export function mapToGarageProfile(dto: ServiceCenterProfileDTO): GarageProfile {
  return {
    id:dto.id,
    name: dto.garageName,
    ownerName: dto.ownerName,
    phone: dto.phone,
    email: dto.email,
    address: dto.formattedAddress ?? "",
    workingDays: dto.availability?.workingDays?.join(", ") ?? "",
    workingHours: dto.availability
      ? `${dto.availability.workingHours.start} - ${dto.availability.workingHours.end}`
      : "",
   offDays: getOffDays(dto.availability?.workingDays).join(", "),
    bannerImages: [
      dto.garageProfileImage?.[0]?.url,
      dto.garageProfileImage?.[1]?.url,
    ] as [string?, string?],
    vehicleTypes: dto.vehicleTypesHandled ?? [],
    services: dto.servicesOffered.map((a) => ({
      id: a.serviceId,
      name: a.name,
      icon: a.icon,
    })),
    rating:dto.rating,
    reviewCount: dto.reviewCount
  };
}