import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  JetBrainsMono_400Regular,
  JetBrainsMono_500Medium,
  JetBrainsMono_700Bold,
} from '@expo-google-fonts/jetbrains-mono';
import { ThemeProvider } from '@/theme/ThemeProvider';
import { useSession } from '@/store/session';
import { useColorScheme } from '@/store/colorScheme';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

/**
 * Root layout — providers (react-query, safe area, theme) + font loading +
 * session hydration, then the top-level Stack. Route groups handle their
 * own auth/mode redirects by reading useSession().status.
 */
export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_500Medium,
    PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold,
    PlusJakartaSans_800ExtraBold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });

  const hydrate = useSession((s) => s.hydrate);
  const hydrateScheme = useColorScheme((s) => s.hydrate);

  useEffect(() => {
    hydrate();
    hydrateScheme();
  }, [hydrate, hydrateScheme]);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <ThemeProvider>
          <RootNavigator />
        </ThemeProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

/**
 * RootNavigator — gates the three route groups behind Stack.Protected
 * guards (expo-router's declarative auth pattern, SDK 52+). status='anon'
 * can only reach (auth); status='authed' routes permanently by the signed-in
 * user's accountType, fixed at signup — no client-side switching.
 */
function RootNavigator() {
  const status = useSession((s) => s.status);
  const accountType = useSession((s) => s.user?.accountType);

  if (status === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={status === 'anon'}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'authed' && accountType === 'attendee'}>
        <Stack.Screen name="(attendee)" />
      </Stack.Protected>
      <Stack.Protected guard={status === 'authed' && accountType === 'host'}>
        <Stack.Screen name="(host)" />
      </Stack.Protected>
    </Stack>
  );
}
