import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  AppState,
  BackHandler,
  Pressable,
  View,
} from "react-native";
import * as SecureStore from "expo-secure-store";
import {
  ChartPie,
  History as HistoryIcon,
  House,
  Settings as SettingsIcon,
} from "lucide-react-native";
import type { Ledger } from "@starter/shared/types";
import { authClient, refreshSession } from "@/lib/auth-client";
import { ApiError } from "@/lib/api/client";
import { useLedger } from "./hooks";
import { type Command } from "./api";
import {
  BookContext,
  emptyFilters,
  useBook,
  type Account,
  type Book,
  type Page,
  type Tab,
} from "./context";
import { applyChange, dayKey, makeDemo, money } from "./model";
import {
  Action,
  center,
  green,
  LinkText,
  Row,
  Sheet,
  Txt,
  usePalette,
} from "./ui";
import { Dashboard, History } from "./dashboard";
import { Detail, Editor } from "./entries";
import { Budget, Categories, ExportData, Profile, Settings } from "./settings";

const tabs = [
  ["home", "Catat", House],
  ["history", "Riwayat", HistoryIcon],
  ["analysis", "Analisis", ChartPie],
  ["settings", "Pengaturan", SettingsIcon],
] as const;
function Tabs({ active, choose }: { active: Tab; choose: (tab: Tab) => void }) {
  const p = usePalette();
  return (
    <Row
      gap={0}
      style={{ borderTopWidth: 1, borderColor: p.line, paddingVertical: 9 }}
    >
      {tabs.map(([key, title, Icon]) => (
        <Pressable
          role="tab"
          accessibilityState={{ selected: key === active }}
          accessibilityLabel={title}
          onPress={() => choose(key)}
          key={key}
          style={{ ...center, gap: 4, flex: 1 }}
        >
          <View
            style={{
              ...center,
              width: 52,
              height: 32,
              borderRadius: 20,
              backgroundColor: active === key ? p.selected : "transparent",
            }}
          >
            <Icon color={key === active ? p.accent : p.muted} size={21} />
          </View>
          <Txt
            size={12}
            bold={active === key}
            color={key === active ? p.accent : p.muted}
          >
            {title}
          </Txt>
        </Pressable>
      ))}
    </Row>
  );
}
function Content({ page, id }: { page: Page; id: string }) {
  const { data, month, back } = useBook();
  const row = data.records.find((r) => r.id === id);
  switch (page) {
    case "home":
      return <Dashboard key={month} />;
    case "analysis":
      return <Dashboard key={month} analysis />;
    case "history":
      return <History />;
    case "settings":
      return <Settings />;
    case "entry":
      return <Editor />;
    case "detail":
    case "edit":
      return row ? (
        page === "edit" ? (
          <Editor row={row} />
        ) : (
          <Detail row={row} />
        )
      ) : (
        <LinkText label="Transaksi tidak ditemukan · Kembali" onPress={back} />
      );
    case "categories":
      return <Categories />;
    case "budget":
      return <Budget />;
    case "profile":
      return <Profile />;
    case "export":
      return <ExportData />;
  }
}
type Props = Pick<
  Book,
  | "data"
  | "user"
  | "demo"
  | "logout"
  | "status"
  | "refresh"
  | "busy"
  | "updateName"
> & { commit: (command: Command) => Promise<unknown> };
function LedgerScreen(props: Props) {
  const { data, commit, user, demo, busy } = props,
    p = usePalette();
  const [today, setToday] = useState(() => dayKey());
  const [month, chooseMonth] = useState(today.slice(0, 7));
  const [tab, setTab] = useState<Tab>("home"),
    [page, setPage] = useState<Page>("home");
  const [id, setId] = useState(""),
    [filters, filter] = useState(emptyFilters);
  const key = "catat.hide." + user.id;
  const [hide, setHide] = useState(
    () => !demo && SecureStore.getItem(key) === "1",
  );
  const back = () => setPage(page === "edit" ? "detail" : tab);
  function switchTab(next: Tab) {
    if (next === "history") filter(emptyFilters);
    setTab(next);
    setPage(next);
  }
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      if (page !== tab) {
        setPage(page === "edit" ? "detail" : tab);
        return true;
      }
      if (tab !== "home") {
        setTab("home");
        setPage("home");
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [page, tab]);
  useEffect(() => {
    const tick = () => setToday(dayKey());
    const sub = AppState.addEventListener("change", tick);
    const timer = setInterval(tick, 60000);
    return () => {
      sub.remove();
      clearInterval(timer);
    };
  }, []);
  async function save(command: Command) {
    if (busy) return;
    try {
      await commit(command);
      if (command.type === "add" || command.type === "edit") {
        const date = command.value.date;
        chooseMonth(date.slice(0, 7));
        if (command.type === "add" && (date !== today || tab === "history")) {
          switchTab("history");
        } else setPage(command.type === "edit" ? "detail" : tab);
      } else setPage(tab);
    } catch (e) {
      Alert.alert(
        "Perubahan belum disimpan",
        e instanceof ApiError && [404, 409, 422].includes(e.status)
          ? e.message
          : "Periksa koneksi ke server dan coba lagi.",
      );
    }
  }
  const book: Book = {
    ...props,
    data,
    today,
    month,
    setMonth: (m) => {
      chooseMonth(m);
      filter({ ...filters, from: "", to: "" });
    },
    go: setPage,
    back,
    open: (row) => {
      setId(row.id);
      setPage("detail");
    },
    save,
    hide,
    toggle: () => {
      if (!demo) SecureStore.setItem(key, hide ? "0" : "1");
      setHide(!hide);
    },
    amount: (n) => (hide ? "••••••" : money(n)),
    filters,
    filter,
    history: (f) => {
      switchTab("history");
      filter({ ...emptyFilters, ...f });
    },
  };
  return (
    <BookContext.Provider value={book}>
      <Sheet
        key={page}
        sticky={
          demo ? (
            <View style={{ backgroundColor: p.soft, paddingHorizontal: 20 }}>
              <Row style={{ justifyContent: "space-between" }}>
                <Txt size={12} color={p.muted}>
                  Demo · Data contoh
                </Txt>
                <LinkText label="Masuk / Daftar" onPress={props.logout} />
              </Row>
            </View>
          ) : null
        }
        footer={page === tab ? <Tabs active={tab} choose={switchTab} /> : null}
      >
        <Content page={page} id={id} />
      </Sheet>
    </BookContext.Provider>
  );
}
export function PersonalLedger({ user }: { user: Account }) {
  const { query, mutation } = useLedger(user.id);
  async function logout() {
    try {
      const result = await authClient.signOut();
      if (result.error) throw result.error;
    } catch {
      Alert.alert("Belum bisa keluar", "Periksa koneksi lalu coba lagi.");
    }
  }
  if (!query.data)
    return (
      <Sheet>
        <View style={{ marginTop: 100, gap: 18 }}>
          {query.isError || query.isPaused ? (
            <>
              <Txt>Catatan belum bisa dimuat. Periksa koneksi ke server.</Txt>
              <Action label="Coba lagi" onPress={() => query.refetch()} />
              <LinkText danger label="Keluar dari akun" onPress={logout} />
            </>
          ) : (
            <ActivityIndicator color={green} />
          )}
        </View>
      </Sheet>
    );
  return (
    <LedgerScreen
      demo={false}
      user={user}
      data={query.data}
      status={
        query.isError || query.isPaused
          ? "Koneksi terputus"
          : query.isFetching
            ? "Memuat…"
            : "Tersinkron"
      }
      refresh={() => query.refetch()}
      busy={mutation.isPending}
      commit={mutation.mutateAsync}
      logout={logout}
      updateName={async (name) => {
        const result = await authClient.updateUser({ name });
        if (result.error) throw result.error;
        refreshSession();
      }}
    />
  );
}
export function Demo({ exit }: { exit: () => void }) {
  const [data, setData] = useState<Ledger>(makeDemo),
    [name, setName] = useState("Nadia Putri");
  return (
    <LedgerScreen
      demo
      user={{ id: "demo", name, email: "nadia@example.com" }}
      data={data}
      logout={exit}
      busy={false}
      status="Contoh"
      refresh={() => {}}
      commit={async (command) => setData((d) => applyChange(d, command))}
      updateName={async (name) => setName(name)}
    />
  );
}
