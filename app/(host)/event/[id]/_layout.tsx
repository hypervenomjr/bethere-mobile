import { Tabs } from 'expo-router';
import { useSkin } from '@/theme/ThemeProvider';
import { Icon } from '@/components/ui/Icon';
import { ModeToggle } from '@/components/ModeToggle';

/**
 * Per-event host management flow — matches the bottom nav in
 * docs/design/mobile/host-{inventory,staffing,door}.svg: Plan, Inventory,
 * Staffing, Door. Guests is reachable from within Staffing (e.g. "Add
 * staff") but isn't a 5th tab in the designs, so it's registered here as a
 * hidden (href: null) route rather than a visible tab.
 */
export default function HostEventLayout() {
  const skin = useSkin();

  return (
    <Tabs
      screenOptions={{
        headerRight: () => <ModeToggle />,
        headerShown: false,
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
          title: 'Plan',
          tabBarIcon: ({ color, size }) => <Icon name="plan" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="inventory"
        options={{
          title: 'Inventory',
          tabBarIcon: ({ color, size }) => <Icon name="box" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="staffing"
        options={{
          title: 'Staffing',
          tabBarIcon: ({ color, size }) => <Icon name="users" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="door"
        options={{
          title: 'Door',
          tabBarIcon: ({ color, size }) => <Icon name="scan" color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="guests" options={{ href: null }} />
    </Tabs>
  );
}
