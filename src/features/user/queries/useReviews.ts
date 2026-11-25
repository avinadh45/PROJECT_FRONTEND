import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createReview,deleteReview,fetchBookingReview, fetchGarageReviews, updateReview } from "../service/AuthService";
import type { BookingReviewState, CreateReviewPayload } from "../../../shared/types/reviewTypes";


export const useBookingReview = (bookingId: string | undefined) =>
    useQuery({
        queryKey:["review","booking",bookingId],
        queryFn:()=> fetchBookingReview(bookingId!),
        enabled: !!bookingId 
    })

 export const useCreateReview = (bookingId:string) =>{

    const queryClient = useQueryClient(); 

    return useMutation({
        mutationFn:(payload:CreateReviewPayload)=> createReview(bookingId,payload),
        onSuccess:(review)=>{
            queryClient.setQueryData<BookingReviewState>(["review", "booking",bookingId],{
                review,
                canReview: false,
            })
            queryClient.invalidateQueries({queryKey:["garage-detail"]});
            queryClient.invalidateQueries({queryKey:["garage-reviews"]})
        }
    })
 } ;

 export const useGarageReviews  = (serviceCenterId: string | null,limit:number)=> 
    useQuery({
        queryKey:["garage-reviews", serviceCenterId,limit],
        queryFn: () => fetchGarageReviews(serviceCenterId!,1,limit),
        enabled: !!serviceCenterId,
    })


 export const useUpdateReview = (bookingId:string)=>{

    const queryClient = useQueryClient();
    return useMutation({ 
        mutationFn: (payload: CreateReviewPayload) => updateReview(bookingId,payload),
        onSuccess: (review)=>{ 
            queryClient.setQueryData<BookingReviewState>(["review", "booking",bookingId],{review,canReview:false})
            queryClient.invalidateQueries({ queryKey:["garage-detail"]}),
            queryClient.invalidateQueries({queryKey:["garage-reviews"]})
        }
    })
 }   

 export const useDeleteReview = (bookingId:string) =>{

   const queryClient = useQueryClient();
    return useMutation({ 
        mutationFn: () => deleteReview(bookingId),
        onSuccess: ()=>{ 
            queryClient.setQueryData<BookingReviewState>(["review", "booking",bookingId],{review:null,canReview:false})
            queryClient.invalidateQueries({ queryKey:["garage-detail"]}),
            queryClient.invalidateQueries({queryKey:["garage-reviews"]})
        }
    })
 }