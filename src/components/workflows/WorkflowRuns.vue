<template>
  <div class="space-y-4">
    <!-- Runs list -->
    <div v-if="loading && runs.length === 0" class="space-y-3">
      <div v-for="i in 5" :key="i" class="animate-pulse">
        <div class="card">
          <div class="flex items-center space-x-4">
            <div class="h-8 w-8 bg-gray-200 rounded-full"></div>
            <div class="flex-1">
              <div class="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
              <div class="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else-if="runs.length === 0" class="text-center py-8">
      <ChartBarIcon class="mx-auto h-12 w-12 text-gray-400" />
      <h3 class="mt-2 text-lg font-medium text-gray-900">No runs yet</h3>
      <p class="mt-1 text-sm text-gray-500">This workflow hasn't been executed yet.</p>
    </div>

    <div v-else class="space-y-3">
      <div
        v-for="run in runs"
        :key="run.id"
        class="card hover:bg-gray-50 transition-colors cursor-pointer"
        @click="selectRun(run)"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <div
              :class="[
                'h-8 w-8 rounded-full flex items-center justify-center',
                getStatusClass(run.status)
              ]"
            >
              <component :is="getStatusIcon(run.status)" class="h-4 w-4" />
            </div>
            <div>
              <div class="text-sm font-medium text-gray-900">
                Run #{{ run.id }}
              </div>
              <div class="text-xs text-gray-500">
                Started {{ formatDate(run.started_at || run.created_at) }}
                <span v-if="run.completed_at">
                  • Completed in {{ getDuration(run.started_at, run.completed_at) }}
                </span>
              </div>
            </div>
          </div>
          
          <div class="flex items-center space-x-3">
            <span
              :class="[
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                getStatusBadgeClass(run.status)
              ]"
            >
              {{ run.status }}
            </span>
            
            <button
              v-if="run.status === 'running'"
              @click.stop="cancelRun(run)"
              class="text-red-600 hover:text-red-800 text-xs"
            >
              Cancel
            </button>
          </div>
        </div>
        
        <div v-if="run.error_message" class="mt-3 text-sm text-red-600 bg-red-50 rounded p-2">
          {{ run.error_message }}
        </div>
      </div>
    </div>
  </div>

  <!-- Run details modal -->
  <TransitionRoot appear :show="!!selectedRun" as="template">
    <Dialog as="div" @close="selectedRun = null" class="relative z-10">
      <TransitionChild
        as="template"
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-200 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-black bg-opacity-25" />
      </TransitionChild>

      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4">
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0 scale-95"
            enter-to="opacity-100 scale-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100 scale-100"
            leave-to="opacity-0 scale-95"
          >
            <DialogPanel class="w-full max-w-4xl transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all">
              <div class="flex items-center justify-between mb-6">
                <DialogTitle as="h3" class="text-lg font-medium text-gray-900">
                  Run #{{ selectedRun?.id }} Details
                </DialogTitle>
                <button
                  @click="selectedRun = null"
                  class="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon class="h-6 w-6" />
                </button>
              </div>
              
              <div v-if="selectedRun" class="space-y-6">
                <!-- Run info -->
                <div class="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt class="font-medium text-gray-500">Status</dt>
                    <dd class="mt-1">
                      <span :class="getStatusBadgeClass(selectedRun.status)" class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium">
                        {{ selectedRun.status }}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt class="font-medium text-gray-500">Started</dt>
                    <dd class="mt-1 text-gray-900">{{ formatDate(selectedRun.started_at || selectedRun.created_at) }}</dd>
                  </div>
                  <div>
                    <dt class="font-medium text-gray-500">Duration</dt>
                    <dd class="mt-1 text-gray-900">
                      {{ selectedRun.completed_at 
                        ? getDuration(selectedRun.started_at, selectedRun.completed_at)
                        : 'Still running...' }}
                    </dd>
                  </div>
                </div>

                <!-- Error message -->
                <div v-if="selectedRun.error_message" class="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 class="text-sm font-medium text-red-800 mb-2">Error Message</h4>
                  <p class="text-sm text-red-700">{{ selectedRun.error_message }}</p>
                </div>

                <!-- Logs -->
                <div>
                  <h4 class="text-sm font-medium text-gray-900 mb-3">Execution Logs</h4>
                  <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 max-h-96 overflow-y-auto">
                    <div v-if="selectedRun.logs.length === 0" class="text-sm text-gray-500 italic">
                      No logs available
                    </div>
                    <div v-else class="space-y-2">
                      <div
                        v-for="log in selectedRun.logs"
                        :key="log.id"
                        class="text-sm"
                      >
                        <span class="text-gray-500">{{ formatTime(log.created_at) }}</span>
                        <span :class="getLogLevelClass(log.level)" class="ml-2 px-2 py-1 rounded text-xs font-medium">
                          {{ log.level.toUpperCase() }}
                        </span>
                        <span class="ml-2 text-gray-900">{{ log.message }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useWorkflowsStore } from '@/stores/workflows'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue'
import {
  ChartBarIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline'
import type { WorkflowRun } from '@/types/workflow'

const props = defineProps<{
  workflowId: number
}>()

const workflowsStore = useWorkflowsStore()
const loading = ref(false)
const selectedRun = ref<WorkflowRun | null>(null)

const runs = ref<WorkflowRun[]>([])

const loadRuns = async () => {
  try {
    loading.value = true
    await workflowsStore.fetchWorkflowRuns(props.workflowId)
    runs.value = workflowsStore.workflowRuns
  } catch (error) {
    console.error('Failed to load workflow runs:', error)
  } finally {
    loading.value = false
  }
}

const selectRun = async (run: WorkflowRun) => {
  try {
    const detailedRun = await workflowsStore.fetchWorkflowRun(props.workflowId, run.id)
    selectedRun.value = detailedRun
  } catch (error) {
    console.error('Failed to load run details:', error)
    selectedRun.value = run // Fallback to basic run data
  }
}

const cancelRun = async (run: WorkflowRun) => {
  try {
    // await workflowsService.cancelWorkflowRun(props.workflowId, run.id)
    console.log('Cancel run not yet implemented')
    await loadRuns()
  } catch (error) {
    console.error('Failed to cancel run:', error)
  }
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleString()
}

const formatTime = (dateString: string) => {
  return new Date(dateString).toLocaleTimeString()
}

const getDuration = (start: string | null, end: string | null) => {
  if (!start || !end) return 'N/A'
  
  const startDate = new Date(start)
  const endDate = new Date(end)
  const diffMs = endDate.getTime() - startDate.getTime()
  
  const seconds = Math.floor(diffMs / 1000)
  const minutes = Math.floor(seconds / 60)
  
  if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`
  }
  return `${seconds}s`
}

const getStatusIcon = (status: string) => {
  const icons: Record<string, any> = {
    completed: CheckCircleIcon,
    failed: ExclamationCircleIcon,
    running: ClockIcon,
    pending: ClockIcon
  }
  return icons[status] || ClockIcon
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    completed: 'bg-green-100 text-green-600',
    failed: 'bg-red-100 text-red-600',
    running: 'bg-yellow-100 text-yellow-600',
    pending: 'bg-gray-100 text-gray-600'
  }
  return classes[status] || 'bg-gray-100 text-gray-600'
}

const getStatusBadgeClass = (status: string) => {
  const classes: Record<string, string> = {
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    running: 'bg-yellow-100 text-yellow-800',
    pending: 'bg-gray-100 text-gray-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const getLogLevelClass = (level: string) => {
  const classes: Record<string, string> = {
    info: 'bg-blue-100 text-blue-800',
    warning: 'bg-yellow-100 text-yellow-800',
    error: 'bg-red-100 text-red-800'
  }
  return classes[level] || 'bg-gray-100 text-gray-800'
}

onMounted(() => {
  loadRuns()
})
</script>