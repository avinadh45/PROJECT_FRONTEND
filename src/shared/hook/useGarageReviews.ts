import { useQuery } from "@tanstack/react-query";
import { fetchGarageReviews } from "../service/reviewService";

export const useGarageReviews = (serviceCenterId: string | null, limit:number)=>{

    useQuery({

        queryKey: ["garage-reviews",serviceCenterId,limit],
        queryFn: ()=> fetchGarageReviews (serviceCenterId!, 1,limit),
        enabled : !!serviceCenterId,
    })
}
