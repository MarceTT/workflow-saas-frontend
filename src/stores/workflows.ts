import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { 
  Workflow, 
  WorkflowRun, 
  CreateWorkflowData, 
  UpdateWorkflowData 
} from '@/types/workflow'
import apiService from '@/services/api'

export const useWorkflowsStore = defineStore('workflows', () => {
  // State
  const workflows = ref<Workflow[]>([])
  const currentWorkflow = ref<Workflow | null>(null)
  const workflowRuns = ref<WorkflowRun[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const pagination = ref({
    current_page: 1,
    last_page: 1,
    per_page: 10,
    total: 0
  })

  // Getters
  const activeWorkflows = computed(() => 
    workflows.value.filter(workflow => workflow.is_active)
  )
  
  const inactiveWorkflows = computed(() => 
    workflows.value.filter(workflow => !workflow.is_active)
  )

  const totalWorkflows = computed(() => workflows.value.length)

  // Actions
  const fetchWorkflows = async (page: number = 1, perPage: number = 10) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.get<{
        data: Workflow[]
        current_page: number
        last_page: number
        per_page: number
        total: number
      }>('/workflows', { page, per_page: perPage })

      workflows.value = response.data
      pagination.value = {
        current_page: response.current_page,
        last_page: response.last_page,
        per_page: response.per_page,
        total: response.total
      }

      return response
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch workflows'
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchWorkflow = async (id: number) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.get<{ data: Workflow }>(`/workflows/${id}`)
      currentWorkflow.value = response.data

      return response.data
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch workflow'
      throw err
    } finally {
      loading.value = false
    }
  }

  const createWorkflow = async (data: CreateWorkflowData) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.post<{ data: Workflow }>('/workflows', data)
      const newWorkflow = response.data
      
      workflows.value.unshift(newWorkflow)
      
      return newWorkflow
    } catch (err: any) {
      error.value = err.message || 'Failed to create workflow'
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateWorkflow = async (id: number, data: Partial<UpdateWorkflowData>) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.put<{ data: Workflow }>(`/workflows/${id}`, data)
      const updatedWorkflow = response.data
      
      const index = workflows.value.findIndex(w => w.id === id)
      if (index !== -1) {
        workflows.value[index] = updatedWorkflow
      }
      
      if (currentWorkflow.value?.id === id) {
        currentWorkflow.value = updatedWorkflow
      }

      return updatedWorkflow
    } catch (err: any) {
      error.value = err.message || 'Failed to update workflow'
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteWorkflow = async (id: number) => {
    try {
      loading.value = true
      error.value = null

      await apiService.delete(`/workflows/${id}`)
      
      workflows.value = workflows.value.filter(w => w.id !== id)
      
      if (currentWorkflow.value?.id === id) {
        currentWorkflow.value = null
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to delete workflow'
      throw err
    } finally {
      loading.value = false
    }
  }

  const toggleWorkflowStatus = async (id: number) => {
    try {
      const workflow = workflows.value.find(w => w.id === id)
      if (!workflow) return

      await updateWorkflow(id, { is_active: !workflow.is_active })
    } catch (err) {
      throw err
    }
  }

  const executeWorkflow = async (id: number) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.post<{ data: WorkflowRun }>(`/workflows/${id}/execute`)
      const workflowRun = response.data
      
      // Add to runs if we're viewing this workflow's runs
      if (workflowRuns.value.some(run => run.workflow_id === id)) {
        workflowRuns.value.unshift(workflowRun)
      }

      return workflowRun
    } catch (err: any) {
      error.value = err.message || 'Failed to execute workflow'
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchWorkflowRuns = async (workflowId: number, page: number = 1) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.get<{
        data: WorkflowRun[]
        current_page: number
        last_page: number
        per_page: number
        total: number
      }>(`/workflows/${workflowId}/runs`, { page })

      workflowRuns.value = response.data
      
      return response
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch workflow runs'
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchWorkflowRun = async (workflowId: number, runId: number) => {
    try {
      const response = await apiService.get<{ data: WorkflowRun }>(`/workflows/${workflowId}/runs/${runId}`)
      return response.data
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch workflow run'
      throw err
    }
  }

  const clearError = () => {
    error.value = null
  }

  const clearCurrentWorkflow = () => {
    currentWorkflow.value = null
  }

  return {
    // State
    workflows,
    currentWorkflow,
    workflowRuns,
    loading,
    error,
    pagination,
    
    // Getters
    activeWorkflows,
    inactiveWorkflows,
    totalWorkflows,
    
    // Actions
    fetchWorkflows,
    fetchWorkflow,
    createWorkflow,
    updateWorkflow,
    deleteWorkflow,
    toggleWorkflowStatus,
    executeWorkflow,
    fetchWorkflowRuns,
    fetchWorkflowRun,
    clearError,
    clearCurrentWorkflow
  }
})