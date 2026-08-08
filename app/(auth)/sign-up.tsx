import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppText, Banner, Button, Field, Screen } from '@/components/ui';
import { useTokens } from '@/theme/ThemeProvider';
import { useSession } from '@/store/session';

const schema = z.object({
  name: z.string().min(1, 'Enter your name'),
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  accountType: z.enum(['attendee', 'host']),
});

type FormValues = z.infer<typeof schema>;

export default function SignUp() {
  const { space } = useTokens();
  const router = useRouter();
  const signUp = useSession((s) => s.signUp);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', accountType: 'attendee' },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    try {
      await signUp(values.email, values.password, values.name, values.accountType);
      // On success the root layout's session gate routes into the app
      // automatically (status flips to 'authed') — no manual navigation.
    } catch {
      setSubmitError('Couldn’t create your account. Please try again.');
    }
  };

  return (
    <Screen scroll>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={{ marginTop: space.xxl, marginBottom: space.xxl }}>
          <AppText variant="display" tone="accent">
            BeThere
          </AppText>
          <AppText variant="body" tone="muted" style={{ marginTop: space.xs }}>
            An RSVP app for guests. Planning software for hosts.
          </AppText>
        </View>

        {submitError ? (
          <View style={{ marginBottom: space.lg }}>
            <Banner tone="crit" message={submitError} />
          </View>
        ) : null}

        <Controller
          control={control}
          name="accountType"
          render={({ field: { onChange, value } }) => (
            <View style={{ marginBottom: space.lg }}>
              <AppText variant="label" tone="muted" style={{ marginBottom: space.xs }}>
                I'm signing up as
              </AppText>
              <View style={{ flexDirection: 'row', gap: space.sm }}>
                <Button
                  variant={value === 'attendee' ? 'primary' : 'secondary'}
                  size="sm"
                  onPress={() => onChange('attendee')}
                  style={{ flex: 1 }}
                >
                  Attendee
                </Button>
                <Button
                  variant={value === 'host' ? 'primary' : 'secondary'}
                  size="sm"
                  onPress={() => onChange('host')}
                  style={{ flex: 1 }}
                >
                  Host
                </Button>
              </View>
            </View>
          )}
        />

        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <Field
              label="Name"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.name?.message}
              autoCapitalize="words"
              placeholder="Aarav Shah"
            />
          )}
        />

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <Field
              label="Email"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="you@example.com"
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <Field
              label="Password"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.password?.message}
              secureTextEntry
              placeholder="••••••••"
            />
          )}
        />

        <Button
          fullWidth
          loading={isSubmitting}
          onPress={handleSubmit(onSubmit)}
          style={{ marginTop: space.sm }}
        >
          Create account
        </Button>

        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            marginTop: space.xl,
            gap: space.xs,
          }}
        >
          <AppText variant="body" tone="muted">
            Already have an account?
          </AppText>
          <Pressable onPress={() => router.push('/(auth)/sign-in')}>
            <AppText variant="body" tone="accent" weight="sb">
              Sign in
            </AppText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
