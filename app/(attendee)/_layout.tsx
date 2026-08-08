import { Tabs } from 'expo-router';
import { useSkin } from '@/theme/ThemeProvider';
import { Icon } from '@/components/ui/Icon';
import { ModeToggle } from '@/components/ModeToggle';

export default function AttendeeLayout() {
  const skin = useSkin();

  return (
    <Tabs
      screenOptions={{
        headerRight: () => <ModeToggle />,
        headerStyle: { backgroundColor: skin.canvas },
        headerShadowVisible: false,
        headerTitleStyle: { color: skin.ink },
        tabBarActiveTintColor: skin.accent,
        tabBarInactiveTintColor: skin.muted,
        tabBarStyle: { backgroundColor: skin.surface, borderTopColor: skin.line },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Discover',
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Icon name="search" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="tickets/index"
        options={{
          title: 'Tickets',
          headerShown: false,
          tabBarIcon: ({ color, size }) => <Icon name="ticket" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Icon name="user" color={color} size={size} />,
        }}
      />
      {/* Pushed (non-tab) routes — hidden from the tab bar but still valid destinations. */}
      <Tabs.Screen name="tickets/[id]" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="event/[id]" options={{ href: null, headerShown: false }} />
      <Tabs.Screen name="event/[id]/checkout" options={{ href: null, headerShown: false }} />
    </Tabs>
  );
}
