import { userService } from "@/services/user.service";
import { ApiClientError } from "@/types/auth";

export async function checkUsernameAvailability(username: string): Promise<boolean> {
  const res = await userService.checkUsername(username);
  if (!res.body.data) {
    throw new ApiClientError("INVALID_RESPONSE", "Respons server tidak valid.", res.status);
  }
  return res.body.data.available;
}