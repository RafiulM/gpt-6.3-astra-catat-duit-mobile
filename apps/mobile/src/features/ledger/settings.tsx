import { useState } from "react";
import { Alert, Pressable, Switch, View } from "react-native";
import { useRouter } from "expo-router";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import {
  ChevronRight,
  CloudCheck,
  Download,
  EyeOff,
  FileSpreadsheet,
  Gauge,
  LogOut,
  Plus,
  Shapes,
  Check,
} from "lucide-react-native";
import { roleHasPermission } from "@starter/shared/permissions";
import {
  icons,
  colors,
  type Category,
} from "@starter/shared/validators/ledger";
import { useBook } from "./context";
import {
  categories,
  csv,
  digits,
  money,
  num,
  total,
  type Filter,
  type Kind,
} from "./model";
import {
  Badge,
  CategoryIcon,
  Presets,
  swatches,
  symbols,
  TwoKinds,
} from "./entries";
import {
  Action,
  Back,
  center,
  DateField,
  Field,
  green,
  Info,
  ink,
  Kinds,
  lime,
  LinkText,
  Menu,
  Pair,
  Row,
  Segment,
  spread,
  Txt,
  usePalette,
  white,
} from "./ui";
import { Progress } from "./dashboard";

function Identity({ vertical = false }: { vertical?: boolean }) {
  const { user } = useBook();
  const initials = user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();
  return (
    <Row
      gap={12}
      style={{
        backgroundColor: green,
        borderRadius: 20,
        paddingHorizontal: 20,
        paddingVertical: vertical ? 20 : 28,
        flexDirection: vertical ? "column" : "row",
      }}
    >
      <View
        style={{
          ...center,
          width: 60,
          height: 60,
          borderRadius: 30,
          backgroundColor: lime,
        }}
      >
        <Txt size={20} bold color={ink}>
          {initials}
        </Txt>
      </View>
      <View
        style={{
          flex: vertical ? undefined : 1,
          alignItems: vertical ? "center" : "flex-start",
          gap: 5,
        }}
      >
        <Txt fit size={20} bold color={white}>
          {user.name}
        </Txt>
        <Txt fit color={white}>
          {user.email}
        </Txt>
      </View>
      {!vertical && <ChevronRight color={white} size={19} />}
    </Row>
  );
}
export function Settings() {
  const {
      user,
      go,
      data,
      hide,
      amount,
      toggle,
      logout,
      status,
      demo,
      refresh,
    } = useBook(),
    p = usePalette(),
    router = useRouter();
  const { budget } = data;
  return (
    <>
      <View style={{ height: 44, justifyContent: "center" }}>
        <Txt size={28} bold>
          Pengaturan
        </Txt>
      </View>
      <Pressable
        role="button"
        accessibilityLabel="Profil saya"
        onPress={() => go("profile")}
      >
        <Identity />
      </Pressable>
      <View>
        <Txt size={20} bold>
          Keuangan
        </Txt>
        <Menu
          title="Kategori transaksi"
          icon={<Badge small icon={Shapes} color={swatches.yellow} />}
          onPress={() => go("categories")}
        />
        <Menu
          title="Batas pengeluaran"
          sub={
            budget.amount
              ? amount(budget.amount) +
                " per " +
                (budget.daily ? "hari" : "bulan")
              : "Belum ditetapkan"
          }
          icon={<Badge small icon={Gauge} color={swatches.blue} />}
          onPress={() => go("budget")}
        />
        <Menu
          title="Ekspor data"
          sub="Unduh transaksi dalam format CSV"
          icon={<Badge small icon={Download} color={swatches.mint} />}
          onPress={() => go("export")}
        />
      </View>
      <View>
        <Txt size={20} bold>
          Privasi dan data
        </Txt>
        <Menu
          title="Sembunyikan nominal"
          icon={<Badge small icon={EyeOff} color={swatches.pink} />}
          onPress={toggle}
          right={
            <Switch
              pointerEvents="none"
              trackColor={{ true: green }}
              value={hide}
            />
          }
        />
        {demo ? (
          <Info>
            Mode demo memakai data contoh. Perubahan hilang saat keluar dari
            demo.
          </Info>
        ) : (
          <Menu
            title="Sinkronisasi"
            sub={status + " · Ketuk untuk memuat ulang"}
            onPress={refresh}
            icon={<Badge small icon={CloudCheck} color={swatches.violet} />}
          />
        )}
      </View>
      <LinkText
        danger
        label={demo ? "Keluar dari demo" : "Keluar dari akun"}
        icon={LogOut}
        onPress={logout}
      />
      {!demo && (
        <View
          style={{
            marginTop: 24,
            borderTopWidth: 1,
            borderColor: p.line,
            paddingTop: 12,
          }}
        >
          <Txt size={12} color={p.muted}>
            Starter Mobile
          </Txt>
          <Row gap={26}>
            <LinkText
              label="Contoh catatan"
              onPress={() => router.push("/notes")}
            />
            {roleHasPermission(user.role, { notes: ["read-any"] }) && (
              <LinkText label="Admin" onPress={() => router.push("/admin")} />
            )}
          </Row>
        </View>
      )}
    </>
  );
}
export function Profile() {
  const { user, back, updateName } = useBook();
  const [name, setName] = useState(user.name),
    [busy, setBusy] = useState(false);
  async function submit() {
    setBusy(true);
    try {
      await updateName(name.trim());
      back();
    } catch {
      Alert.alert("Nama belum tersimpan", "Periksa koneksi dan coba lagi.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Back back={back} title="Profil saya" />
      <Identity vertical />
      <Field
        label="Nama lengkap"
        id="profile-name"
        value={name}
        onChangeText={setName}
        maxLength={100}
      />
      <Field
        label="Email"
        id="profile-email"
        value={user.email}
        editable={false}
      />
      <Action
        disabled={!name.trim() || busy}
        label="Simpan perubahan"
        onPress={submit}
      />
    </>
  );
}
export function Categories() {
  const { data, back, save, busy, history } = useBook(),
    p = usePalette();
  const [kind, setKind] = useState<Kind>("out");
  const [adding, add] = useState(false),
    [name, setName] = useState("");
  const [icon, setIcon] = useState<Category["icon"]>("coffee");
  const [color, setColor] = useState<Category["color"]>("mint");
  const names = categories(data.custom, kind);
  const duplicate = [
    ...categories(data.custom, "out"),
    ...categories(data.custom, "in"),
  ].some((n) => n.toLowerCase() === name.trim().toLowerCase());
  return (
    <>
      <Back
        back={adding ? () => add(false) : back}
        title={adding ? "Tambah kategori" : "Kategori transaksi"}
      />
      <TwoKinds kind={kind} select={setKind} />
      {!adding ? (
        <>
          <View>
            {names.map((label) => {
              const count = data.records.filter(
                (r) => r.kind === kind && r.category === label,
              ).length;
              return (
                <Menu
                  key={label}
                  title={label}
                  icon={<CategoryIcon name={label} kind={kind} />}
                  onPress={() =>
                    history({
                      kind,
                      category: label,
                      from: data.records.at(-1)?.date ?? "",
                      to: data.records[0]?.date ?? "",
                    })
                  }
                  right={
                    <Row>
                      <Txt color={p.muted}>{count} transaksi</Txt>
                      <ChevronRight size={18} color={p.ink} />
                    </Row>
                  }
                />
              );
            })}
          </View>
          <Action
            label="Tambah kategori"
            icon={Plus}
            onPress={() => add(true)}
          />
        </>
      ) : (
        <>
          <Field
            id="category-name"
            label="Nama kategori"
            value={name}
            onChangeText={setName}
            placeholder="Misalnya, Kesehatan"
            maxLength={24}
          />
          {duplicate && <Txt color={p.red}>Nama kategori sudah dipakai.</Txt>}
          <Txt>Ikon</Txt>
          <Row style={{ flexWrap: "wrap" }}>
            {icons.map((i) => (
              <Pressable
                key={i}
                role="button"
                accessibilityLabel={i}
                onPress={() => setIcon(i)}
                style={{
                  borderRadius: 28,
                  padding: 2,
                  borderWidth: 2,
                  borderColor: i === icon ? p.accent : "transparent",
                }}
              >
                <Badge icon={symbols[i]} color={swatches[color]} />
              </Pressable>
            ))}
          </Row>
          <Txt>Warna</Txt>
          <Row style={{ flexWrap: "wrap" }}>
            {colors.map((c) => (
              <Pressable
                key={c}
                accessibilityLabel={c}
                role="button"
                onPress={() => setColor(c)}
                style={{
                  ...center,
                  width: 42,
                  height: 42,
                  borderRadius: 21,
                  backgroundColor: swatches[c],
                }}
              >
                {color === c && <Check color={ink} />}
              </Pressable>
            ))}
          </Row>
          <Action
            label="Simpan kategori"
            disabled={!name.trim() || duplicate || busy}
            onPress={() =>
              save({
                type: "category",
                value: { name: name.trim(), kind, icon, color },
              })
            }
          />
        </>
      )}
    </>
  );
}
export function Budget() {
  const { data, today, back, amount, save, busy, hide } = useBook();
  const [value, setValue] = useState(data.budget.amount),
    [daily, setDaily] = useState(data.budget.daily);
  const spent = total(
    data.records.filter((r) =>
      daily ? r.date === today : r.date.startsWith(today.slice(0, 7)),
    ),
    "out",
  );
  const percent = value ? Math.floor((spent * 100) / value) : 0;
  const submit = (n: number) =>
    save({ type: "budget", value: { daily, amount: n } });
  return (
    <>
      <Back back={back} title="Batas pengeluaran" />
      <Segment
        items={[
          ["day", "Harian"],
          ["month", "Bulanan"],
        ]}
        value={daily ? "day" : "month"}
        select={(v) => setDaily(v === "day")}
      />
      <View
        style={{
          padding: 20,
          gap: 19,
          borderRadius: 20,
          backgroundColor: green,
        }}
      >
        <Txt color={white}>Pengeluaran {daily ? "hari" : "bulan"} ini</Txt>
        <Txt bold size={28} color={white}>
          {amount(spent)}
        </Txt>
        <Progress percent={percent} />
        {!!value && (
          <Row style={spread}>
            <Txt color={white}>{hide ? "•••" : percent + "%"} terpakai</Txt>
            <Txt fit bold color={white} style={{ flexShrink: 1 }}>
              {spent > value ? "Lebih " : "Sisa "}
              {amount(Math.abs(value - spent))}
            </Txt>
          </Row>
        )}
      </View>
      <Field
        id="budget"
        label={"Batas per " + (daily ? "hari" : "bulan") + " (Rp)"}
        value={value ? num(value) : ""}
        keyboardType="number-pad"
        onChangeText={(v) => setValue(digits(v))}
        placeholder="0"
      />
      <Presets
        value={value}
        select={setValue}
        values={daily ? [50000, 100000, 200000] : [3000000, 5000000, 7500000]}
      />
      <Info>
        Pengingat muncul di halaman utama saat pengeluaran mencapai 80% dari
        batas{value && !hide ? ", yaitu " + money(Math.ceil(value * 0.8)) : ""}.
      </Info>
      <Action
        label="Simpan batas"
        disabled={!value || busy}
        onPress={() => submit(value)}
      />
      {data.budget.amount > 0 && (
        <LinkText
          label="Hapus batas"
          danger
          onPress={() =>
            Alert.alert(
              "Hapus batas?",
              "Pengingat pengeluaran akan dimatikan.",
              [
                { text: "Batal" },
                {
                  text: "Hapus",
                  style: "destructive",
                  onPress: () => submit(0),
                },
              ],
            )
          }
        />
      )}
    </>
  );
}
export function ExportData() {
  const { data, today, back, amount, hide } = useBook(),
    p = usePalette();
  const [from, setFrom] = useState(today.slice(0, 8) + "01"),
    [to, setTo] = useState(today),
    [kind, setKind] = useState<Filter>("all"),
    [busy, setBusy] = useState(false);
  const rows = data.records.filter(
    (r) =>
      r.date >= from && r.date <= to && (kind === "all" || r.kind === kind),
  );
  async function share() {
    setBusy(true);
    try {
      if (!(await Sharing.isAvailableAsync()))
        return Alert.alert("Perangkat ini tidak mendukung berbagi file.");
      const file = new File(
        Paths.cache,
        "Catat-Duit-" + from + "-" + to + ".csv",
      );
      file.create({ overwrite: true });
      file.write(csv(rows));
      await Sharing.shareAsync(file.uri, {
        mimeType: "text/csv",
        UTI: "public.comma-separated-values-text",
        dialogTitle: "Bagikan catatan",
      });
    } catch {
      Alert.alert(
        "File belum bisa dibagikan",
        "Coba lagi atau periksa ruang penyimpanan.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Back back={back} title="Ekspor data" />
      <Row style={{ backgroundColor: p.soft, borderRadius: 12, padding: 16 }}>
        <Badge icon={FileSpreadsheet} color={swatches.mint} />
        <View style={{ gap: 5, flex: 1 }}>
          <Txt size={16} bold>
            File CSV
          </Txt>
          <Txt color={p.muted}>Bisa dibuka di Excel dan Google Sheets.</Txt>
        </View>
      </Row>
      <Row>
        <DateField label="Dari tanggal" value={from} change={setFrom} />
        <DateField label="Sampai tanggal" value={to} change={setTo} />
      </Row>
      <Kinds value={kind} select={setKind} />
      {from > to && (
        <Txt color={p.red}>Tanggal akhir mendahului tanggal awal.</Txt>
      )}
      <View
        style={{
          backgroundColor: p.soft,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: p.line,
          padding: 24,
          gap: 18,
          marginVertical: 12,
        }}
      >
        <View
          style={{
            ...center,
            gap: 14,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderStyle: "dashed",
            borderColor: p.edge,
          }}
        >
          <Txt color={p.muted}>Ringkasan ekspor</Txt>
          <Txt bold size={28}>
            {rows.length} transaksi
          </Txt>
        </View>
        <Pair label="Pemasukan" value={amount(total(rows, "in"))} />
        <Pair label="Pengeluaran" value={amount(total(rows, "out"))} />
      </View>
      {hide && <Info>Nominal tetap ditampilkan dalam file CSV.</Info>}
      <Action
        label="Unduh CSV"
        disabled={!rows.length || busy}
        onPress={share}
        icon={Download}
      />
    </>
  );
}
