import { useEffect,useState } from "react";
import { getAdminTrends } from "../service/adminService";
import type { AdminTrends,TrendRange } from "../types/adminDashboard";

export const useAdminTrends = (range:TrendRange) =>{ 

      const [trends, setTrends] = useState<AdminTrends | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null); 

  useEffect(()=>{

    let cancelled = false 
    
    const load = async ()=>{

        setLoading(true) 
        setError(null)

        try {
            const data = await getAdminTrends(range)
            if(!cancelled)setTrends(data)

        } catch (error) {
            if (!cancelled) setError("Could not load trends");
        } finally{
             if (!cancelled) setLoading(false);
        }
    }
    load()
    return () =>{
        cancelled = true
    }
  },[range])

  return { trends, loading,error}
}