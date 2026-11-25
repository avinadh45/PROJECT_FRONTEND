import { useLocation, useNavigate } from "react-router-dom";
import NotFoundPage from "../components/NotFoundPage";

const SERVICE_CENTER_ACCENT = "#3b82f6"; 

export default function ServiceCenterNotFoundContainer(){

    const navigate  = useNavigate()
    const location = useLocation() 

    const canGoBack = location.key!=="default" 

        return (
            <NotFoundPage
                embedded
                accent={SERVICE_CENTER_ACCENT}
                homeLabel="Back to dashboard"
                onGoHome={()=> navigate("/service-center/dashboard")}
                onGoBack={()=> (canGoBack? navigate(-1): navigate("/service-center/dashboard"))}/>
        )
}