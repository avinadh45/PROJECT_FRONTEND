import axiosClient from "../../../shared/api/axiosClient";
import type {
  LoginDTO,
  RegisterDTO,
  AuthResponse,
  VerifyOtpDTO,
} from "../interface/authinterface";
import type{ VehicleApiResponse,VehicleListApiResponse } from "../interface/vehicleIntraface";
import { API_ROUTES } from "../../../shared/api/apiRoutes";
import type { BookingConfirmation, BookingOrderPayload, BookingOrderResult, GarageFilter, PaginatedUserBookings, RescheduleBookingPayload, UserBookingDetail, VerifyPaymentPayload } from "../interface/bookingInterface";
import type {  ConcernDetail, ConcernSummary, UserConcernDetail, } from "../interface/concernInterface";
import type { PublicGarage } from "../../../shared/types/garage";
import type { BookingReviewState, CreateReviewPayload, Review, ReviewList } from "../../../shared/types/reviewTypes";

export const Register = async (data: RegisterDTO): Promise<AuthResponse> => {
  const {...user} = data
  const response = await axiosClient.post(API_ROUTES.USER.REGISTER, user);
  return response.data;
};

export const verifyOtp = async (data: VerifyOtpDTO): Promise<AuthResponse> => {
  const response = await axiosClient.post(API_ROUTES.USER.VERIFY_OTP, data);
  return response.data;
};

export const login = async (data: LoginDTO): Promise<AuthResponse> => {
  const response = await axiosClient.post(API_ROUTES.USER.LOGIN, data);

  return response.data;
};
export const resendOtp = async (email: string): Promise<AuthResponse> => {
  const responce = await axiosClient.post(API_ROUTES.USER.RESEND_OTP,{email});
  return responce.data;
};

export const forgotPassword = async (email: string): Promise<AuthResponse> => {
  const responce = await axiosClient.post(API_ROUTES.USER.FORGOT_PASSWORD,{ email});
  return responce.data;
};

export const resetPassword = async (
  token: string,
  email: string,
  password: string,
): Promise<AuthResponse> => {
  const responce = await axiosClient.post(API_ROUTES.USER.RESET_PASSWORD, {
    token,
    email,
    password,
  });
  return responce.data;
};  

export const googleLogin = async (token: string): Promise<AuthResponse> => {
  const response = await axiosClient.post(API_ROUTES.USER.GOOGLE_LOGIN, {token});
  return response.data;
};
export const logout = async()=>{
  return await axiosClient.post(API_ROUTES.USER.LOGOUT) 
}

export const addVehicle = async(formData:FormData):Promise<VehicleApiResponse>=>{
  const response = await axiosClient.post(API_ROUTES.VEHICLE.ADD,formData,{
    headers:{ "Content-Type":"multipart/form-data"},
  })
  return response.data
}

export const getMyVehicle = async():Promise<VehicleListApiResponse>=>{
  const response = await axiosClient.get(API_ROUTES.VEHICLE.GET_VEHICLE) 
  return response.data 
}

export const updateVehicle = async(id:string,formData:FormData):Promise<VehicleApiResponse>=>{

  const responce = await axiosClient.put(API_ROUTES.VEHICLE.UPDATE_VEHICLE(id),formData,{
    headers:{"Content-Type":"multipart/form-data"}
  })
  return responce.data
}

export const getVehicleById = async(id:string):Promise<VehicleApiResponse>=>{
  const vehicle = await axiosClient.get(API_ROUTES.VEHICLE.GET_VEHICLE_BY_ID(id)) 
  return vehicle.data 
}

export const deleteVehicle_API = async(id:string):Promise<void>=>{
  return await axiosClient.delete(API_ROUTES.VEHICLE.DELETE(id))
}

export const fetchGarages = async(filter:GarageFilter)=>{

  const res = await axiosClient.get(API_ROUTES.BOOKING.GARAGES,{params:filter})
  return res.data.data
}

export const fetchCategories  = async()=>{

  const res = await axiosClient.get(API_ROUTES.BOOKING.CATEGORIES,{params: { page: 1, limit: 50, status: "active" }})
  return res.data.data
}


export const fetchSlot  = async(serviceCenterId:string,date:string)=>{

  const res = await axiosClient.get(API_ROUTES.BOOKING.GET_SLOTS(serviceCenterId,date))
  return res.data.data
}

export const createBooking = async(payload:BookingOrderPayload):Promise<BookingOrderResult>=>{
  const res = await axiosClient.post(API_ROUTES.BOOKING.CREATE_ORDER,payload)
  return res.data.data 
}

export const verifyBookingPayment = async(payload:VerifyPaymentPayload):Promise<BookingConfirmation>=>{
  const res = await axiosClient.post(API_ROUTES.BOOKING.VERIFY_PAYMENT,payload)
  return res.data.data
}

export const fetchBookingById  = async(bookingId:string): Promise<BookingConfirmation>=>{

  const res = await axiosClient.get(API_ROUTES.BOOKING.GET_BY_ID(bookingId))
  return res.data.data 
}

export const fetchUserBookings = async(page:number,limit:number,status?:string,search?:string):Promise<PaginatedUserBookings>=>{

  const res = await axiosClient.get(API_ROUTES.USER.MY_BOOKING(page,limit,status,search))
  return res.data.data
}

export const fetchUserBookingDetails = async(bookingId:string):Promise<UserBookingDetail>=>{

  const res = await axiosClient.get(API_ROUTES.USER.BOOKING_DETAILS(bookingId))
  return res.data.data
}

export const cancelBooking = async(bookingId:string):Promise<UserBookingDetail>=>{

  const res = await axiosClient.patch(API_ROUTES.USER.CANCEL(bookingId))
  return res.data.data
}

export const rescheduleBooking = async(bookingId:string,payload:RescheduleBookingPayload):Promise<UserBookingDetail>=>{

  const res = await axiosClient.patch(API_ROUTES.USER.RESCHEDULE(bookingId),payload)
  return res.data.data
}

export const createConcern = async(bookingId:string,issueTitle:string,description:string, 
   imageFile?:File | null , videoFile?: File | null):Promise<ConcernSummary>=>{

    const formData = new FormData()
    formData.append("bookingId",bookingId);
    formData.append("issueTitle",issueTitle);
    formData.append("description",description);
    
     if (imageFile) formData.append("image", imageFile);
  if (videoFile) formData.append("video", videoFile);

  const res = await axiosClient.post(API_ROUTES.CONCERN.CREATE,formData)
  return res.data.data
   }
   
  export const scheduleConcernVisit = async(concenId:string,date:string,slotStartingTime:string,slotEndingTime:string):Promise<ConcernDetail>=>{

    const res = await axiosClient.patch(API_ROUTES.CONCERN.SCHEDULE(concenId),{date, slotStartingTime, slotEndingTime})
    return res.data.data
  } 

  export const fetchUserConcernDetail = async(concernId:string):Promise<UserConcernDetail>=>{

    const res = await axiosClient.get(API_ROUTES.USER.USER_CONCERN_DETAIL(concernId))
    return res.data.data
  }

  export const fetchGarageDetail = async( servceCenterId:string): Promise< PublicGarage> =>{

    const res = await axiosClient.get(API_ROUTES.BOOKING.GARAGE_DETAIL(servceCenterId))
    return res.data.data
  }

  export const createReview = async(bookingId:string, payload:CreateReviewPayload):Promise<Review>=>{

    const res = await axiosClient.post(API_ROUTES.REVIEW.BOOKING(bookingId),payload);
    return res.data.data 
  }

  export const fetchBookingReview = async(bookingId:string):Promise<BookingReviewState>=>{
    
    const res = await axiosClient.get(API_ROUTES.REVIEW.BOOKING(bookingId));
    return res.data.data
  }

  export const fetchGarageReviews = async(serviceCenterId:string,page:number,limit:number):Promise<ReviewList>=>{

    const res = await axiosClient.get(API_ROUTES.REVIEW.GARAGE(serviceCenterId,page,limit))
    return res.data.data
  }

  export const updateReview = async( bookingId:string , payload: CreateReviewPayload): Promise<Review>=>{

    const res = await axiosClient.put(API_ROUTES.REVIEW.BOOKING(bookingId),payload)
    return res.data.data
  }

  export const deleteReview = async(bookingId:string):Promise<void>=>{

    await axiosClient.delete(API_ROUTES.REVIEW.BOOKING(bookingId))
  }