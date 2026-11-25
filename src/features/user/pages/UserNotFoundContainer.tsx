import { useLocation, useNavigate } from "react-router-dom";
import NotFoundPage from "../components/NotFoundPage";

export default function UserNotFoundContainer(){

    const navigate = useNavigate();
    const location = useLocation(); 


    const canGoBack = location.key !== "default"; 

    return(
        <NotFoundPage 
         homeLabel="Back to home"
         onGoHome={()=> navigate("/dashboard")}
         onGoBack={()=> (canGoBack ? navigate(-1) : navigate("/"))}/>
    )
}
