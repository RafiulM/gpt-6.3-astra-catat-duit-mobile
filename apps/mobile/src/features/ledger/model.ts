import type { Entry, Ledger } from "@starter/shared/types";
import { builtins, type Category } from "@starter/shared/validators/ledger";
import type { Command } from "./api";

export type Kind = Entry["kind"];
export type Filter = Kind | "all";
export const kindName = { in: "Pemasukan", out: "Pengeluaran", all: "Semua" };
export const months =
  "Januari Februari Maret April Mei Juni Juli Agustus September Oktober November Desember".split(
    " ",
  );
export const days = "Min Sen Sel Rab Kam Jum Sab".split(" ");
const pad = (n: number) => String(n).padStart(2, "0");
export function dayKey(date = new Date()) {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join("-");
}
export function asDate(date: string) {
  return new Date(date + "T12:00:00");
}
export function offset(day: string, n: number) {
  const date = asDate(day);
  date.setDate(date.getDate() + n);
  return dayKey(date);
}
export function monthLabel(month: string) {
  return months[Number(month.slice(5, 7)) - 1] + " " + month.slice(0, 4);
}
export function dateLabel(day: string) {
  return Number(day.slice(-2)) + " " + monthLabel(day);
}
export function relative(day: string, today: string) {
  return day === today
    ? "Hari ini"
    : day === offset(today, -1)
      ? "Kemarin"
      : dateLabel(day);
}
export function time(row: Entry) {
  const d = new Date(row.createdAt);
  return pad(d.getHours()) + "." + pad(d.getMinutes());
}
export const num = (n: number) =>
  String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export const money = (n: number) =>
  (n < 0 ? "−" : "") + "Rp" + num(Math.abs(n));
export const digits = (v: string) => Number(v.replace(/\D/g, "").slice(0, 12));
export function total(rows: Entry[], kind: Kind) {
  return rows.reduce((sum, r) => (r.kind === kind ? sum + r.amount : sum), 0);
}
export function categories(custom: Category[], kind: Kind) {
  return [
    ...builtins[kind],
    ...custom.filter((c) => c.kind === kind).map((c) => c.name),
  ];
}
export function applyChange(
  data: Ledger,
  command: Command,
  saved?: Entry | void,
): Ledger {
  switch (command.type) {
    case "budget":
      return { ...data, budget: command.value };
    case "category":
      return { ...data, custom: [...data.custom, command.value] };
    case "remove":
      return {
        ...data,
        records: data.records.filter((r) => r.id !== command.id),
      };
    default: {
      const previous = data.records.find((r) => r.id === command.value.id);
      const row = saved ?? {
        ...command.value,
        createdAt: previous?.createdAt ?? new Date().toISOString(),
      };
      return {
        ...data,
        records: [row, ...data.records.filter((r) => r.id !== row.id)].sort(
          (a, b) =>
            b.date.localeCompare(a.date) ||
            b.createdAt.localeCompare(a.createdAt),
        ),
      };
    }
  }
}
export function makeDemo(): Ledger {
  const today = dayKey();
  const sample: [number, string, Kind, string, number, string][] = [
    [0, "12:30", "out", "Makan", 35000, "Makan siang"],
    [0, "09:15", "out", "Transport", 18000, "Ojek ke kantor"],
    [0, "08:40", "in", "Freelance", 750000, "Proyek desain"],
    [0, "07:20", "out", "Makan", 22000, "Kopi susu"],
    [1, "17:15", "out", "Belanja", 110000, "Belanja sayur"],
    [2, "08:10", "out", "Makan", 55000, "Bubur ayam"],
    [3, "19:30", "out", "Hiburan", 158000, "Nonton film"],
    [4, "12:15", "out", "Makan", 97000, "Makan bersama"],
    [5, "19:00", "out", "Transport", 83000, "Taksi"],
    [6, "10:00", "out", "Belanja", 135000, "Belanja dapur"],
    [8, "11:10", "out", "Tagihan", 12000, "Pulsa"],
    [10, "08:00", "out", "Tagihan", 2500000, "Sewa kos"],
    [14, "07:20", "in", "Gaji", 7750000, "Gaji bulanan"],
  ];
  return {
    custom: [],
    budget: { amount: 5000000, daily: false },
    records: sample.map(([ago, hour, kind, category, amount, note], i) => {
      const date = offset(today, -Math.min(ago, Number(today.slice(-2)) - 1));
      return {
        id: "demo-" + i,
        date,
        category,
        amount,
        kind,
        note,
        createdAt: new Date(date + "T" + hour + ":00").toISOString(),
      };
    }),
  };
}
export function csv(rows: Entry[]) {
  function quote(s: string) {
    const safe = /^[\s]*[=+@\-\t\r\n]/.test(s) ? "'" + s : s;
    return '"' + safe.replace(/"/g, '""') + '"';
  }
  return (
    "\uFEFFTanggal,Jenis,Kategori,Nominal (Rp),Catatan\r\n" +
    rows
      .map((r) =>
        [
          r.date,
          kindName[r.kind],
          quote(r.category),
          r.amount,
          quote(r.note),
        ].join(","),
      )
      .join("\r\n")
  );
}
