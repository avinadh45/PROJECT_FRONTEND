import { getMyWallet } from "../../../shared/service/walletService";
import { useQuery,keepPreviousData } from "@tanstack/react-query";


export const useMyWallet = ( page:number,limit = 10)=> 
    useQuery({
        queryKey:["wallet", "serviceCenter", page, limit],
        queryFn: ()=> getMyWallet(page,limit),
        placeholderData: keepPreviousData
    })

    