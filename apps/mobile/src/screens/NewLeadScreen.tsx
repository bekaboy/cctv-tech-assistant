import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from 'react-native';
import { ActionButton } from '../components/ActionButton';
import { AppText } from '../components/AppText';
import { FieldLabel, TextField } from '../components/Field';
import { JOB_TYPES, type JobType, type LeadFormValues } from '../domain/job';
import { t, type Locale } from '../i18n';
import { useJobs } from '../state/JobProvider';
import { space, useTheme } from '../theme';
import { jobTypeLabel } from '../utils/jobLabels';

type FieldKey = keyof LeadFormValues;

const initialValues: LeadFormValues = {
  customerName: '',
  customerPhone: '',
  siteName: '',
  siteAddress: '',
  jobType: 'installation',
  assignee: '',
  consent: false,
  scopeNote: '',
};

function FormSection({ locale, title }: { locale: Locale; title: string }) {
  return (
    <AppText
      accessibilityRole="header"
      locale={locale}
      size={18}
      weight="medium"
      style={{ marginTop: space['2xl'] }}
    >
      {title}
    </AppText>
  );
}

function ChoiceSquare({ selected }: { selected: boolean }) {
  const { color } = useTheme();
  return (
    <View
      style={{
        width: 20,
        height: 20,
        borderWidth: 1,
        borderColor: selected ? color.brand : color.borderControl,
        borderRadius: 2,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {selected ? <View style={{ width: 12, height: 12, backgroundColor: color.brand }} /> : null}
    </View>
  );
}

export function NewLeadScreen({
  locale,
  onCreated,
}: {
  locale: Locale;
  onCreated: (jobId: string) => void;
}) {
  const { createLead } = useJobs();
  const [values, setValues] = useState<LeadFormValues>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const { color } = useTheme();

  function update<K extends FieldKey>(key: K, value: LeadFormValues[K]) {
    setValues(current => ({ ...current, [key]: value }));
    setErrors(current => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function validate(): boolean {
    const next: Partial<Record<FieldKey, string>> = {};
    if (values.customerName.trim().length < 2) next.customerName = t(locale, 'nameTooShort');
    if (values.siteName.trim().length < 2) next.siteName = t(locale, 'nameTooShort');
    if (values.assignee.trim().length < 2) next.assignee = t(locale, 'nameTooShort');
    if (!values.consent) next.consent = t(locale, 'consentRequired');
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit() {
    if (saving) return;
    setSaveError(false);
    if (!validate()) return;
    setSaving(true);
    try {
      const job = await createLead(values);
      onCreated(job.id);
    } catch {
      setSaveError(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          width: '100%',
          maxWidth: 720,
          alignSelf: 'center',
          paddingHorizontal: space.md,
          paddingTop: space.lg,
          paddingBottom: space['3xl'],
        }}
      >
        <AppText locale={locale} size={14} tone="secondary" style={{ maxWidth: 560 }}>
          {t(locale, 'localOnlyJobNote')}
        </AppText>

        {Object.keys(errors).length > 0 ? (
          <AppText
            accessibilityLiveRegion="polite"
            locale={locale}
            size={14}
            tone="danger"
            style={{ marginTop: space.sm }}
          >
            {t(locale, 'formErrors')}
          </AppText>
        ) : null}

        <FormSection locale={locale} title={t(locale, 'customerSection')} />
        <View style={{ marginTop: space.sm, gap: space.md }}>
          <TextField
            locale={locale}
            label={t(locale, 'customerName')}
            value={values.customerName}
            onChangeText={value => update('customerName', value)}
            error={errors.customerName}
            autoCapitalize="words"
          />
          <TextField
            locale={locale}
            label={t(locale, 'customerPhone')}
            value={values.customerPhone}
            onChangeText={value => update('customerPhone', value)}
            keyboardType="phone-pad"
          />
        </View>

        <FormSection locale={locale} title={t(locale, 'siteSection')} />
        <View style={{ marginTop: space.sm, gap: space.md }}>
          <TextField
            locale={locale}
            label={t(locale, 'siteName')}
            value={values.siteName}
            onChangeText={value => update('siteName', value)}
            error={errors.siteName}
            autoCapitalize="words"
          />
          <TextField
            locale={locale}
            label={t(locale, 'siteAddress')}
            value={values.siteAddress}
            onChangeText={value => update('siteAddress', value)}
            autoCapitalize="words"
          />
        </View>

        <FormSection locale={locale} title={t(locale, 'assignmentSection')} />
        <View style={{ marginTop: space.sm }}>
          <FieldLabel locale={locale} label={t(locale, 'jobTypeLabel')} />
          <View accessibilityRole="radiogroup" style={{ marginTop: space.xxs }}>
            {JOB_TYPES.map(type => {
              const selected = values.jobType === type;
              return (
                <Pressable
                  key={type}
                  accessibilityRole="radio"
                  accessibilityLabel={jobTypeLabel(locale, type)}
                  accessibilityState={{ selected }}
                  onPress={() => update('jobType', type as JobType)}
                  style={({ pressed }) => ({
                    minHeight: 48,
                    flexDirection: 'row',
                    alignItems: 'center',
                    columnGap: space.sm,
                    borderBottomWidth: 1,
                    borderBottomColor: color.borderSubtle,
                    opacity: pressed ? 0.7 : 1,
                  })}
                >
                  <ChoiceSquare selected={selected} />
                  <AppText locale={locale} size={16}>
                    {jobTypeLabel(locale, type)}
                  </AppText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ marginTop: space.md }}>
          <TextField
            locale={locale}
            label={t(locale, 'assigneeLabel')}
            value={values.assignee}
            onChangeText={value => update('assignee', value)}
            error={errors.assignee}
            autoCapitalize="words"
          />
        </View>

        <View style={{ marginTop: space.md }}>
          <TextField
            locale={locale}
            label={t(locale, 'scopeLabel')}
            value={values.scopeNote}
            onChangeText={value => update('scopeNote', value)}
            placeholder={t(locale, 'scopePlaceholder')}
            multiline
          />
        </View>

        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={t(locale, 'consentLabel')}
          accessibilityState={{ checked: values.consent }}
          onPress={() => update('consent', !values.consent)}
          style={({ pressed }) => ({
            marginTop: space.lg,
            minHeight: 48,
            flexDirection: 'row',
            alignItems: 'flex-start',
            columnGap: space.sm,
            paddingVertical: space.xs,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <View style={{ paddingTop: 2 }}>
            <ChoiceSquare selected={values.consent} />
          </View>
          <AppText locale={locale} size={15} style={{ flexShrink: 1 }}>
            {t(locale, 'consentLabel')}
          </AppText>
        </Pressable>
        {errors.consent ? (
          <AppText accessibilityLiveRegion="polite" locale={locale} size={13} tone="danger">
            {errors.consent}
          </AppText>
        ) : null}

        {saveError ? (
          <AppText
            accessibilityLiveRegion="polite"
            locale={locale}
            size={14}
            tone="danger"
            style={{ marginTop: space.md }}
          >
            {t(locale, 'saveFailed')}
          </AppText>
        ) : null}

        <View style={{ marginTop: space.lg }}>
          <ActionButton
            locale={locale}
            label={saving ? t(locale, 'saving') : t(locale, 'createLeadAction')}
            disabled={saving}
            onPress={() => void submit()}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
