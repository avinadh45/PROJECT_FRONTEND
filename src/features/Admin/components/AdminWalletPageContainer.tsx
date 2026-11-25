import { useState } from "react";
import { useAdminWallet } from "../hook/useAdminWallet";
import AdminWalletPage from "../pages/Wallet";

export default function AdminWalletPageContainer() { 

    const [ page,setPage ] = useState(1)
    const { data,isLoading,isError, refetch } = useAdminWallet(page)

    return (
        <AdminWalletPage 

        data={data}
        isLoading={isLoading}
        isError={isError}
        onPageChange={setPage}
        onRetry={()=> refetch()}
        />
    )
}