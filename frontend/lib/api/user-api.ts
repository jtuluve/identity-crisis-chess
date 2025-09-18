import { apiService } from "./api-service";
import { UserProfile } from "../../types/user.types";

export const userApi = {
  getUserProfile: async (username: string): Promise<UserProfile> => {
    return apiService.get<UserProfile>(`/user/${username}`);
  },
};
