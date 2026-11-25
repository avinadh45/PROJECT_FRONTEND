import { useEffect,useState } from "react";

export function useFetch<T>(fetcher:()=> Promise<T>, deps:unknown[] = []){
    const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null); 

  useEffect(()=>{

    let cancelled = false 

    fetcher()
    .then((result)=>{
        if(!cancelled)setData(result)
    })
.catch(()=>{
     if (!cancelled) setError("Failed to load data");
})
.finally(()=>{
     if (!cancelled) setLoading(false);
})
return ()=> {
    cancelled = true
}
  },deps)

  return  { data,loading,error}
}