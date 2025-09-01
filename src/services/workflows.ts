import apiService from './api'
import type { 
  Workflow, 
  WorkflowRun, 
  CreateWorkflowData, 
  UpdateWorkflowData,
  WorkflowDefinition 
} from '@/types/workflow'

export interface WorkflowsListResponse {
  data: Workflow[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface WorkflowRunsListResponse {
  data: WorkflowRun[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export class WorkflowsService {
  async getWorkflows(params?: {
    page?: number
    per_page?: number
    search?: string
    status?: 'active' | 'inactive' | 'all'
  }): Promise<WorkflowsListResponse> {
    const response = await apiService.get<WorkflowsListResponse>('/workflows', params)
    return response
  }

  async getWorkflow(id: number): Promise<Workflow> {
    const response = await apiService.get<{ data: Workflow }>(`/workflows/${id}`)
    return response.data
  }

  async createWorkflow(data: CreateWorkflowData): Promise<Workflow> {
    const response = await apiService.post<{ data: Workflow }>('/workflows', data)
    return response.data
  }

  async updateWorkflow(id: number, data: Partial<UpdateWorkflowData>): Promise<Workflow> {
    const response = await apiService.put<{ data: Workflow }>(`/workflows/${id}`, data)
    return response.data
  }

  async deleteWorkflow(id: number): Promise<void> {
    await apiService.delete(`/workflows/${id}`)
  }

  async toggleWorkflowStatus(id: number, isActive: boolean): Promise<Workflow> {
    const response = await apiService.patch<{ data: Workflow }>(`/workflows/${id}/toggle`, {
      is_active: isActive
    })
    return response.data
  }

  async executeWorkflow(id: number, input?: Record<string, any>): Promise<WorkflowRun> {
    const response = await apiService.post<{ data: WorkflowRun }>(`/workflows/${id}/execute`, {
      input
    })
    return response.data
  }

  async duplicateWorkflow(id: number, name: string): Promise<Workflow> {
    const response = await apiService.post<{ data: Workflow }>(`/workflows/${id}/duplicate`, {
      name
    })
    return response.data
  }

  async getWorkflowRuns(workflowId: number, params?: {
    page?: number
    per_page?: number
    status?: 'pending' | 'running' | 'completed' | 'failed' | 'all'
  }): Promise<WorkflowRunsListResponse> {
    const response = await apiService.get<WorkflowRunsListResponse>(
      `/workflows/${workflowId}/runs`,
      params
    )
    return response
  }

  async getWorkflowRun(workflowId: number, runId: number): Promise<WorkflowRun> {
    const response = await apiService.get<{ data: WorkflowRun }>(
      `/workflows/${workflowId}/runs/${runId}`
    )
    return response.data
  }

  async cancelWorkflowRun(workflowId: number, runId: number): Promise<WorkflowRun> {
    const response = await apiService.post<{ data: WorkflowRun }>(
      `/workflows/${workflowId}/runs/${runId}/cancel`
    )
    return response.data
  }

  async retryWorkflowRun(workflowId: number, runId: number): Promise<WorkflowRun> {
    const response = await apiService.post<{ data: WorkflowRun }>(
      `/workflows/${workflowId}/runs/${runId}/retry`
    )
    return response.data
  }

  async getWorkflowStats(id: number, period: '7d' | '30d' | '90d' = '30d') {
    const response = await apiService.get<{
      total_runs: number
      successful_runs: number
      failed_runs: number
      avg_duration: number
      runs_over_time: Array<{ date: string; count: number }>
    }>(`/workflows/${id}/stats`, { period })
    return response
  }

  async validateWorkflowDefinition(definition: WorkflowDefinition): Promise<{
    valid: boolean
    errors?: string[]
    warnings?: string[]
  }> {
    const response = await apiService.post<{
      valid: boolean
      errors?: string[]
      warnings?: string[]
    }>('/workflows/validate', { definition })
    return response
  }

  async exportWorkflow(id: number): Promise<Blob> {
    const response = await apiService.get(`/workflows/${id}/export`, {}, {
      responseType: 'blob'
    } as any)
    return response as any
  }

  async importWorkflow(file: File): Promise<Workflow> {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await apiService.post<{ data: Workflow }>('/workflows/import', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    } as any)
    return response.data
  }

  async searchWorkflows(query: string, params?: {
    limit?: number
    filters?: {
      status?: 'active' | 'inactive'
      created_after?: string
      created_before?: string
    }
  }): Promise<Workflow[]> {
    const response = await apiService.get<{ data: Workflow[] }>('/workflows/search', {
      q: query,
      ...params
    })
    return response.data
  }
}

export const workflowsService = new WorkflowsService()
export default workflowsService