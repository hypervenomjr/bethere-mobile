import React, { useState } from 'react';
import { Pressable, View } from 'react-native';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useQueryClient } from '@tanstack/react-query';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { api } from '@/lib/api/client';
import { AppText, Banner, Button, Card, Divider, Field, Icon, InlineError, Pill, Screen } from '@/components/ui';
import { useTokens } from '@/theme/ThemeProvider';

const rupees = z
  .string()
  .trim()
  .refine((value) => value === '' || /^\d+(?:\.\d{1,2})?$/.test(value.replace(/,/g, '')), 'Use rupees, for example 499 or 499.50');
const requiredRupees = rupees.refine((value) => value !== '', 'Enter an amount');
const spots = z.string().trim().regex(/^[1-9]\d*$/, 'Enter the number of spots');

const tierSchema = z.object({
  name: z.string().trim().min(1, 'Give this option a name'),
  priceRupees: requiredRupees,
  spots,
});

const addonSchema = z.object({
  name: z.string().trim().min(1, 'Give this extra a name'),
  priceRupees: requiredRupees,
  costRupees: requiredRupees,
  spots,
});

const schema = z
  .object({
    title: z.string().trim().min(1, 'Give your event a name'),
    venue: z.string().trim().min(1, 'Add where it is happening'),
    startsAt: z.date({ error: 'Choose when your event starts' }),
    endsAt: z.date({ error: 'Choose when your event ends' }),
    description: z.string().trim().min(1, 'Tell people what to expect'),
    budgetRupees: rupees,
    tiers: z.array(tierSchema).min(1, 'Add at least one way to join'),
    addons: z.array(addonSchema),
  })
  .superRefine((values, ctx) => {
    if (values.endsAt <= values.startsAt) {
      ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'End time must be after the start time' });
    }
  });

type FormValues = z.infer<typeof schema>;
type Step = 1 | 2 | 3;
type PickerState = { field: 'start' | 'end'; mode: 'date' | 'time' };

const STEP_COPY: Record<Step, { eyebrow: string; title: string; subtitle: string }> = {
  1: {
    eyebrow: 'STEP 1 OF 3',
    title: 'Set the scene',
    subtitle: 'Start with the basics. You can make changes before publishing.',
  },
  2: {
    eyebrow: 'STEP 2 OF 3',
    title: 'Plan entry',
    subtitle: 'Set a budget if you have one, then add the ways people can join.',
  },
  3: {
    eyebrow: 'STEP 3 OF 3',
    title: 'Add extras',
    subtitle: 'Food, drinks, or anything people can add to their booking. This is optional.',
  },
};

function toPaise(value: string): number {
  return Math.round(Number(value.replace(/,/g, '')) * 100);
}

function formatDateTime(value?: Date): string {
  if (!value) return 'Choose date and time';
  return value.toLocaleString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function CreateEvent() {
  const { skin, radii, space } = useTokens();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState<Step>(1);
  const [picker, setPicker] = useState<PickerState | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    getValues,
    handleSubmit,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      venue: '',
      description: '',
      budgetRupees: '',
      tiers: [{ name: '', priceRupees: '', spots: '' }],
      addons: [],
    },
  });
  const startsAt = useWatch({ control, name: 'startsAt' });
  const endsAt = useWatch({ control, name: 'endsAt' });
  const tiers = useFieldArray({ control, name: 'tiers' });
  const addons = useFieldArray({ control, name: 'addons' });

  const openPicker = (field: PickerState['field']) => setPicker({ field, mode: 'date' });

  const handlePickerChange = (_event: DateTimePickerEvent, selected?: Date) => {
    if (!picker) return;
    if (!selected) {
      setPicker(null);
      return;
    }

    const fieldName = picker.field === 'start' ? 'startsAt' : 'endsAt';
    const current = getValues(fieldName) ?? new Date();
    const next = new Date(current);

    if (picker.mode === 'date') {
      next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
      setValue(fieldName, next, { shouldValidate: true });
      setPicker({ ...picker, mode: 'time' });
      return;
    }

    next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    setValue(fieldName, next, { shouldValidate: true });
    setPicker(null);
  };

  const continueFromDetails = async () => {
    const valid = await trigger(['title', 'venue', 'startsAt', 'endsAt', 'description']);
    if (valid) setStep(2);
  };

  const continueFromPlan = async () => {
    const valid = await trigger(['budgetRupees', 'tiers']);
    if (valid) setStep(3);
  };

  const onPublish = async (values: FormValues) => {
    setSubmitError(null);
    setSubmitting(true);
    let eventId: string | null = null;

    try {
      const created = await api.createEvent({
        title: values.title,
        description: values.description,
        venue: values.venue,
        startsAt: values.startsAt.toISOString(),
        endsAt: values.endsAt.toISOString(),
        visibility: 'public',
        currency: 'INR',
        budgetPaise: values.budgetRupees ? toPaise(values.budgetRupees) : undefined,
      });
      eventId = created.id;

      for (const tier of values.tiers) {
        await api.addTier(eventId, {
          name: tier.name,
          pricePaise: toPaise(tier.priceRupees),
          stock: Number(tier.spots),
        });
      }
      for (const addon of values.addons) {
        await api.addAddon(eventId, {
          name: addon.name,
          type: 'other',
          pricePaise: toPaise(addon.priceRupees),
          unitCostPaise: toPaise(addon.costRupees),
          stock: Number(addon.spots),
        });
      }

      await api.publishEvent(eventId);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['hostedEvents'] }),
        queryClient.invalidateQueries({ queryKey: ['events'] }),
      ]);
      router.replace(`/(host)/event/${eventId}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong';
      setSubmitError(
        eventId
          ? `Your event is saved as a draft, but we could not finish publishing it. ${message}`
          : message
      );
    } finally {
      setSubmitting(false);
    }
  };

  const copy = STEP_COPY[step];
  const pickerField = picker?.field === 'start' ? 'startsAt' : 'endsAt';
  const pickerValue = getValues(pickerField) ?? new Date();

  return (
    <Screen scroll>
      <View style={{ gap: space.lg, paddingBottom: space.xxl }}>
        <View style={{ gap: space.sm }}>
          <AppText variant="display">Create an event</AppText>
          <StepProgress step={step} />
        </View>

        <View style={{ gap: space.xs }}>
          <AppText variant="micro" tone="accent">{copy.eyebrow}</AppText>
          <AppText variant="h1">{copy.title}</AppText>
          <AppText variant="body" tone="muted">{copy.subtitle}</AppText>
        </View>

        {submitError ? <Banner tone="crit" message={submitError} /> : null}

        {step === 1 ? (
          <View style={{ gap: space.xs }}>
            <Controller
              control={control}
              name="title"
              render={({ field: { onChange, onBlur, value } }) => (
                <Field
                  label="Event name"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.title?.message}
                  placeholder="e.g. Friday night at the rooftop"
                  returnKeyType="next"
                />
              )}
            />
            <Controller
              control={control}
              name="venue"
              render={({ field: { onChange, onBlur, value } }) => (
                <Field
                  label="Where is it happening?"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.venue?.message}
                  placeholder="e.g. Bandra, Mumbai"
                />
              )}
            />

            <Card style={{ gap: space.md }}>
              <AppText variant="title" weight="sb">When is it?</AppText>
              <DateTimeField label="Starts" value={startsAt} error={errors.startsAt?.message} onPress={() => openPicker('start')} />
              <DateTimeField label="Ends" value={endsAt} error={errors.endsAt?.message} onPress={() => openPicker('end')} />
            </Card>

            <Controller
              control={control}
              name="description"
              render={({ field: { onChange, onBlur, value } }) => (
                <Field
                  label="What should people expect?"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.description?.message}
                  placeholder="Tell people about the plan, vibe, food, or anything they should know."
                  multiline
                  textAlignVertical="top"
                />
              )}
            />

            <Button fullWidth onPress={() => void continueFromDetails()} iconRight={<Icon name="arrowRight" color={skin.accentInk} size={18} />}>
              Continue
            </Button>
          </View>
        ) : null}

        {step === 2 ? (
          <View style={{ gap: space.md }}>
            <Card style={{ gap: space.xs }}>
              <AppText variant="title" weight="sb">Your budget</AppText>
              <AppText variant="body" tone="muted">How much do you plan to spend? You can leave this blank for now.</AppText>
              <Controller
                control={control}
                name="budgetRupees"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Field
                    label="Budget in rupees"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.budgetRupees?.message}
                    placeholder="e.g. 15,000"
                    keyboardType="decimal-pad"
                  />
                )}
              />
            </Card>

            <View style={{ gap: space.xs }}>
              <AppText variant="title" weight="sb">Ways to join</AppText>
              <AppText variant="body" tone="muted">Add at least one option for people who want to come.</AppText>
            </View>

            {tiers.fields.map((field, index) => (
              <ChoiceCard
                key={field.id}
                title={`Option ${index + 1}`}
                onRemove={tiers.fields.length > 1 ? () => tiers.remove(index) : undefined}
              >
                <Controller
                  control={control}
                  name={`tiers.${index}.name`}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Field
                      label="Name"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.tiers?.[index]?.name?.message}
                      placeholder="e.g. Early bird"
                    />
                  )}
                />
                <Controller
                  control={control}
                  name={`tiers.${index}.priceRupees`}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Field
                      label="Price in rupees"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.tiers?.[index]?.priceRupees?.message}
                      placeholder="e.g. 499"
                      keyboardType="decimal-pad"
                    />
                  )}
                />
                <Controller
                  control={control}
                  name={`tiers.${index}.spots`}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Field
                      label="Available spots"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.tiers?.[index]?.spots?.message}
                      placeholder="e.g. 50"
                      keyboardType="number-pad"
                    />
                  )}
                />
              </ChoiceCard>
            ))}

            <Button
              variant="secondary"
              fullWidth
              onPress={() => tiers.append({ name: '', priceRupees: '', spots: '' })}
              iconRight={<Icon name="plus" color={skin.ink} size={18} />}
            >
              Add another option
            </Button>

            <StepActions back={() => setStep(1)} next={() => void continueFromPlan()} nextLabel="Continue" />
          </View>
        ) : null}

        {step === 3 ? (
          <View style={{ gap: space.md }}>
            {addons.fields.length === 0 ? (
              <Card style={{ gap: space.sm, alignItems: 'flex-start' }}>
                <Pill tone="accent">OPTIONAL</Pill>
                <AppText variant="title" weight="sb">No extras yet</AppText>
                <AppText variant="body" tone="muted">You can publish without extras, or add food, drinks, merchandise, or anything else people can choose.</AppText>
              </Card>
            ) : null}

            {addons.fields.map((field, index) => (
              <ChoiceCard key={field.id} title={`Extra ${index + 1}`} onRemove={() => addons.remove(index)}>
                <Controller
                  control={control}
                  name={`addons.${index}.name`}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Field
                      label="Extra name"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.addons?.[index]?.name?.message}
                      placeholder="e.g. Dinner buffet"
                    />
                  )}
                />
                <Controller
                  control={control}
                  name={`addons.${index}.priceRupees`}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Field
                      label="Price in rupees"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.addons?.[index]?.priceRupees?.message}
                      placeholder="e.g. 299"
                      keyboardType="decimal-pad"
                    />
                  )}
                />
                <Controller
                  control={control}
                  name={`addons.${index}.costRupees`}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Field
                      label="Your cost in rupees"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.addons?.[index]?.costRupees?.message}
                      placeholder="e.g. 180"
                      keyboardType="decimal-pad"
                    />
                  )}
                />
                <Controller
                  control={control}
                  name={`addons.${index}.spots`}
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Field
                      label="Available"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.addons?.[index]?.spots?.message}
                      placeholder="e.g. 40"
                      keyboardType="number-pad"
                    />
                  )}
                />
              </ChoiceCard>
            ))}

            <Button
              variant="secondary"
              fullWidth
              onPress={() => addons.append({ name: '', priceRupees: '', costRupees: '', spots: '' })}
              iconRight={<Icon name="plus" color={skin.ink} size={18} />}
            >
              Add an extra
            </Button>

            <Card style={{ gap: space.sm }}>
              <AppText variant="micro" tone="muted">READY TO PUBLISH</AppText>
              <AppText variant="title" weight="sb">{getValues('title') || 'Your event'}</AppText>
              <AppText variant="body" tone="muted">{formatDateTime(startsAt)} · {tiers.fields.length} {tiers.fields.length === 1 ? 'way to join' : 'ways to join'}</AppText>
            </Card>

            <View style={{ flexDirection: 'row', gap: space.sm }}>
              <Button variant="secondary" onPress={() => setStep(2)} style={{ flex: 1 }}>
                Back
              </Button>
              <Button loading={submitting} onPress={handleSubmit(onPublish)} style={{ flex: 1 }}>
                Publish event
              </Button>
            </View>
          </View>
        ) : null}
      </View>

      {picker ? (
        <DateTimePicker
          value={pickerValue}
          mode={picker.mode}
          display="default"
          minimumDate={picker.mode === 'date' ? (picker.field === 'end' ? startsAt ?? new Date() : new Date()) : undefined}
          onChange={handlePickerChange}
        />
      ) : null}
    </Screen>
  );
}

function StepProgress({ step }: { step: Step }) {
  const { skin, radii, space } = useTokens();

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm }}>
      {[1, 2, 3].map((number) => (
        <React.Fragment key={number}>
          {number > 1 ? (
            <View style={{ flex: 1, height: 2, backgroundColor: number <= step ? skin.accent : skin.line }} />
          ) : null}
          <View
            style={{
              width: 28,
              height: 28,
              borderRadius: radii.pill,
              backgroundColor: number <= step ? skin.accent : skin.surface,
              borderWidth: 1,
              borderColor: number <= step ? skin.accent : skin.line,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <AppText variant="label" weight="b" style={{ color: number <= step ? skin.accentInk : skin.muted }}>{number}</AppText>
          </View>
        </React.Fragment>
      ))}
    </View>
  );
}

function DateTimeField({
  label,
  value,
  error,
  onPress,
}: {
  label: string;
  value?: Date;
  error?: string;
  onPress: () => void;
}) {
  const { skin, radii, space, semantic } = useTokens();

  return (
    <View style={{ gap: space.xs }}>
      <AppText variant="label" tone="muted">{label}</AppText>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => ({
          minHeight: 52,
          borderRadius: radii.md,
          borderWidth: 1,
          borderColor: error ? semantic.crit : skin.line,
          backgroundColor: skin.surfaceAlt,
          paddingHorizontal: space.md,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          opacity: pressed ? 0.72 : 1,
        })}
      >
        <AppText variant="body" weight={value ? 'sb' : 'm'} tone={value ? 'ink' : 'muted'}>{formatDateTime(value)}</AppText>
        <AppText variant="label" tone="accent">Choose</AppText>
      </Pressable>
      {error ? <InlineError message={error} /> : null}
    </View>
  );
}

function ChoiceCard({ title, onRemove, children }: { title: string; onRemove?: () => void; children: React.ReactNode }) {
  const { space } = useTokens();

  return (
    <Card style={{ gap: space.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.xs }}>
        <AppText variant="title" weight="sb">{title}</AppText>
        {onRemove ? <Button variant="ghost" size="sm" onPress={onRemove}>Remove</Button> : null}
      </View>
      {children}
    </Card>
  );
}

function StepActions({ back, next, nextLabel }: { back: () => void; next: () => void; nextLabel: string }) {
  const { space } = useTokens();

  return (
    <View style={{ flexDirection: 'row', gap: space.sm }}>
      <Button variant="secondary" onPress={back} style={{ flex: 1 }}>Back</Button>
      <Button onPress={next} style={{ flex: 1 }}>{nextLabel}</Button>
    </View>
  );
}
