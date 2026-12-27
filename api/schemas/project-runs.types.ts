import type { components, paths } from '@openapi';

type ProjectRunsReport = paths['/api/v1/projects/{id}/runs/report']['get'];

export type ProjectRunsReportResponse = ProjectRunsReport['responses']['200']['content']['application/json'];
export type ErrorEnvelope = components['schemas']['ErrorEnvelope'];
export type WorkspaceListResponse = components['schemas']['WorkspaceListResponse'];
export type ProjectList = components['schemas']['ProjectList'];
