import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppText, Banner, Button, Card, Field, Screen } from '@/components/ui';
import { useTokens } from '@/theme/ThemeProvider';
import { useSession } from '@/store/session';

const schema = z.object({
  email: z.string().email('Enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormValues = z.infer<typeof schema>;

export default function SignIn() {
  const { space } = useTokens();
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    try {
      await signIn(values.email, values.password);
      // On success the root layout's session gate routes into the app
      // automatically (status flips to 'authed') — no manual navigation.
    } catch {
      setSubmitError('Couldn’t sign in. Check your email and password.');
    }
  };

  return (
    <Screen scroll>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={{ marginTop: space.xxl, marginBottom: space.xl, gap: space.xs }}>
          <AppText variant="micro" tone="accent">BETHERE</AppText>
          <AppText variant="display">Welcome back</AppText>
          <AppText variant="body" tone="muted">Pick up where your plans left off.</AppText>
        </View>

        {submitError ? (
          <View style={{ marginBottom: space.lg }}>
            <Banner tone="crit" message={submitError} />
          </View>
        ) : null}

        <Card style={{ gap: space.xs }}>
          <Controller
            control={control}
            name="email"
            render={({ field: { onChange, onBlur, value } }) => (
              <Field label="Email address" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.email?.message} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} placeholder="you@example.com" />
            )}
          />
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <Field label="Password" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.password?.message} secureTextEntry placeholder="Your password" />
            )}
          />
          <Button fullWidth loading={isSubmitting} onPress={handleSubmit(onSubmit)}>Sign in</Button>
        </Card>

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
            New here?
          </AppText>
          <Pressable onPress={() => router.push('/(auth)/sign-up')}>
            <AppText variant="body" tone="accent" weight="sb">
              Create account
            </AppText>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
