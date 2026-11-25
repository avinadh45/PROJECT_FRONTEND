

export const normalizeServerErrors = (data:any): Record<string,string> | null =>{ 

    const raw = data?.errors;
    if(!raw) return null 

    const out: Record<string,string> = {}

    if(Array.isArray(raw)){ 

        for( const item of raw){

            const key = item?.field ?? (Array.isArray(item?.path) ? item.path[0] : item?.path);
            if( key && !out[key]) out[key] = String(item.message)
        }

        return Object.keys(out).length > 0 ? out: null
    }

    if( typeof raw === "object"){
        for(const [key,value] of Object.entries(raw)){

            out[key] = Array.isArray(value) ? String(value[0]) : String(value)
        }
        return Object.keys(out).length > 0 ? out : null
    }

    return null 
}