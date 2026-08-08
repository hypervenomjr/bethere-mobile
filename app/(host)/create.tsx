import React, { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api/client';
import { Screen, AppText, Banner, Button, Field, Divider } from '@/components/ui';
import { useTokens } from '@/theme/ThemeProvider';

const tierSchema = z.object({
  name: z.string().min(1, 'Tier name required'),
  pricePaise: z.coerce.number().int().min(0),
  stock: z.coerce.number().int().min(1),
});
const addonSchema = z.object({
  name: z.string().min(1, 'Addon name required'),
  unitCostPaise: z.coerce.number().int().min(0),
  pricePaise: z.coerce.number().int().min(0),
  stock: z.coerce.number().int().min(1),
});
const schema = z.object({
  title: z.string().min(1, 'Title required'),
  description: z.string().min(1, 'Description required'),
  venue: z.string().min(1, 'Venue required'),
  startsAt: z.string().min(1, 'Start date/time required'),
  endsAt: z.string().min(1, 'End date/time required'),
  budgetPaise: z.coerce.number().int().min(0).optional(),
  tiers: z.array(tierSchema).min(1, 'Add at least one tier'),
  addons: z.array(addonSchema),
});
type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

export default function CreateEvent() {
  const { space } = useTokens();
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormInput, any, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', description: '', venue: '', startsAt: '', endsAt: '', tiers: [{ name: '', pricePaise: 0, stock: 1 }], addons: [] },
  });
  const tiers = useFieldArray({ control, name: 'tiers' });
  const addons = useFieldArray({ control, name: 'addons' });

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);
    setSubmitting(true);
    let eventId: string | null = null;
    try {
      const created = await api.createEvent({
        title: values.title,
        description: values.description,
        venue: values.venue,
        startsAt: new Date(values.startsAt).toISOString(),
        endsAt: new Date(values.endsAt).toISOString(),
        visibility: 'public',
        budgetPaise: values.budgetPaise,
      });
      eventId = created.id;
      for (const tier of values.tiers) {
        await api.addTier(eventId, tier);
      }
      for (const addon of values.addons) {
        await api.addAddon(eventId, { ...addon, type: 'other' });
      }
      await api.publishEvent(eventId);
      router.replace(`/(host)/event/${eventId}`);
    } catch (err) {
      setSubmitError(
        eventId
          ? `Event created but setup didn't finish (${(err as Error).message}). It's saved as a draft — reach it from the backend to retry.`
          : (err as Error).message
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Screen scroll>
      <AppText variant="display" style={{ marginBottom: space.lg }}>Create event</AppText>
      {submitError ? <Banner tone="crit" message={submitError} /> : null}

      <Controller control={control} name="title" render={({ field: { onChange, onBlur, value } }) => (
        <Field label="Title" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.title?.message} />
      )} />
      <Controller control={control} name="description" render={({ field: { onChange, onBlur, value } }) => (
        <Field label="Description" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.description?.message} multiline />
      )} />
      <Controller control={control} name="venue" render={({ field: { onChange, onBlur, value } }) => (
        <Field label="Venue" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.venue?.message} />
      )} />
      <Controller control={control} name="startsAt" render={({ field: { onChange, onBlur, value } }) => (
        <Field label="Starts at (ISO, e.g. 2026-09-01T18:00)" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.startsAt?.message} />
      )} />
      <Controller control={control} name="endsAt" render={({ field: { onChange, onBlur, value } }) => (
        <Field label="Ends at (ISO)" value={value} onChangeText={onChange} onBlur={onBlur} error={errors.endsAt?.message} />
      )} />
      <Controller control={control} name="budgetPaise" render={({ field: { onChange, onBlur, value } }) => (
        <Field label="Budget (paise, optional)" value={value?.toString() ?? ''} onChangeText={onChange} onBlur={onBlur} keyboardType="number-pad" />
      )} />

      <Divider />
      <AppText variant="title" weight="sb" style={{ marginVertical: space.md }}>Ticket tiers</AppText>
      {tiers.fields.map((field, i) => (
        <View key={field.id} style={{ marginBottom: space.md }}>
          <Controller control={control} name={`tiers.${i}.name`} render={({ field: { onChange, onBlur, value } }) => (
            <Field label={`Tier ${i + 1} name`} value={value} onChangeText={onChange} onBlur={onBlur} error={errors.tiers?.[i]?.name?.message} />
          )} />
          <Controller control={control} name={`tiers.${i}.pricePaise`} render={({ field: { onChange, onBlur, value } }) => (
            <Field label="Price (paise)" value={value?.toString() ?? ''} onChangeText={onChange} onBlur={onBlur} keyboardType="number-pad" />
          )} />
          <Controller control={control} name={`tiers.${i}.stock`} render={({ field: { onChange, onBlur, value } }) => (
            <Field label="Stock" value={value?.toString() ?? ''} onChangeText={onChange} onBlur={onBlur} keyboardType="number-pad" />
          )} />
          {tiers.fields.length > 1 ? (
            <Button variant="ghost" size="sm" onPress={() => tiers.remove(i)}>Remove tier</Button>
          ) : null}
        </View>
      ))}
      {errors.tiers?.message ? <Banner tone="crit" message={errors.tiers.message} /> : null}
      <Button variant="secondary" size="sm" onPress={() => tiers.append({ name: '', pricePaise: 0, stock: 1 })}>
        Add tier
      </Button>

      <Divider />
      <AppText variant="title" weight="sb" style={{ marginVertical: space.md }}>Addons (optional)</AppText>
      {addons.fields.map((field, i) => (
        <View key={field.id} style={{ marginBottom: space.md }}>
          <Controller control={control} name={`addons.${i}.name`} render={({ field: { onChange, onBlur, value } }) => (
            <Field label={`Addon ${i + 1} name`} value={value} onChangeText={onChange} onBlur={onBlur} error={errors.addons?.[i]?.name?.message} />
          )} />
          <Controller control={control} name={`addons.${i}.unitCostPaise`} render={({ field: { onChange, onBlur, value } }) => (
            <Field label="Unit cost (paise)" value={value?.toString() ?? ''} onChangeText={onChange} onBlur={onBlur} keyboardType="number-pad" />
          )} />
          <Controller control={control} name={`addons.${i}.pricePaise`} render={({ field: { onChange, onBlur, value } }) => (
            <Field label="Price (paise)" value={value?.toString() ?? ''} onChangeText={onChange} onBlur={onBlur} keyboardType="number-pad" />
          )} />
          <Controller control={control} name={`addons.${i}.stock`} render={({ field: { onChange, onBlur, value } }) => (
            <Field label="Stock" value={value?.toString() ?? ''} onChangeText={onChange} onBlur={onBlur} keyboardType="number-pad" />
          )} />
          <Button variant="ghost" size="sm" onPress={() => addons.remove(i)}>Remove addon</Button>
        </View>
      ))}
      <Button variant="secondary" size="sm" onPress={() => addons.append({ name: '', unitCostPaise: 0, pricePaise: 0, stock: 1 })}>
        Add addon
      </Button>

      <Button fullWidth loading={submitting} onPress={handleSubmit(onSubmit)} style={{ marginTop: space.xl }}>
        Publish event
      </Button>
    </Screen>
  );
}
