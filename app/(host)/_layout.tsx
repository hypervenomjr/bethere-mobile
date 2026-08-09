import { Tabs } from 'expo-router';
import { useSkin } from '@/theme/ThemeProvider';
import { Icon } from '@/components/ui/Icon';
import { GlobalHeader } from '@/components/GlobalHeader';

export default function HostLayout() {
  const skin = useSkin();

  return (
    <Tabs
      screenOptions={{
        header: () => <GlobalHeader />,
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
          title: 'Events',
          tabBarIcon: ({ color, size }) => <Icon name="plan" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          tabBarIcon: ({ color, size }) => <Icon name="plus" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Icon name="user" color={color} size={size} />,
        }}
      />
      {/* Per-event management flow (Plan/Inventory/Staffing/Door) has its own
          nested tab bar — see event/[id]/_layout.tsx. Hidden from this
          top-level tab bar, reached by pushing from the Events list. */}
      <Tabs.Screen
        name="event/[id]"
        options={{ href: null, headerShown: false, tabBarStyle: { display: 'none' } }}
      />
    </Tabs>
  );
}
