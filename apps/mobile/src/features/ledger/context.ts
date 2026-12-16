import { createContext, useContext } from "react";
import type { Entry, Ledger } from "@starter/shared/types";
import type { Command } from "./api";
import type { Filter } from "./model";

export type Tab = "home" | "history" | "analysis" | "settings";
export type Page =
  | Tab
  | "entry"
  | "detail"
  | "edit"
  | "profile"
  | "categories"
  | "budget"
  | "export";
export interface Account {
  id: string;
  name: string;
  email: string;
  role?: string | null;
}
export type Filters = {
  kind: Filter;
  category: string;
  from: string;
  to: string;
  search: string;
};
export const emptyFilters: Filters = {
  kind: "all",
  category: "",
  from: "",
  to: "",
  search: "",
};
export interface Book {
  data: Ledger;
  user: Account;
  demo: boolean;
  today: string;
  month: string;
  setMonth: (month: string) => void;
  go: (page: Page) => void;
  back: () => void;
  open: (row: Entry) => void;
  save: (command: Command) => void;
  busy: boolean;
  hide: boolean;
  toggle: () => void;
  amount: (n: number) => string;
  filters: Filters;
  filter: (f: Filters) => void;
  history: (f?: Partial<Filters>) => void;
  logout: () => void;
  updateName: (name: string) => Promise<void>;
  status: string;
  refresh: () => void;
}
export const BookContext = createContext<Book | null>(null);
export function useBook() {
  const book = useContext(BookContext);
  if (!book) throw new Error("Missing ledger");
  return book;
}
