import React, { useState } from 'react';
import { Image, Modal, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSession } from '@/store/session';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Button } from '@/components/ui';

export function GlobalHeader() {
  const { skin, radii, space } = useTokens();
  const router = useRouter();
  const user = useSession((state) => state.user);
  const signOut = useSession((state) => state.signOut);
  const [open, setOpen] = useState(false);
  const initials = user?.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase() || '?';

  return <View style={{ backgroundColor: skin.canvas, paddingHorizontal: space.lg, paddingVertical: space.sm, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
    <Image source={require('../../assets/BeThere_logo.png')} style={{ width: 106, height: 32, resizeMode: 'contain' }} />
    <Pressable onPress={() => setOpen(true)} style={{ width: 38, height: 38, borderRadius: radii.pill, backgroundColor: skin.chip, borderWidth: 1, borderColor: skin.accent, alignItems: 'center', justifyContent: 'center' }}>
      <AppText variant="label" weight="b" tone="accent">{initials}</AppText>
    </Pressable>
    <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
      <Pressable onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: skin.canvas, justifyContent: 'flex-start', alignItems: 'flex-end', paddingTop: 74, paddingRight: space.lg }}>
        <Pressable onPress={(event) => event.stopPropagation()} style={{ width: 220, backgroundColor: skin.surface, borderRadius: radii.lg, borderWidth: 1, borderColor: skin.line, padding: space.md, gap: space.sm }}>
          <View><AppText variant="title" weight="sb">{user?.name}</AppText><AppText variant="label" tone="muted">{user?.email}</AppText></View>
          <Button variant="secondary" fullWidth onPress={() => { setOpen(false); router.push(user?.accountType === 'host' ? '/(host)/profile' : '/(attendee)/profile'); }}>Profile</Button>
          <Button variant="ghost" fullWidth onPress={() => { setOpen(false); void signOut(); }}>Sign out</Button>
        </Pressable>
      </Pressable>
    </Modal>
  </View>;
}
