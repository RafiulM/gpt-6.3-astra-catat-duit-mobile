import type { Entry, Ledger, DataResponse } from "@starter/shared/types";
import type {
  EntryInput,
  Category,
  Budget,
} from "@starter/shared/validators/ledger";
import { apiFetch } from "@/lib/api/client";

export type Command =
  | { type: "add" | "edit"; value: EntryInput }
  | { type: "remove"; id: string }
  | { type: "category"; value: Category }
  | { type: "budget"; value: Budget };

export function getLedger(signal: AbortSignal) {
  return apiFetch<Ledger>("/api/ledger", { signal });
}
export async function save(command: Command) {
  const entries = "/api/ledger/entries";
  switch (command.type) {
    case "add":
      return (
        await apiFetch<DataResponse<Entry>>(entries, {
          method: "POST",
          body: command.value,
        })
      ).data;
    case "edit": {
      const { id, ...body } = command.value;
      return (
        await apiFetch<DataResponse<Entry>>(entries + "/" + id, {
          method: "PATCH",
          body,
        })
      ).data;
    }
    case "remove":
      await apiFetch(entries + "/" + command.id, { method: "DELETE" });
      return;
    case "category":
      await apiFetch("/api/ledger/categories", {
        method: "POST",
        body: command.value,
      });
      return;
    case "budget":
      await apiFetch("/api/ledger/budget", {
        method: "POST",
        body: command.value,
      });
      return;
  }
}
