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
import { AppText, Banner, Button, Field, Pill, Divider } from '@/components/ui';

const profileSchema = z.object({
  name: z.string().min(1, 'Enter your name'),
  email: z.string().email('Enter a valid email'),
});
type ProfileValues = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "New passwords don't match",
    path: ['confirmPassword'],
  });
type PasswordValues = z.infer<typeof passwordSchema>;

/** AccountForm — account-type badge, editable name/email, password change,
 * dark-mode toggle, sign out. Used by both attendee and host Profile screens. */
export function AccountForm() {
  const { space } = useTokens();
  const user = useSession((s) => s.user);
  const signOut = useSession((s) => s.signOut);
  const setUser = useSession((s) => s.setUser);
  const scheme = useColorScheme((s) => s.scheme);
  const toggleScheme = useColorScheme((s) => s.toggle);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaved, setPasswordSaved] = useState(false);

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '' },
  });
  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const updateProfile = useMutation({
    mutationFn: (values: ProfileValues) => api.updateProfile(values),
    onSuccess: (updated) => {
      setProfileError(null);
      setProfileSaved(true);
      setUser(updated);
    },
    onError: (err: Error) => {
      setProfileSaved(false);
      setProfileError(err.message);
    },
  });

  const changePassword = useMutation({
    mutationFn: (values: PasswordValues) => api.changePassword(values.currentPassword, values.newPassword),
    onSuccess: () => {
      setPasswordError(null);
      setPasswordSaved(true);
      passwordForm.reset();
    },
    onError: (err: Error) => {
      setPasswordSaved(false);
      setPasswordError(err.message);
    },
  });

  if (!user) return null;

  return (
    <View style={{ gap: space.lg }}>
      <Pill tone="accent">{user.accountType === 'host' ? 'HOST' : 'ATTENDEE'}</Pill>

      <View>
        <AppText variant="title" weight="sb" style={{ marginBottom: space.md }}>Account</AppText>
        {profileError ? <Banner tone="crit" message={profileError} /> : null}
        {profileSaved ? <Banner tone="good" message="Saved." /> : null}
        <Controller
          control={profileForm.control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <Field label="Name" value={value} onChangeText={onChange} onBlur={onBlur} error={profileForm.formState.errors.name?.message} />
          )}
        />
        <Controller
          control={profileForm.control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Field
              label="Email"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={profileForm.formState.errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          )}
        />
        <Button
          loading={updateProfile.isPending}
          onPress={profileForm.handleSubmit((values) => {
            setProfileSaved(false);
            updateProfile.mutate(values);
          })}
        >
          Save changes
        </Button>
      </View>

      <Divider />

      <View>
        <AppText variant="title" weight="sb" style={{ marginBottom: space.md }}>Change password</AppText>
        {passwordError ? <Banner tone="crit" message={passwordError} /> : null}
        {passwordSaved ? <Banner tone="good" message="Password changed." /> : null}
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
        <Button
          variant="secondary"
          loading={changePassword.isPending}
          onPress={passwordForm.handleSubmit((values) => {
            setPasswordSaved(false);
            changePassword.mutate(values);
          })}
        >
          Change password
        </Button>
      </View>

      <Divider />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText variant="body">Dark mode</AppText>
        <Button variant="secondary" size="sm" onPress={() => toggleScheme()}>
          {scheme === 'dark' ? 'On' : 'Off'}
        </Button>
      </View>

      <Button variant="secondary" onPress={() => signOut()}>Sign out</Button>
    </View>
  );
}
