import { API_ROUTES } from "../api/apiRoutes";
import axiosClient from "../api/axiosClient";
import type { NotificationList } from "../types/notificationTypes";
import type{ Notification } from "../types/notificationTypes";

export const fetchNotification = async(page:number,limit:number):Promise<NotificationList>=>{
    const res = await axiosClient.get(API_ROUTES.NOTIFICATION.NOTIFI(page,limit))
    return res.data.data 
}

export const fetchUnreadedNotification = async():Promise<number>=>{

    const res = await axiosClient.get(API_ROUTES.NOTIFICATION.UNREAD_COUNT)
    return res.data.data 
}

export const markNotificationAsRead = async(id:string):Promise<Notification>=>{
    const res = await axiosClient.patch(API_ROUTES.NOTIFICATION.MARK_AS_READ(id))
    return res.data.data
}

export const markAllNotificationAsRead = async():Promise<void>=>{

    await axiosClient.patch(API_ROUTES.NOTIFICATION.MARKALLASREAD)
}

