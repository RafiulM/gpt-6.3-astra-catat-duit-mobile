import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { save } from "./api";
import { applyChange } from "./model";
import { ledgerQuery } from "./queries";

export function useLedger(userId: string) {
  const client = useQueryClient();
  const options = ledgerQuery(userId);
  const query = useQuery(options);
  const mutation = useMutation({
    mutationFn: save,
    networkMode: "always",
    onSuccess: async (saved, change) => {
      await client.cancelQueries({ queryKey: options.queryKey });
      client.setQueryData(options.queryKey, (current) =>
        current ? applyChange(current, change, saved) : current,
      );
      void client.invalidateQueries({ queryKey: options.queryKey });
    },
  });
  return { query, mutation };
}
