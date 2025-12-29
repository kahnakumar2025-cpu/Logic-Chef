import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useValidateAccessKey() {
  return useMutation({
    mutationFn: async (key: string) => {
      const res = await fetch(api.access.validate.path, {
        method: api.access.validate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });

      if (!res.ok) {
        throw new Error("Invalid access key");
      }
      return api.access.validate.responses[200].parse(await res.json());
    },
  });
}

export function useGenerateAccessKey() {
  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.access.generate.path, {
        method: api.access.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

      if (!res.ok) {
        throw new Error("Failed to generate key");
      }
      return api.access.generate.responses[201].parse(await res.json());
    },
  });
}

export function useAdminLogin() {
  return useMutation({
    mutationFn: async (key: string) => {
      const res = await fetch(api.admin.login.path, {
        method: api.admin.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });

      if (!res.ok) {
        throw new Error("Invalid admin key");
      }
      return api.admin.login.responses[200].parse(await res.json());
    },
  });
}
