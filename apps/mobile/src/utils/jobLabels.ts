import type { GateItemKey, JobType } from '../domain/job';
import { t, type Locale, type LocaleCopy } from '../i18n';

const jobTypeKeys: Record<JobType, keyof LocaleCopy> = {
  installation: 'jobTypeInstallation',
  survey: 'jobTypeSurvey',
  service: 'jobTypeService',
  maintenance: 'jobTypeMaintenance',
};

export function jobTypeLabel(locale: Locale, type: JobType): string {
  return t(locale, jobTypeKeys[type]);
}

const gateKeys: Record<GateItemKey, keyof LocaleCopy> = {
  customer: 'gateCustomer',
  site: 'gateSite',
  consent: 'gateConsent',
  assignee: 'gateAssignee',
  survey_template: 'gateSurveyTemplate',
  site_photo: 'gateSitePhoto',
  service_notes: 'gateServiceNotes',
  unknowns: 'gateUnknowns',
};

export function gateItemLabel(locale: Locale, key: GateItemKey): string {
  return t(locale, gateKeys[key]);
}
