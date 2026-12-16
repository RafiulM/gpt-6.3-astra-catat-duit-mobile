import { useState } from "react";
import { Alert, Pressable, View } from "react-native";
import { randomUUID } from "expo-crypto";
import {
  Utensils,
  Bike,
  ShoppingBag,
  ReceiptText,
  Clapperboard,
  Ellipsis,
  BriefcaseBusiness,
  Wallet,
  Gift,
  Coffee,
  Hospital,
  GraduationCap,
  PawPrint,
  Plane,
  House,
  Dumbbell,
  Gamepad2,
  Bus,
  Shirt,
  Pencil,
  type LucideIcon,
} from "lucide-react-native";
import type { Entry } from "@starter/shared/types";

import { Input } from "@/components/ui/input";
import {
  categories,
  dateLabel,
  digits,
  kindName,
  money,
  num,
  relative,
  time,
  type Kind,
} from "./model";
import { useBook } from "./context";
import {
  Action,
  Back,
  center,
  DateField,
  Field,
  ink,
  LinkText,
  Pair,
  Pill,
  Row,
  Segment,
  Txt,
  usePalette,
} from "./ui";

export const swatches = {
  mint: "#D4FBD8",
  yellow: "#FFEFCC",
  pink: "#FFDCFC",
  blue: "#B4F2F5",
  violet: "#DFDFFF",
  lime: "#DDFFA8",
};
export const symbols = {
  coffee: Coffee,
  health: Hospital,
  education: GraduationCap,
  pet: PawPrint,
  plane: Plane,
  home: House,
  fitness: Dumbbell,
  game: Gamepad2,
  bus: Bus,
  shirt: Shirt,
};
const defaults: Record<string, [LucideIcon, string]> = {
  Makan: [Utensils, swatches.yellow],
  Transport: [Bike, swatches.blue],
  Belanja: [ShoppingBag, swatches.pink],
  Tagihan: [ReceiptText, swatches.violet],
  Hiburan: [Clapperboard, swatches.pink],
  Lainnya: [Ellipsis, "#E5EAE9"],
  Gaji: [Wallet, swatches.lime],
  Freelance: [BriefcaseBusiness, swatches.mint],
  Bonus: [Gift, swatches.yellow],
};
export function Badge({
  icon: Icon,
  color,
  small = false,
}: {
  icon: LucideIcon;
  color: string;
  small?: boolean;
}) {
  const side = small ? 34 : 46;
  return (
    <View
      style={{
        ...center,
        width: side,
        height: side,
        borderRadius: side / 2,
        backgroundColor: color,
      }}
    >
      <Icon color={ink} size={small ? 17 : 21} />
    </View>
  );
}
export function CategoryIcon({
  name,
  kind,
  small,
}: {
  name: string;
  kind: Kind;
  small?: boolean;
}) {
  const { data } = useBook();
  const found = data.custom.find((c) => c.name === name && c.kind === kind);
  const [icon, color] = found
    ? [symbols[found.icon], swatches[found.color]]
    : (defaults[name] ?? defaults.Lainnya);
  return <Badge small={small} icon={icon} color={color} />;
}
export function TwoKinds({
  kind,
  select,
}: {
  kind: Kind;
  select: (k: Kind) => void;
}) {
  return (
    <Segment
      items={[
        ["out", "Pengeluaran"],
        ["in", "Pemasukan"],
      ]}
      value={kind}
      select={select}
    />
  );
}
export function ListRow({ row }: { row: Entry }) {
  const p = usePalette(),
    { amount, open } = useBook();
  return (
    <Pressable
      role="button"
      accessibilityLabel={row.note || row.category}
      onPress={() => open(row)}
    >
      <Row
        gap={12}
        style={{
          borderBottomWidth: 1,
          borderBottomColor: p.line,
          paddingVertical: 11,
        }}
      >
        <CategoryIcon name={row.category} kind={row.kind} />
        <View style={{ flex: 1, gap: 5 }}>
          <Txt bold size={16} numberOfLines={1}>
            {row.note || row.category}
          </Txt>
          <Txt color={p.muted} size={12} numberOfLines={1}>
            {row.category} · {time(row)}
          </Txt>
        </View>
        <Txt
          fit
          bold
          size={16}
          style={{ maxWidth: "47%" }}
          color={row.kind === "in" ? p.accent : p.ink}
        >
          {row.kind === "in" ? "+" : "−"}
          {amount(row.amount)}
        </Txt>
      </Row>
    </Pressable>
  );
}
export function Presets({
  values,
  value,
  select,
}: {
  values: number[];
  value: number;
  select: (n: number) => void;
}) {
  return (
    <Row gap={6}>
      {values.map((v) => (
        <Pill
          grow
          key={v}
          label={money(v)}
          selected={v === value}
          onPress={() => select(v)}
        />
      ))}
    </Row>
  );
}
export function Editor({ row }: { row?: Entry }) {
  const p = usePalette(),
    { data, save, busy, back, today } = useBook();
  const [id] = useState(() => row?.id ?? randomUUID());
  const [kind, setKind] = useState<Kind>(row?.kind ?? "out");
  const [value, setValue] = useState(row?.amount ?? 0);
  const [category, setCategory] = useState(row?.category ?? "");
  const [date, setDate] = useState(row?.date ?? today);
  const [note, setNote] = useState(row?.note ?? "");
  return (
    <>
      <Back back={back} title={row ? "Edit transaksi" : "Catat transaksi"} />
      <TwoKinds
        kind={kind}
        select={(k) => {
          if (k !== kind) {
            setKind(k);
            setCategory("");
          }
        }}
      />
      <View style={{ gap: 6 }}>
        <Txt nativeID="amount-label">Nominal</Txt>
        <Row gap={6} style={{ borderBottomWidth: 2, borderColor: p.edge }}>
          <Txt bold size={28}>
            Rp
          </Txt>
          <Input
            accessibilityLabel="Nominal"
            aria-labelledby="amount-label"
            testID="amount"
            value={value ? num(value) : ""}
            keyboardType="number-pad"
            placeholder="0"
            placeholderTextColor={p.muted}
            onChangeText={(s) => setValue(digits(s))}
            className="flex-1 border-0 p-0 shadow-none"
            style={{
              height: 52,
              lineHeight: 30,
              fontWeight: "700",
              fontSize: 28,
              backgroundColor: p.bg,
              color: p.ink,
            }}
          />
        </Row>
      </View>
      <Presets
        values={[10000, 25000, 50000, 100000]}
        value={value}
        select={setValue}
      />
      <View style={{ gap: 10 }}>
        <Txt>Kategori</Txt>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {categories(data.custom, kind).map((name) => (
            <Pressable
              key={name}
              accessibilityLabel={name}
              accessibilityState={{ selected: category === name }}
              role="button"
              onPress={() => setCategory(name)}
              style={{
                ...center,
                gap: 5,
                width: "31.5%",
                minHeight: 74,
                padding: 5,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: category === name ? p.accent : p.line,
                backgroundColor: category === name ? p.selected : p.bg,
              }}
            >
              <CategoryIcon name={name} kind={kind} small />
              <Txt numberOfLines={2} size={12}>
                {name}
              </Txt>
            </Pressable>
          ))}
        </View>
      </View>
      <Field
        label="Catatan (opsional)"
        id="note"
        value={note}
        onChangeText={setNote}
        placeholder="Misalnya, makan siang"
        maxLength={100}
      />
      <View>
        <DateField label="Tanggal" value={date} change={setDate} />
      </View>
      <Action
        label={busy ? "Menyimpan…" : row ? "Simpan perubahan" : "Simpan"}
        disabled={busy || !value || !category}
        onPress={() =>
          save({
            type: row ? "edit" : "add",
            value: {
              id,
              kind,
              category,
              date,
              note: note.trim(),
              amount: value,
            },
          })
        }
      />
    </>
  );
}
export function Detail({ row }: { row: Entry }) {
  const { go, back, amount, today, save, busy, demo, status } = useBook(),
    p = usePalette();
  const remove = () =>
    Alert.alert(
      "Hapus transaksi?",
      "Catatan ini akan dihapus secara permanen.",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Hapus",
          style: "destructive",
          onPress: () => save({ type: "remove", id: row.id }),
        },
      ],
    );
  return (
    <>
      <Back back={back} title="Detail transaksi" />
      <View
        style={{
          gap: 20,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: p.line,
          backgroundColor: p.soft,
          padding: 24,
          paddingVertical: 32,
          marginVertical: 12,
        }}
      >
        <View style={{ ...center, gap: 11 }}>
          <CategoryIcon name={row.category} kind={row.kind} />
          <Txt color={p.muted}>{kindName[row.kind]}</Txt>
          <Txt size={28} fit bold>
            {row.kind === "out" ? "−" : "+"}
            {amount(row.amount)}
          </Txt>
          <Txt color={p.muted}>
            {relative(row.date, today)} · {time(row)}
          </Txt>
        </View>
        <View
          style={{
            marginVertical: 6,
            borderBottomWidth: 1,
            borderStyle: "dashed",
            borderColor: p.edge,
          }}
        />
        <Pair label="Kategori" value={row.category} />
        <Pair label="Tanggal" value={dateLabel(row.date)} />
        <Pair label="Catatan" value={row.note || "—"} />
        <Pair label="Status" value={demo ? "Contoh" : status} />
      </View>
      <Action
        label="Edit transaksi"
        onPress={() => go("edit")}
        icon={Pencil}
        disabled={busy}
      />
      <LinkText
        label="Hapus transaksi"
        onPress={() => {
          if (!busy) remove();
        }}
        danger
      />
    </>
  );
}
