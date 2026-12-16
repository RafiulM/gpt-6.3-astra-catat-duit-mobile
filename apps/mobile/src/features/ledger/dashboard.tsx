import { useState } from "react";
import { Modal, Pressable, View } from "react-native";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react-native";
import Svg, { Circle } from "react-native-svg";
import type { Entry } from "@starter/shared/types";
import { Input } from "@/components/ui/input";
import { Logo, MoneyArt } from "./art";
import { emptyFilters, useBook } from "./context";
import { ListRow, TwoKinds } from "./entries";
import {
  asDate,
  categories,
  dayKey,
  days,
  monthLabel,
  months,
  offset,
  relative,
  total,
  type Kind,
} from "./model";
import {
  Action,
  center,
  DateField,
  green,
  Info,
  Kinds,
  lime,
  LinkText,
  mint,
  Pill,
  Round,
  Row,
  spread,
  Txt,
  usePalette,
  white,
} from "./ui";

function MonthButton() {
  const { month, setMonth, today } = useBook(),
    p = usePalette();
  const [open, setOpen] = useState(false),
    [year, setYear] = useState(Number(month.slice(0, 4)));
  return (
    <>
      <Pressable
        role="button"
        accessibilityLabel="Pilih bulan"
        onPress={() => {
          setYear(Number(month.slice(0, 4)));
          setOpen(true);
        }}
      >
        <Row
          gap={8}
          style={{
            paddingHorizontal: 13,
            height: 44,
            borderRadius: 26,
            backgroundColor: p.soft,
          }}
        >
          <CalendarDays color={p.ink} size={15} />
          <Txt>{monthLabel(month)}</Txt>
          <ChevronDown color={p.ink} size={15} />
        </Row>
      </Pressable>
      <Modal
        animationType="fade"
        transparent
        visible={open}
        onRequestClose={() => setOpen(false)}
      >
        <Pressable
          style={{
            flex: 1,
            backgroundColor: "#001B2070",
            ...center,
            paddingHorizontal: 20,
          }}
          onPress={() => setOpen(false)}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 400,
              gap: 15,
              borderRadius: 20,
              padding: 20,
              backgroundColor: p.bg,
            }}
          >
            <Row style={spread}>
              <Round
                label="Tahun sebelumnya"
                onPress={() => setYear(Math.max(1000, year - 1))}
              >
                <ChevronLeft color={p.ink} />
              </Round>
              <Txt size={20} bold>
                {year}
              </Txt>
              <Round
                label="Tahun berikutnya"
                onPress={() => setYear(Math.min(9999, year + 1))}
              >
                <ChevronRight color={p.ink} />
              </Round>
            </Row>
            {[0, 3, 6, 9].map((start) => (
              <Row key={start}>
                {months.slice(start, start + 3).map((label, i) => {
                  const key =
                    year + "-" + String(start + i + 1).padStart(2, "0");
                  return (
                    <Pill
                      grow
                      key={label}
                      selected={month === key}
                      label={label}
                      onPress={() => {
                        setMonth(key);
                        setOpen(false);
                      }}
                    />
                  );
                })}
              </Row>
            ))}
            <LinkText
              label="Bulan ini"
              onPress={() => {
                setMonth(today.slice(0, 7));
                setOpen(false);
              }}
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
export function Heading({ title }: { title?: string }) {
  return (
    <Row style={spread}>
      {title ? (
        <Txt fit size={28} bold style={{ flexShrink: 1 }}>
          {title}
        </Txt>
      ) : (
        <Row gap={7} style={{ flexShrink: 1 }}>
          <Logo />
          <Txt bold size={22} fit style={{ flexShrink: 1 }}>
            Catat Duit
          </Txt>
        </Row>
      )}
      <MonthButton />
    </Row>
  );
}
export function Progress({ percent }: { percent: number }) {
  return (
    <View
      style={{
        height: 9,
        borderRadius: 8,
        backgroundColor: "#39896A",
        flexGrow: 1,
      }}
    >
      <View
        style={{
          height: 9,
          borderRadius: 8,
          backgroundColor: lime,
          width: (Math.min(percent, 100) + "%") as `${number}%`,
        }}
      />
    </View>
  );
}
function Summary({
  rows,
  compact = false,
}: {
  rows: Entry[];
  compact?: boolean;
}) {
  const { amount, hide, toggle, go } = useBook();
  const income = total(rows, "in"),
    out = total(rows, "out"),
    percent = income ? Math.round((100 * out) / income) : 0,
    EyeIcon = hide ? EyeOff : Eye;
  return (
    <View
      style={{
        gap: 18,
        backgroundColor: green,
        padding: 20,
        borderRadius: compact ? 20 : 24,
        overflow: "hidden",
      }}
    >
      {!compact && <MoneyArt />}
      <View
        style={{
          flexDirection: compact ? "row" : "column",
          gap: 9,
          ...spread,
          alignItems: compact ? "center" : "flex-start",
          paddingRight: compact ? 0 : 86,
        }}
      >
        <Pressable
          accessibilityLabel={
            hide ? "Tampilkan nominal" : "Sembunyikan nominal"
          }
          onPress={toggle}
          hitSlop={10}
        >
          <Row gap={8}>
            <Txt color={mint}>Sisa uang</Txt>
            {!compact && <EyeIcon color={mint} size={16} />}
          </Row>
        </Pressable>
        <Txt
          fit
          bold
          size={compact ? 21 : 35}
          style={{ flexShrink: 1 }}
          color={white}
        >
          {amount(income - out)}
        </Txt>
      </View>
      <Row
        gap={14}
        style={{ borderTopWidth: 1, borderColor: "#448C71", paddingTop: 16 }}
      >
        {(
          [
            ["Pemasukan", ArrowDownLeft, income],
            ["Pengeluaran", ArrowUpRight, out],
          ] as const
        ).map(([title, Icon, n]) => (
          <Row key={title} gap={8} style={{ flex: 1 }}>
            <View
              style={{
                ...center,
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: "#287C60",
              }}
            >
              <Icon size={18} color={lime} />
            </View>
            <View style={{ gap: 4, flex: 1 }}>
              <Txt color={mint} size={12}>
                {title}
              </Txt>
              <Txt fit color={white} bold size={16}>
                {amount(n)}
              </Txt>
            </View>
          </Row>
        ))}
      </Row>
      {compact ? (
        income > 0 ? (
          <Row>
            <Progress percent={percent} />
            <Txt color={white} bold size={12}>
              {hide ? "•••" : percent + "% terpakai"}
            </Txt>
          </Row>
        ) : (
          <Txt color={mint}>Belum ada pemasukan bulan ini.</Txt>
        )
      ) : (
        <Action
          bright
          icon={Plus}
          onPress={() => go("entry")}
          label="Catat Pengeluaran"
        />
      )}
    </View>
  );
}
function Week({
  end,
  selected,
  select,
}: {
  end: string;
  selected: string;
  select: (day: string) => void;
}) {
  const { data, amount, today } = useBook(),
    p = usePalette();
  const dates = Array.from({ length: 7 }, (_, i) => offset(end, i - 6));
  const sums = dates.map((d) =>
    total(
      data.records.filter((r) => r.date === d),
      "out",
    ),
  );
  const max = Math.max(1, ...sums);
  return (
    <Row
      style={{
        ...spread,
        paddingTop: 4,
        paddingBottom: 20,
        borderBottomWidth: 1,
        borderColor: p.line,
      }}
    >
      <View style={{ gap: 8, flex: 1 }}>
        <Txt color={p.muted}>
          {selected === today
            ? "Pengeluaran hari ini"
            : "Pengeluaran · " + relative(selected, today)}
        </Txt>
        <Txt fit size={27} bold>
          {amount(sums[dates.indexOf(selected)] ?? 0)}
        </Txt>
      </View>
      <Row gap={2} style={{ width: "54%", alignItems: "flex-end" }}>
        {dates.map((d, i) => (
          <Pressable
            key={d}
            accessibilityLabel={relative(d, today) + " " + amount(sums[i])}
            role="button"
            onPress={() => select(d)}
            style={{
              ...center,
              flex: 1,
              gap: 7,
              height: 76,
              justifyContent: "flex-end",
            }}
          >
            <View
              style={{
                width: "70%",
                maxWidth: 18,
                height: Math.max(4, Math.round((52 * sums[i]) / max)),
                backgroundColor: d === selected ? p.accent : p.selected,
                borderRadius: 6,
              }}
            />
            <Txt
              size={12}
              bold={selected === d}
              color={selected === d ? p.accent : p.muted}
            >
              {days[asDate(d).getDay()]}
            </Txt>
          </Pressable>
        ))}
      </Row>
    </Row>
  );
}
function Breakdown({ rows }: { rows: Entry[] }) {
  const { history, amount, hide } = useBook(),
    p = usePalette();
  const [kind, select] = useState<Kind>("out");
  const sum = total(rows, kind);
  const groups = new Map<string, number>();
  for (const r of rows)
    if (r.kind === kind)
      groups.set(r.category, (groups.get(r.category) ?? 0) + r.amount);
  const items = [...groups].sort((a, b) => b[1] - a[1]);
  const palette = [
    p.accent,
    "#36B68F",
    "#65DFE4",
    "#7370FF",
    "#FFDA93",
    "#FC8B96",
    "#AEA3E9",
  ];
  const length = 2 * Math.PI * 55;
  return (
    <>
      <Txt bold size={20}>
        Rincian per kategori
      </Txt>
      <TwoKinds kind={kind} select={select} />
      {!sum ? (
        <Info>
          Belum ada {kind === "out" ? "pengeluaran" : "pemasukan"} pada bulan
          ini.
        </Info>
      ) : (
        <Row
          gap={18}
          style={{
            borderBottomWidth: 1,
            borderColor: p.line,
            paddingBottom: 18,
          }}
        >
          <View style={{ width: "42%", aspectRatio: 1, ...center }}>
            <Svg width="100%" height="100%" viewBox="0 0 132 132">
              {items.map(([name, n], i) => (
                <Circle
                  key={name}
                  cx={66}
                  cy={66}
                  r={55}
                  fill="none"
                  stroke={palette[i % palette.length]}
                  strokeWidth={21}
                  strokeDasharray={[(length * n) / sum, length]}
                  strokeDashoffset={
                    (-length *
                      items.slice(0, i).reduce((s, item) => s + item[1], 0)) /
                    sum
                  }
                  transform="rotate(-90 66 66)"
                />
              ))}
            </Svg>
            <View style={{ position: "absolute", ...center }}>
              <Txt size={28} bold>
                {items.length}
              </Txt>
              <Txt color={p.muted}>kategori</Txt>
            </View>
          </View>
          <View style={{ flex: 1, gap: 5 }}>
            {items.map(([name, n], i) => (
              <Pressable
                key={name}
                onPress={() => history({ category: name, kind })}
                role="button"
              >
                <Row gap={7} style={{ minHeight: 45 }}>
                  <View
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: palette[i % palette.length],
                    }}
                  />
                  <View style={{ flex: 1, gap: 3 }}>
                    <Txt bold numberOfLines={1}>
                      {name}
                    </Txt>
                    <Txt size={12} color={p.muted} fit>
                      {amount(n)}
                    </Txt>
                  </View>
                  <Txt bold>
                    {hide ? "••" : Math.round((n * 100) / sum) + "%"}
                  </Txt>
                </Row>
              </Pressable>
            ))}
          </View>
        </Row>
      )}
    </>
  );
}
export function Dashboard({ analysis = false }: { analysis?: boolean }) {
  const { month, today, data, history, go, amount, hide } = useBook(),
    p = usePalette();
  const rows = data.records.filter((r) => r.date.startsWith(month));
  const current = month === today.slice(0, 7);
  const end = current
    ? today
    : dayKey(new Date(Number(month.slice(0, 4)), Number(month.slice(-2)), 0));
  const [day, select] = useState(end);
  const selected = day.startsWith(month) && day <= end ? day : end;
  const list = data.records.filter((r) => r.date === selected);
  const { daily, amount: limit } = data.budget;
  const spent = total(daily ? list : rows, "out");
  const warn = limit > 0 && spent >= limit * 0.8;
  return (
    <>
      <Heading title={analysis ? "Analisis" : undefined} />
      <Summary rows={rows} compact={analysis} />
      {warn && (
        <Pressable onPress={() => go("budget")}>
          <Info>
            {spent >= limit ? "Batas tercapai" : "Mendekati batas"} ·{" "}
            {hide ? "•••" : Math.floor((spent * 100) / limit) + "%"} dari{" "}
            {amount(limit)} per {daily ? "hari" : "bulan"}
          </Info>
        </Pressable>
      )}
      {analysis && <Breakdown rows={rows} />}
      <Week
        end={end}
        selected={selected}
        select={(d) => {
          if (d.startsWith(month)) select(d);
          else history({ from: d, to: d });
        }}
      />
      {!analysis && (
        <View>
          <Row style={spread}>
            <Txt bold size={20} fit style={{ flexShrink: 1 }}>
              {selected === today
                ? "Transaksi hari ini"
                : relative(selected, today)}
            </Txt>
            <Pressable
              accessibilityLabel="Lihat semua"
              onPress={() => history()}
              hitSlop={8}
            >
              <Row gap={3}>
                <Txt bold color={p.accent}>
                  Lihat semua
                </Txt>
                <ChevronRight size={15} color={p.accent} />
              </Row>
            </Pressable>
          </Row>
          {list.length ? (
            list.map((row) => <ListRow key={row.id} row={row} />)
          ) : (
            <View style={{ paddingVertical: 24, gap: 9, ...center }}>
              <Txt bold size={16}>
                Belum ada transaksi
              </Txt>
              <Txt color={p.muted}>
                Catat pemasukan atau pengeluaran pertama.
              </Txt>
            </View>
          )}
        </View>
      )}
    </>
  );
}
export function History() {
  const { filters: f, filter, data, go, amount, month, today } = useBook(),
    p = usePalette();
  const [expanded, setExpanded] = useState(false);
  const filtered = Boolean(f.from || f.to || f.category);
  const list = data.records.filter(
    (r) =>
      (f.from || f.to
        ? (!f.from || r.date >= f.from) && (!f.to || r.date <= f.to)
        : r.date.startsWith(month)) &&
      (f.kind === "all" || f.kind === r.kind) &&
      (!f.category || r.category === f.category) &&
      (r.category + " " + r.note + " " + r.amount)
        .toLowerCase()
        .includes(f.search.trim().toLowerCase()),
  );
  const groups = new Map<string, Entry[]>();
  for (const r of list) {
    if (!groups.has(r.date)) groups.set(r.date, []);
    groups.get(r.date)?.push(r);
  }
  const names = [
    ...new Set(
      (["out", "in"] as const)
        .filter((k) => f.kind === "all" || k === f.kind)
        .flatMap((k) => categories(data.custom, k)),
    ),
  ];
  return (
    <>
      <Heading title="Riwayat" />
      <Row>
        <Row
          gap={4}
          style={{
            backgroundColor: p.soft,
            borderRadius: 12,
            paddingHorizontal: 12,
            flex: 1,
          }}
        >
          <Search color={p.ink} size={19} />
          <Input
            testID="search"
            accessibilityLabel="Cari transaksi"
            className="flex-1 border-0 px-2 shadow-none"
            style={{ backgroundColor: p.soft, color: p.ink, height: 50 }}
            placeholder="Cari transaksi"
            placeholderTextColor={p.muted}
            value={f.search}
            onChangeText={(search) => filter({ ...f, search })}
          />
        </Row>
        <Round
          label="Filter"
          onPress={() => setExpanded(!expanded)}
          style={{
            backgroundColor: filtered ? p.selected : p.soft,
            borderRadius: 12,
            width: 50,
            height: 50,
          }}
        >
          <SlidersHorizontal size={20} color={p.ink} />
        </Round>
        <Round
          label="Tambah transaksi"
          onPress={() => go("entry")}
          style={{
            backgroundColor: green,
            borderRadius: 12,
            width: 50,
            height: 50,
          }}
        >
          <Plus color={lime} />
        </Round>
      </Row>
      <Kinds
        value={f.kind}
        select={(kind) => filter({ ...f, kind, category: "" })}
      />
      {expanded && (
        <>
          <Row>
            <DateField
              label="Dari tanggal"
              value={f.from || month + "-01"}
              change={(from) => filter({ ...f, from, to: f.to || today })}
            />
            <DateField
              label="Sampai tanggal"
              value={f.to || today}
              change={(to) =>
                filter({ ...f, to, from: f.from || month + "-01" })
              }
            />
          </Row>
          {f.from > f.to && (
            <Txt color={p.red}>Tanggal akhir mendahului tanggal awal.</Txt>
          )}
          <Row gap={6} style={{ flexWrap: "wrap" }}>
            {names.map((name) => (
              <Pill
                key={name}
                selected={f.category === name}
                label={name}
                onPress={() =>
                  filter({ ...f, category: name === f.category ? "" : name })
                }
              />
            ))}
          </Row>
        </>
      )}
      {filtered && (
        <Row style={spread}>
          <Txt fit style={{ flex: 1 }}>
            {[f.category, f.from, f.to].filter(Boolean).join(" · ")}
          </Txt>
          <LinkText label="Hapus filter" onPress={() => filter(emptyFilters)} />
        </Row>
      )}
      {!list.length ? (
        <Info>Transaksi tidak ditemukan. Coba bulan atau filter lain.</Info>
      ) : (
        [...groups].map(([date, rows]) => {
          const balance = total(rows, "in") - total(rows, "out");
          return (
            <View key={date}>
              <Row style={{ ...spread, marginVertical: 8 }}>
                <Txt bold size={16}>
                  {relative(date, today)}
                </Txt>
                <Txt color={p.muted}>
                  {balance > 0 ? "+" : ""}
                  {amount(balance)}
                </Txt>
              </Row>
              {rows.map((row) => (
                <ListRow row={row} key={row.id} />
              ))}
            </View>
          );
        })
      )}
    </>
  );
}
