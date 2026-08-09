import React, { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useSession } from '@/store/session';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Button } from '@/components/ui';

/**
 * AvatarMenu — a circular initials avatar that opens a quick menu (Profile /
 * Sign out). Dropped inline into the top-right of a landing screen's title
 * row (attendee Discover, host Events); there is no global header bar. Follows
 * the active skin.
 */
export function AvatarMenu() {
  const { skin, radii, space } = useTokens();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const user = useSession((state) => state.user);
  const signOut = useSession((state) => state.signOut);
  const [open, setOpen] = useState(false);

  const initials =
    user?.name
      .split(' ')
      .map((part) => part[0])
      .filter(Boolean)
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?';

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        hitSlop={10}
        style={{
          width: 42,
          height: 42,
          borderRadius: radii.pill,
          backgroundColor: skin.chip,
          borderWidth: 1.5,
          borderColor: skin.accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <AppText variant="label" weight="b" tone="accent">{initials}</AppText>
      </Pressable>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable
          onPress={() => setOpen(false)}
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.35)',
            justifyContent: 'flex-start',
            alignItems: 'flex-end',
            paddingTop: insets.top + 56,
            paddingRight: space.lg,
          }}
        >
          <Pressable
            onPress={(event) => event.stopPropagation()}
            style={{
              width: 232,
              backgroundColor: skin.surface,
              borderRadius: radii.lg,
              borderWidth: 1,
              borderColor: skin.line,
              padding: space.md,
              gap: space.sm,
            }}
          >
            <View style={{ paddingHorizontal: space.xs, paddingBottom: space.xs }}>
              <AppText variant="title" weight="sb" numberOfLines={1}>{user?.name}</AppText>
              <AppText variant="label" tone="muted" numberOfLines={1}>{user?.email}</AppText>
            </View>
            <Button
              variant="secondary"
              fullWidth
              onPress={() => {
                setOpen(false);
                router.push(user?.accountType === 'host' ? '/(host)/profile' : '/(attendee)/profile');
              }}
            >
              Profile
            </Button>
            <Button variant="ghost" fullWidth onPress={() => { setOpen(false); void signOut(); }}>
              Sign out
            </Button>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
