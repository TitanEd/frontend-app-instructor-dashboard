import { camelCaseObject, getAuthenticatedHttpClient } from '@openedx/frontend-base';
import { getApiBaseUrl } from '@src/data/api';
import type { DataList, PaginationParams } from '@src/types';
import type {
  CertificateData,
  CertificateGenerationHistory,
  CertificateQueryParams,
  GrantExceptionRequest,
  InstructorTask,
  InvalidateCertificateRequest,
  RemoveExceptionRequest,
  RemoveInvalidationRequest,
} from '@src/certificates/types';
import { EmptyExceptionsFileError, parseExceptionsCsv, readFileText } from '@src/certificates/utils/exceptionsCsv';

export const getIssuedCertificates = async (
  courseId: string,
  params: CertificateQueryParams,
): Promise<DataList<CertificateData>> => {
  const { data } = await getAuthenticatedHttpClient().get(
    `${getApiBaseUrl()}/api/instructor/v2/courses/${courseId}/certificates/issued`,
    {
      params: {
        page: params.page + 1,
        page_size: params.pageSize,
        filter: params.filter,
        search: params.search,
      },
    },
  );
  return camelCaseObject(data);
};

export const getInstructorTasks = async (
  courseId: string,
  params: PaginationParams,
): Promise<DataList<InstructorTask>> => {
  const { data } = await getAuthenticatedHttpClient().get(
    `${getApiBaseUrl()}/api/instructor/v2/courses/${courseId}/instructor_tasks`,
    {
      params: {
        page: params.page + 1,
        page_size: params.pageSize,
      },
    },
  );
  return camelCaseObject(data);
};

export const grantBulkExceptions = async (
  courseId: string,
  request: GrantExceptionRequest,
): Promise<{ success: string[], errors: { learner: string, message: string }[] }> => {
  const { data } = await getAuthenticatedHttpClient().post(
    `${getApiBaseUrl()}/api/instructor/v2/courses/${courseId}/certificates/exceptions`,
    {
      learners: request.learners,
      notes: request.notes,
    },
  );
  return camelCaseObject(data);
};

/**
 * Grants the exceptions listed in a CSV file. The platform has no upload endpoint for this, so the file is read
 * here and its learners go through the same endpoint as the "Individual" tab, once per distinct note.
 */
export const uploadBulkExceptionsCsv = async (
  courseId: string,
  file: File,
): Promise<{ success: string[], errors: { learner: string, message: string }[] }> => {
  const rows = parseExceptionsCsv(await readFileText(file));
  if (!rows.length) {
    throw new EmptyExceptionsFileError();
  }
  const byNote = new Map<string, string[]>();
  rows.forEach(({ learner, notes }) => byNote.set(notes, [...(byNote.get(notes) ?? []), learner]));
  const result = { success: [] as string[], errors: [] as { learner: string, message: string }[] };
  for (const [notes, learners] of byNote) {
    // One request at a time: the endpoint creates the certificates of each learner it accepts.
    const granted = await grantBulkExceptions(courseId, { learners, notes });
    result.success.push(...(granted.success ?? []));
    result.errors.push(...(granted.errors ?? []));
  }
  return result;
};

export const invalidateCertificate = async (
  courseId: string,
  request: InvalidateCertificateRequest,
): Promise<{ success: string[], errors: { learner: string, message: string }[] }> => {
  const { data } = await getAuthenticatedHttpClient().post(
    `${getApiBaseUrl()}/api/instructor/v2/courses/${courseId}/certificates/invalidations`,
    {
      learners: request.learners,
      notes: request.notes,
    },
  );
  return camelCaseObject(data);
};

export const removeException = async (
  courseId: string,
  request: RemoveExceptionRequest,
): Promise<void> => {
  await getAuthenticatedHttpClient().delete(
    `${getApiBaseUrl()}/api/instructor/v2/courses/${courseId}/certificates/exceptions`,
    {
      data: {
        username: request.username,
      },
    },
  );
};

export const removeInvalidation = async (
  courseId: string,
  request: RemoveInvalidationRequest,
): Promise<void> => {
  const httpClient = getAuthenticatedHttpClient();
  const url = `${getApiBaseUrl()}/api/instructor/v2/courses/${courseId}/certificates/invalidations`;
  const payload = {
    username: request.username,
  };

  await httpClient.delete(url, {
    data: payload,
    headers: {
      'Content-Type': 'application/json',
    },
  });
};

/**
 * Whether learners of the course may ask for their own certificate. The platform's API can change this setting
 * but does not return it; the TitanEd Orbit LMS answers it.
 */
export const getSelfGenerationEnabled = async (courseId: string): Promise<boolean> => {
  const { data } = await getAuthenticatedHttpClient().get(
    `${getApiBaseUrl()}/titaned/api/v2/certificate-settings/${courseId}/`,
  );
  return Boolean(data?.self_generation_enabled);
};

export const toggleCertificateGeneration = async (
  courseId: string,
  enable: boolean,
): Promise<void> => {
  await getAuthenticatedHttpClient().post(
    `${getApiBaseUrl()}/api/instructor/v2/courses/${courseId}/certificates/toggle_generation`,
    {
      enabled: enable,
    },
  );
};

export const regenerateCertificates = async (
  courseId: string,
  filter: string,
  onlyWithoutCertificate?: boolean,
): Promise<void> => {
  const body: { statuses?: string[], student_set?: string } = {};

  // Map filter to backend parameters (must match backend filter logic)
  switch (filter) {
    case 'all':
      body.student_set = 'all';
      break;
    case 'received':
      body.statuses = ['downloadable'];
      break;
    case 'not_received':
      // Match backend filter: notpassing or unavailable
      body.statuses = ['notpassing', 'unavailable'];
      break;
    case 'audit_passing':
      body.statuses = ['audit_passing'];
      break;
    case 'audit_not_passing':
      body.statuses = ['audit_notpassing'];
      break;
    case 'error':
      body.statuses = ['error'];
      break;
    case 'granted_exceptions':
      // For granted exceptions, use different student_set based on option
      body.student_set = onlyWithoutCertificate ? 'allowlisted_not_generated' : 'allowlisted';
      break;
    case 'invalidated':
      // Invalidated certificates have unavailable status
      body.statuses = ['unavailable'];
      break;
    default:
      body.student_set = 'all';
  }

  await getAuthenticatedHttpClient().post(
    `${getApiBaseUrl()}/api/instructor/v2/courses/${courseId}/certificates/regenerate`,
    body,
  );
};

export const getCertificateGenerationHistory = async (
  courseId: string,
  params: PaginationParams,
): Promise<DataList<CertificateGenerationHistory>> => {
  const { data } = await getAuthenticatedHttpClient().get(
    `${getApiBaseUrl()}/api/instructor/v2/courses/${courseId}/certificates/generation_history`,
    {
      params: {
        page: params.page + 1,
        page_size: params.pageSize,
      },
    },
  );
  return camelCaseObject(data);
};
