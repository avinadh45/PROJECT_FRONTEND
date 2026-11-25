import { useEffect, useState } from "react";
import {  getAdminSummary } from "../service/adminService";
import type { AdminSummary } from "../types/adminDashboard";


export const useAdminSummary = () =>{

    const [ summary, setSummary] = useState<AdminSummary | null>(null)
     const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(()=> {

    let cancelled = false 

    const load = async()=>{ 

        try {
           const data = await getAdminSummary();
           if(!cancelled){
            setSummary(data)
           } 

        } catch (error) {
            if(cancelled){
                setError("Could not load summary")
            }
        }finally{
            if (!cancelled) setLoading(false);
        }
    }
    load()
    return ()=>{
        cancelled = true
    }
  },[])
  return { summary,loading,error }
}