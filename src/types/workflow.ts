export interface Workflow {
  id: number
  name: string
  description: string | null
  definition: WorkflowDefinition
  is_active: boolean
  user_id: number
  created_at: string
  updated_at: string
  runs_count?: number
  last_run?: WorkflowRun
}

export interface WorkflowDefinition {
  steps: WorkflowStep[]
  triggers: WorkflowTrigger[]
}

export interface WorkflowStep {
  id: string
  type: string
  name: string
  config: Record<string, any>
  conditions?: WorkflowCondition[]
}

export interface WorkflowTrigger {
  type: string
  config: Record<string, any>
}

export interface WorkflowCondition {
  field: string
  operator: string
  value: any
}

export interface WorkflowRun {
  id: number
  workflow_id: number
  status: 'pending' | 'running' | 'completed' | 'failed'
  started_at: string | null
  completed_at: string | null
  error_message: string | null
  logs: WorkflowLog[]
  created_at: string
  updated_at: string
}

export interface WorkflowLog {
  id: number
  step_id: string
  level: 'info' | 'warning' | 'error'
  message: string
  context: Record<string, any>
  created_at: string
}

export interface CreateWorkflowData {
  name: string
  description?: string
  definition: WorkflowDefinition
  is_active?: boolean
}

export interface UpdateWorkflowData extends Partial<CreateWorkflowData> {
  id: number
}