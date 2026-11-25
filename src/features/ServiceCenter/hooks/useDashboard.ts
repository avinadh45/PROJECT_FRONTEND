import  { useQuery } from "@tanstack/react-query"; 
import { fetchDashboardSummary,fetchDashboardTrend, fetchTodayBookings } from "../services/ServiceCenterService";
import type { TrendRange } from "../types/dashboardTypes";


export const useDashboardSummary = ()=>{

   return useQuery({
    queryKey :  ["dashboard", "summary"],
    queryFn: fetchDashboardSummary,
    staleTime: 60_000
   })
}
export const useDashboardTrends = (range:TrendRange)=> {

    return useQuery({
        queryKey:["dashboard", "trends", range],
        queryFn: ()=> fetchDashboardTrend(range),
        staleTime: 60_000
    })
}

export const useTodayBookings =()=>{

    return useQuery({
        queryKey: ["dashboard", "today"],
        queryFn: fetchTodayBookings , 
        staleTime: 60_000 
    })
}
