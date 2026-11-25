import { API_ROUTES } from "../api/apiRoutes";
import axiosClient from "../api/axiosClient";
import type { Invoice, PaymentOrder, ServiceCenterInvoice } from "../types/invoiceTypes";


export const generateInvoice = async(bookingId:string): Promise<ServiceCenterInvoice>=>{

    const res = await axiosClient.post(API_ROUTES.INVOICE.CENERATE(bookingId))
    return res.data.data
}

export const fetchServiceCenterInvoice = async(bookingId:string): Promise<ServiceCenterInvoice> =>{

    const res = await axiosClient.get(API_ROUTES.INVOICE.SERVICE_CENTER_DETAIL(bookingId))
    return res.data.data 
}

export const fetchUserInvoice = async(bookingId:string): Promise<Invoice> =>{

    const res = await axiosClient.get(API_ROUTES.INVOICE.USER_DETAIL(bookingId))
    return res.data.data 
}

export const createInvoicePaymentOrder = async(invoiceId: string): Promise<PaymentOrder> =>{

    const res = await axiosClient.post(API_ROUTES.INVOICE.CREATE_PAYMENT(invoiceId))
    return res.data.data 
}

export const verifyInvoicePayment = async(invoiceId:string,razorpayOrderId:string,razorpayPaymentId:string,razorpaySignature:string): Promise<Invoice> =>{

    const res = await axiosClient.post(API_ROUTES.INVOICE.VERIFY_PAYMENT(invoiceId),{
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature
    })
    return res.data.data
}
