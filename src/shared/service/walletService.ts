import { API_ROUTES } from "../api/apiRoutes";
import axiosClient from "../api/axiosClient";
import type{ WalletResponse } from "../types/wallet";

export const getMyWallet = async ( page = 1,limit = 10):Promise<WalletResponse >=> {
    
    const res = await axiosClient.get(API_ROUTES.WALLET.SERVICE_CENTER,{ params:{ page,limit}})

    return res.data.data
}

export const getPlatformWallet = async(page = 1 ,limit = 10):Promise<WalletResponse > =>{

    const res = await axiosClient.get(API_ROUTES.WALLET.ADMIN,{ params:{page,limit}})

    return res.data.data
}
