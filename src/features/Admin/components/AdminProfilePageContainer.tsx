import { useNavigate } from "react-router-dom";
import { useAdminProfile } from "../hook/useAdminProfile";
import { useAdminWallet } from "../hook/useAdminWallet";
import AdminProfilePage from "../pages/Profile";


export default function AdminProfilePageContainer(){

    const navigate = useNavigate()

    const { data:profile,isLoading,isError,refetch } = useAdminProfile()
    const { data:wallet} = useAdminWallet(1,1)

    return(
        <AdminProfilePage

        profile={profile}
        walletBalance={wallet?.balance}
        isLoading={isLoading}
        isError={isError}
        onRetry={()=> refetch()}
        onWalletClick={()=> navigate("/admin/earnings")}
        />
    )
}