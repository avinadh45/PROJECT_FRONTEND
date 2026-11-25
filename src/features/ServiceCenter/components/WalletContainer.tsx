import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMyWallet } from "../hooks/useWallet";
import WalletPage from "../pages/walletPage";


export default function WalletPageContainer(){

    const navigate = useNavigate()
    const [page,setPage] = useState(1)

    const { data,isLoading,isError,refetch } = useMyWallet(page)

    return(
        <WalletPage 
            data={data}
            isLoading={isLoading}
            isError={isError}
            onPageChange={setPage}
            onRetry={()=> refetch()}
            onBack={()=> navigate("/service-center/garage")}
        />
    )
}