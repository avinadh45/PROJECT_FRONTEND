import { useEffect } from "react";
import { useQuery,useMutation,useQueryClient } from "@tanstack/react-query";
import  {  getSocket} from "../lib/socket"
import type{ Notification,NotificationList } from "../types/notificationTypes";
import { fetchNotification, fetchUnreadedNotification,markNotificationAsRead,markAllNotificationAsRead } from "../service/notificationService";


export function useNotifications(enabled:boolean){
     console.log("useNotifications called, enabled:", enabled);
    const queryClient = useQueryClient()

    const { data: unreadCount = 0} = useQuery({
        queryKey:["notifications", "unread-count"],
        queryFn: fetchUnreadedNotification,
        enabled
    })
    
    const { data } = useQuery({
        queryKey : ["notifications","list"],
        queryFn: ()=> fetchNotification(1,10),
        enabled
    })

    const markAsReadMutation = useMutation({
        mutationFn:markNotificationAsRead,
        onSuccess: ()=> queryClient.invalidateQueries({queryKey:["notifications"]})
    })

   const markAllAsReadMutation = useMutation({
  mutationFn: markAllNotificationAsRead,     
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
});

    useEffect(()=>{
        if(!enabled) return 
        const socket = getSocket()
         console.log("socket connected?", socket.connected, socket.id);

  socket.on("connect", () => console.log("socket connected:", socket.id));
  socket.on("connect_error", (err) => console.log("socket connect_error:", err.message));
        const handleNewNotification = (notification:Notification)=>{

            queryClient.setQueryData<NotificationList>(["notifications","list"],(old)=>
                old ? { items:[notification,...old.items],total: old.total + 1}: old) ;
            queryClient.setQueryData<number>(["notifications", "unread-count"],(old = 0)=> old + 1);

            if(notification.referenceType === "booking"){
                queryClient.invalidateQueries({queryKey:["bookings"]});
                queryClient.invalidateQueries({ queryKey: ["booking", notification.referenceId] });
            }else{
                queryClient.invalidateQueries({ queryKey:["concerns"]});
                queryClient.invalidateQueries({ queryKey: ["concern", notification.referenceId]})
            }
        }
        socket.on("notification:new",handleNewNotification)
        return ()=>{
            socket.off("notification:new",handleNewNotification)
        }
    },[enabled,queryClient])

    return{
        notifications : data?.items ?? [],
        unreadCount,
        markAsRead:markAsReadMutation.mutate,
        markAllAsRead:markAllAsReadMutation.mutate
    }
}