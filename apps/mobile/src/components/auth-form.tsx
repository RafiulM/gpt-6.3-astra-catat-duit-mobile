import { useState } from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react-native";
import { authClient } from "@/lib/auth-client";
import {
  Action,
  center,
  Field,
  Info,
  LinkText,
  Round,
  Row,
  Sheet,
  spread,
  Txt,
  usePalette,
} from "@/features/ledger/ui";
import { Brand } from "@/features/ledger/art";
import { Demo } from "@/features/ledger/screen";

const e2e = process.env.EXPO_PUBLIC_E2E === "1";
export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const signup = mode === "sign-up",
    p = usePalette(),
    router = useRouter();
  const [demo, setDemo] = useState(false),
    [recovery, setRecovery] = useState(false);
  const [email, setEmail] = useState(""),
    [name, setName] = useState(""),
    [password, setPassword] = useState("");
  const [show, reveal] = useState(false),
    [pending, setPending] = useState(false),
    [error, setError] = useState("");
  const incomplete =
    !email.trim() || password.length < 8 || (signup && !name.trim());
  const EyeIcon = show ? EyeOff : Eye;
  function back() {
    if (recovery) {
      setRecovery(false);
      setError("");
    } else router.replace("/sign-in");
  }
  async function submit() {
    if (incomplete || pending) return;
    setPending(true);
    setError("");
    try {
      const credentials = { email: email.trim(), password };
      const result = signup
        ? await authClient.signUp.email({ ...credentials, name: name.trim() })
        : await authClient.signIn.email(credentials);
      if (result.error)
        setError(
          signup
            ? "Belum bisa mendaftar. Periksa alamat email atau masuk jika sudah punya akun."
            : "Email atau kata sandi salah. Silakan coba lagi.",
        );
    } catch {
      setError("Server tidak terhubung. Periksa jaringan dan coba lagi.");
    } finally {
      setPending(false);
    }
  }
  if (demo) return <Demo exit={() => setDemo(false)} />;
  return (
    <Sheet key={recovery ? "recovery" : mode}>
      <Row style={spread}>
        {signup || recovery ? (
          <Round label="Kembali" onPress={back}>
            <ArrowLeft size={20} color={p.ink} />
          </Round>
        ) : (
          <View />
        )}
        <LinkText
          label="Coba demo"
          onPress={() => {
            setPassword("");
            setDemo(true);
          }}
        />
      </Row>
      <Brand recovery={recovery} />
      <Txt size={28} bold style={{ marginVertical: 8 }}>
        {recovery ? "Lupa kata sandi?" : signup ? "Buat akun" : "Masuk ke akun"}
      </Txt>
      {recovery ? (
        <Info>
          Pengiriman tautan pemulihan belum tersedia di versi lokal ini. Jika
          masih ingat kata sandi, kembali untuk masuk ke akun.
        </Info>
      ) : (
        <>
          <Txt color={p.muted} style={{ lineHeight: 21 }}>
            {signup
              ? "Simpan catatanmu agar bisa dibuka lagi saat ganti ponsel."
              : "Lanjutkan mencatat dari perangkat mana pun."}
          </Txt>
          {signup && (
            <Field
              id="name"
              label="Nama lengkap"
              autoComplete="name"
              textContentType="name"
              value={name}
              onChangeText={setName}
              placeholder="Nama kamu"
              maxLength={100}
              editable={!pending}
            />
          )}
          <Field
            id="email"
            label="Email"
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="email"
            keyboardType="email-address"
            textContentType="emailAddress"
            value={email}
            onChangeText={setEmail}
            placeholder="nama@contoh.com"
            maxLength={254}
            editable={!pending}
          />
          <Field
            id="password"
            label="Kata sandi"
            value={password}
            onChangeText={setPassword}
            autoCapitalize="none"
            autoCorrect={false}
            secureTextEntry={!show && !e2e}
            autoComplete={
              e2e ? "off" : signup ? "new-password" : "current-password"
            }
            textContentType={e2e ? "none" : signup ? "newPassword" : "password"}
            placeholder="Minimal 8 karakter"
            maxLength={128}
            editable={!pending}
            onSubmitEditing={submit}
          >
            <Pressable
              role="button"
              accessibilityLabel={
                show ? "Sembunyikan kata sandi" : "Lihat kata sandi"
              }
              onPress={() => reveal(!show)}
              style={{
                position: "absolute",
                right: 4,
                top: 0,
                width: 46,
                height: 50,
                ...center,
              }}
            >
              <EyeIcon size={19} color={p.ink} />
            </Pressable>
          </Field>
          {!signup && (
            <View style={{ alignItems: "flex-end" }}>
              <LinkText
                label="Lupa kata sandi?"
                onPress={() => setRecovery(true)}
              />
            </View>
          )}
          {!!error && (
            <Txt color={p.red} role="alert">
              {error}
            </Txt>
          )}
          <Action
            testID="auth-submit"
            label={pending ? "Tunggu sebentar…" : signup ? "Daftar" : "Masuk"}
            onPress={submit}
            disabled={pending || incomplete}
          />
        </>
      )}
      {signup || recovery ? (
        <LinkText label="Kembali ke halaman masuk" onPress={back} />
      ) : (
        <Row gap={4} style={center}>
          <Txt>Belum punya akun?</Txt>
          <LinkText label="Daftar" onPress={() => router.replace("/sign-up")} />
        </Row>
      )}
    </Sheet>
  );
}
