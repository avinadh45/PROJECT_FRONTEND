import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { getPlatformWallet } from "../../../shared/service/walletService";

export const useAdminWallet = (page: number, limit = 10) =>
  useQuery({
    queryKey: ["wallet", "serviceCenter", page, limit],
    queryFn: () => getPlatformWallet(page, limit),
    placeholderData: keepPreviousData,
  });
