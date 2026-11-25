
export async function reverseGeocode(lat:number,lng:number):Promise< string | undefined> {

    try {
        
        const res = await fetch( `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=en`,)
        if(!res.ok){
            return undefined
        }
        const data = await res.json()
        return data.display_name as string | undefined
    } catch{
        return undefined
    }
} 