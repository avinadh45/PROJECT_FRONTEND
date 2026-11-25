import { useLocation,useNavigate } from "react-router-dom";
import NotFoundPage from "../components/AdminNotFoundContainer";

const ADMIN_ACCENT = "#10b981";


export default function AdminNotFoundContainer() { 

  const navigate = useNavigate()
  const location = useLocation() 

  const canGoBack = location.key !== "default"

  return (
    <div className="flex flex-1 flex-col overflow-y-auto" style={{ background: "#0a120e" }}>

      <NotFoundPage 
        embedded
        accent={ADMIN_ACCENT}
        homeLabel="Back to dashboard"
        onGoHome={()=> navigate("/admin/dashboard")}
        onGoBack={() => (canGoBack ? navigate(-1) : navigate("/admin/dashboard"))}/>
    </div>
  )
}