import "@/global.css";

import { useEffect, useState, type ReactNode } from "react";
import { PortalHost } from "@rn-primitives/portal";
import { QueryClientProvider } from "@tanstack/react-query";
import { SplashScreen, Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "nativewind";
import { roleHasPermission } from "@starter/shared/permissions";
import { authClient } from "@/lib/auth-client";
import { createQueryClient } from "@/lib/query-client";
import { NAV_THEME } from "@/lib/theme";

// Keep the splash screen up until the stored session has been read.
SplashScreen.preventAutoHideAsync();

// Mount a fresh cache per account, without cancelling the first ledger
// request of a newly signed-in user while the previous cache is cleared.
function SessionCache({ children }: { children: ReactNode }) {
  const [client] = useState(createQueryClient);
  useEffect(() => () => client.clear(), [client]);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

export default function RootLayout() {
  const { colorScheme } = useColorScheme();
  const { data: session, isPending } = authClient.useSession();
  const userId = session?.user.id;

  useEffect(() => {
    if (!isPending) SplashScreen.hide();
  }, [isPending]);

  const signedIn = Boolean(session);
  // Hiding a screen is presentation only: the admin API checks every request.
  const isAdmin = roleHasPermission(session?.user.role, {
    notes: ["read-any"],
  });

  return (
    <SessionCache key={userId}>
      <ThemeProvider
        value={NAV_THEME[colorScheme === "dark" ? "dark" : "light"]}
      >
        <StatusBar style={colorScheme === "dark" ? "light" : "dark"} />
        <Stack>
          <Stack.Protected guard={signedIn} redirectTo="/sign-in">
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="notes" options={{ title: "Notes" }} />
            <Stack.Protected guard={isAdmin} redirectTo="/">
              <Stack.Screen name="admin" options={{ title: "Admin" }} />
            </Stack.Protected>
          </Stack.Protected>
          <Stack.Protected guard={!signedIn} redirectTo="/">
            <Stack.Screen name="sign-in" options={{ headerShown: false }} />
            <Stack.Screen name="sign-up" options={{ headerShown: false }} />
          </Stack.Protected>
        </Stack>
        <PortalHost />
      </ThemeProvider>
    </SessionCache>
  );
}
