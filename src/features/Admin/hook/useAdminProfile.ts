import { useQuery } from "@tanstack/react-query";
import { getAdminProfile } from "../service/adminService";

export const useAdminProfile = () =>
  useQuery({
    queryKey: ["admin", "profile"],
    queryFn: getAdminProfile,
  });