import { queryOptions } from "@tanstack/react-query";
import { getLedger } from "./api";

export function ledgerQuery(userId: string) {
  return queryOptions({
    queryKey: ["ledger", userId],
    queryFn: ({ signal }) => getLedger(signal),
  });
}
