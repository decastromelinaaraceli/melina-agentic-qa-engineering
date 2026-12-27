import type { APIResponse } from '@playwright/test';
import type { ErrorEnvelope, ProjectList, ProjectRunsReportResponse, WorkspaceListResponse } from '@schemas/project-runs.types';

import { ApiBase } from '@api/ApiBase';
import { expect } from '@playwright/test';
import { atc } from '@utils/decorators';

export interface RejectPagedExportArgs {
  pagination: { limit: number } | { cursor: string }
}

export class ProjectRunsApi extends ApiBase {
  async getProjectIdBySlug(workspaceName: string, projectSlug: string): Promise<string | undefined> {
    const headers: Record<string, string> = this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {};
    const workspacesResponse = await this.request.get(`${this.apiBaseUrl}/v1/workspaces`, { headers });
    let workspaceId: string | undefined;
    try {
      expect(workspacesResponse.status()).toBe(200);
      const workspaces = await workspacesResponse.json() as WorkspaceListResponse;
      const workspaceMatches = workspaces.workspaces.filter(workspace => workspace.name === workspaceName);
      workspaceId = workspaceMatches.length === 1 ? workspaceMatches[0].id : undefined;
    }
    finally {
      await workspacesResponse.dispose();
    }
    if (!workspaceId) { return undefined; }

    const projectsResponse = await this.request.get(`${this.apiBaseUrl}/v1/workspaces/${encodeURIComponent(workspaceId)}/projects`, {
      headers,
      params: { slug: projectSlug },
    });
    try {
      expect(projectsResponse.status()).toBe(200);
      const projects = await projectsResponse.json() as ProjectList;
      const matches = projects.projects.filter(project => project.slug === projectSlug);
      return matches.length === 1 ? matches[0].id : undefined;
    }
    finally {
      await projectsResponse.dispose();
    }
  }

  async getReport(projectId: string): Promise<[APIResponse, ProjectRunsReportResponse]> {
    const response = await this.request.get(`${this.apiBaseUrl}/v1/projects/${encodeURIComponent(projectId)}/runs/report`, {
      headers: this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {},
      params: { limit: 1 },
    });

    return [response, await response.json() as ProjectRunsReportResponse];
  }

  @atc('BK-2965')
  async rejectPagedExport(args: RejectPagedExportArgs): Promise<[APIResponse, ErrorEnvelope]> {
    const projectId = await this.getProjectIdBySlug('QA BK-2717', 'bk-2717-csv-export-fixture');
    if (!projectId) { throw new Error('The approved QA Project could not be resolved.'); }

    const response = await this.request.get(`${this.apiBaseUrl}/v1/projects/${encodeURIComponent(projectId)}/runs/export`, {
      headers: this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {},
      params: args.pagination,
    });
    const body = await response.json() as ErrorEnvelope;

    expect(response.status()).toBe(422);
    expect(body.error.code).toBe('validation_failed');
    expect(body.error.details).toMatchObject({ reason: 'export_not_paged' });
    expect(response.headers()['content-type']).not.toContain('text/csv');
    expect(response.headers()['content-disposition']).toBeUndefined();

    const sanitizedBody: ErrorEnvelope = {
      error: {
        code: body.error.code,
        message: body.error.message,
        details: { reason: (body.error.details as { reason: string }).reason },
      },
    };

    return [response, sanitizedBody];
  }
}
