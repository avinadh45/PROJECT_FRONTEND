
export interface Review { 

    id:string;
    rating:number;
    comment?:string;
    createdAt:string;
    userName:string;
    edited?: boolean;
}

export interface ReviewList {
  items: Review[];
  total: number;
}

export interface CreateReviewPayload {

    rating: number;
  comment?: string;
}

export interface BookingReviewState { 

  review: Review | null 
  canReview : boolean
}