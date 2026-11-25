import {  useEffect, useState } from "react";
import { getAdminAttention } from "../service/adminService";
import type{ AdminAttention } from "../../../shared/types/adminDashboard";


export const useAdminAttention =()=>{

    const [ attention,setAttention ] = useState< AdminAttention | null>(null)
    const [ loading,setLoading] = useState(true)
    const [ error, setError] = useState< string | null>(null);

    useEffect(() =>{

        let cancelled = false; 

        const load = async()=>{

            try {
                const data = await getAdminAttention()
                if(!cancelled) setAttention(data)
            } catch (error) {
                if (!cancelled) setError("Could not load attention items");
            } finally {
                if (!cancelled) setLoading(false);
            }
        }
        load()
        return ()=> {
            cancelled = true
        }
    },[])
    return { attention,loading,error }
}