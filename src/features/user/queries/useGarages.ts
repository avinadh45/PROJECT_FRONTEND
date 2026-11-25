import {  useQuery } from "@tanstack/react-query";
import type{ GarageFilter } from "../interface/bookingInterface";
import { fetchGarageDetail, fetchGarages } from "../service/AuthService";



export const useGarage = (filter:GarageFilter | null)=>{

    return useQuery({
        queryKey:["garages",filter],
        queryFn: ()=> fetchGarages(filter!),
        enabled: !!filter
    })
}   

export const useGarageDetail = (serviceCenterId: string | null)=>{

 return   useQuery({
        queryKey: ["garage-detail", serviceCenterId],
        queryFn: ()=> fetchGarageDetail(serviceCenterId!),
        enabled: !!serviceCenterId,
        staleTime: 5 * 60 * 1000,
    })
}