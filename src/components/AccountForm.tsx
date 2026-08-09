import React, { useState } from 'react';
import { View } from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api/client';
import { useSession } from '@/store/session';
import { useColorScheme } from '@/store/colorScheme';
import { useTokens } from '@/theme/ThemeProvider';
import { AppText, Banner, Button, Card, Field, Pill } from '@/components/ui';

const profileSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Enter a valid phone number'),
});
type ProfileValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z.string().min(6, 'Use at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "New passwords don't match",
    path: ['confirmPassword'],
  });
type PasswordValues = z.infer<typeof passwordSchema>;

/** Shared profile content for host and attendee accounts. */
export function AccountForm() {
  const { skin, radii, space } = useTokens();
  const user = useSession((state) => state.user);
  const signOut = useSession((state) => state.signOut);
  const setUser = useSession((state) => state.setUser);
  const scheme = useColorScheme((state) => state.scheme);
  const toggleScheme = useColorScheme((state) => state.toggle);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' },
  });
  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const updateProfile = useMutation({
    mutationFn: (values: ProfileValues) => api.updateProfile(values),
    onSuccess: async (updated) => {
      setProfileError(null);
      setProfileSaved(true);
      await setUser(updated);
    },
    onError: (error: Error) => {
      setProfileSaved(false);
      setProfileError(error.message);
    },
  });

  const changePassword = useMutation({
    mutationFn: (values: PasswordValues) => api.changePassword(values.currentPassword, values.newPassword),
    onSuccess: () => {
      setPasswordError(null);
      setPasswordSaved(true);
      setShowPasswordForm(false);
      passwordForm.reset();
    },
    onError: (error: Error) => {
      setPasswordSaved(false);
      setPasswordError(error.message);
    },
  });

  if (!user) return null;

  const accountLabel = user.accountType === 'host' ? 'Host account' : 'Attendee account';
  const firstLetter = user.name.trim().charAt(0).toUpperCase() || '?';

  return (
    <View style={{ gap: space.md }}>
      <Card style={{ gap: space.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View
            style={{
              width: 56,
              height: 56,
              borderRadius: radii.pill,
              backgroundColor: skin.chip,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText variant="h1" weight="xb" tone="accent">{firstLetter}</AppText>
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="h2" weight="b" numberOfLines={1}>{user.name}</AppText>
            <AppText variant="body" tone="muted" numberOfLines={1}>{user.email}</AppText>
          </View>
        </View>
        <Pill tone="accent">{accountLabel.toUpperCase()}</Pill>
      </Card>

      <Card style={{ gap: space.sm }}>
        <View style={{ gap: 2 }}>
          <AppText variant="title" weight="sb">Your details</AppText>
          <AppText variant="body" tone="muted">Keep your name and email up to date.</AppText>
        </View>
        {profileError ? <Banner tone="crit" message={profileError} /> : null}
        {profileSaved ? <Banner tone="good" message="Your details are saved." /> : null}
        <Controller
          control={profileForm.control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <Field label="Name" value={value} onChangeText={onChange} onBlur={onBlur} error={profileForm.formState.errors.name?.message} placeholder="Your name" />
          )}
        />
        <Controller
          control={profileForm.control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Field
              label="Email address"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={profileForm.formState.errors.email?.message}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          )}
        />
        <Controller control={profileForm.control} name="phone" render={({ field: { onChange, onBlur, value } }) => (
          <Field label="Phone number" value={value} onChangeText={onChange} onBlur={onBlur} error={profileForm.formState.errors.phone?.message} placeholder="e.g. +91 98765 43210" keyboardType="phone-pad" />
        )} />
        <Button fullWidth loading={updateProfile.isPending} onPress={profileForm.handleSubmit((values) => {
          setProfileSaved(false);
          updateProfile.mutate(values);
        })}>
          Save details
        </Button>
      </Card>

      <Card style={{ gap: space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="title" weight="sb">Password</AppText>
            <AppText variant="body" tone="muted">Use a new password whenever you need to.</AppText>
          </View>
          <Button variant="secondary" size="sm" onPress={() => {
            setPasswordError(null);
            setPasswordSaved(false);
            setShowPasswordForm((shown) => !shown);
          }}>
            {showPasswordForm ? 'Close' : 'Change'}
          </Button>
        </View>
        {passwordSaved ? <Banner tone="good" message="Your password was changed." /> : null}
        {showPasswordForm ? (
          <View style={{ gap: space.xs }}>
            {passwordError ? <Banner tone="crit" message={passwordError} /> : null}
            <Controller
              control={passwordForm.control}
              name="currentPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <Field label="Current password" value={value} onChangeText={onChange} onBlur={onBlur} secureTextEntry error={passwordForm.formState.errors.currentPassword?.message} />
              )}
            />
            <Controller
              control={passwordForm.control}
              name="newPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <Field label="New password" value={value} onChangeText={onChange} onBlur={onBlur} secureTextEntry error={passwordForm.formState.errors.newPassword?.message} />
              )}
            />
            <Controller
              control={passwordForm.control}
              name="confirmPassword"
              render={({ field: { onChange, onBlur, value } }) => (
                <Field label="Confirm new password" value={value} onChangeText={onChange} onBlur={onBlur} secureTextEntry error={passwordForm.formState.errors.confirmPassword?.message} />
              )}
            />
            <Button fullWidth loading={changePassword.isPending} onPress={passwordForm.handleSubmit((values) => {
              setPasswordSaved(false);
              changePassword.mutate(values);
            })}>
              Update password
            </Button>
          </View>
        ) : null}
      </Card>

      <Card style={{ gap: space.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md }}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="title" weight="sb">Display</AppText>
            <AppText variant="body" tone="muted">Using {scheme === 'dark' ? 'dark' : 'light'} mode.</AppText>
          </View>
          <Button variant="secondary" size="sm" onPress={() => void toggleScheme()}>
            Use {scheme === 'dark' ? 'light' : 'dark'}
          </Button>
        </View>
      </Card>

      <Card style={{ gap: space.sm }}>
        <View style={{ gap: 2 }}>
          <AppText variant="title" weight="sb">Sign out</AppText>
          <AppText variant="body" tone="muted">This removes your account from this device. You can sign back in anytime.</AppText>
        </View>
        <Button variant="secondary" fullWidth onPress={() => void signOut()}>Sign out</Button>
      </Card>
    </View>
  );
}
