import axiosClient from "../api/axiosClient";
import { API_ROUTES } from "../api/apiRoutes";
import type { ReviewList } from "../types/reviewTypes";

export const fetchGarageReviews = async(serviceCenterId:string,page:number,limit:number):Promise<ReviewList>=>{

    const res = await axiosClient.get(API_ROUTES.REVIEW.GARAGE(serviceCenterId,page,limit))
    return res.data.data 
}