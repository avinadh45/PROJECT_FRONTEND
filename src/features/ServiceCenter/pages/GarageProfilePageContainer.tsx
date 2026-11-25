import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { fetchMyGarageProfile, updateGarageCoverImages } from "../services/ServiceCenterService";
import { mapToGarageProfile } from "../../../shared/utils/mapGarageProfile";
import type { GarageProfile } from "./Profile";
import GarageProfilePage from "./Profile";


export default function GarageProfilePageContainer() { 

   const navigate = useNavigate();
  const [profile, setProfile] = useState<GarageProfile | null>(null);
  const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    const handleUpload = async (files: File[]) => {
  setUploading(true);
  try {
    const dto = await updateGarageCoverImages(files);
    setProfile(mapToGarageProfile(dto));
  }catch(err:any){
    console.error("Upload failed:", err.response?.data?.message ?? err.message);
  }finally {
    setUploading(false);
  }
}

  useEffect(()=>{
    fetchMyGarageProfile()
    .then((dto)=> setProfile(mapToGarageProfile(dto)))
    .finally(()=> setLoading(false))
  },[])

  if (loading) return <div className="min-h-[60vh]" />;
  if (!profile) return null; 

  return(
   <GarageProfilePage
  garage={profile}
  onUploadImages={handleUpload}
  uploading={uploading}
  onBack={() => navigate(-1)}
  onEdit={() => navigate("/service-center/garage-profile/edit")}
  onOpenWallet={() => navigate("/service-center/earnings")}
/>
  )
}

