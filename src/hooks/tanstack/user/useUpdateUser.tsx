import { useMutation } from "@tanstack/react-query";
import { updateUserApi } from "@/service-apis/user-api";

const useUpdateUser = () => {
  return useMutation({
    mutationFn: async ({ name, email }: { name?: string; email?: string }) => {
      return updateUserApi({ name, email });
    },
  });
};

export default useUpdateUser;
