import { useLocation,useNavigate } from "react-router-dom";

import NotFoundPage from "../../../shared/components/NotFoundPage";

const MECHANIC_ACCENT = "#3b82f6"; 
const MECHANIC_HOME = "/mechanic/dashboard";

export default function MechanicNotFoundContainer() { 

    const navigate = useNavigate()
    const location = useLocation() 

    const canGoBack = location.key !== "default" 

    return (
        <NotFoundPage 
          accent={MECHANIC_ACCENT} 
          homeLabel="Back to dashboard"
          onGoBack={()=> navigate(MECHANIC_HOME)}
          onGoHome={()=> (canGoBack ? navigate(-1) : navigate(MECHANIC_HOME))} />
    )
}
