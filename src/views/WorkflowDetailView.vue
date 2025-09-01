<template>
  <div class="space-y-6">
    <!-- Loading state -->
    <div v-if="loading && !currentWorkflow" class="space-y-4">
      <div class="animate-pulse">
        <div class="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
        <div class="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
        <div class="h-4 bg-gray-200 rounded w-1/2"></div>
      </div>
    </div>

    <!-- Workflow not found -->
    <div v-else-if="!currentWorkflow && !loading" class="text-center py-12">
      <ExclamationTriangleIcon class="mx-auto h-12 w-12 text-gray-400" />
      <h3 class="mt-2 text-lg font-medium text-gray-900">Workflow not found</h3>
      <p class="mt-1 text-sm text-gray-500">The workflow you're looking for doesn't exist.</p>
      <div class="mt-6">
        <router-link to="/workflows" class="btn-primary">
          Back to Workflows
        </router-link>
      </div>
    </div>

    <!-- Workflow details -->
    <div v-else-if="currentWorkflow">
      <!-- Header -->
      <div class="border-b border-gray-200 pb-5">
        <div class="flex items-start justify-between">
          <div class="min-w-0 flex-1">
            <div class="flex items-center space-x-3">
              <h1 class="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
                {{ currentWorkflow.name }}
              </h1>
              <span
                :class="[
                  'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                  currentWorkflow.is_active
                    ? 'bg-green-100 text-green-800'
                    : 'bg-gray-100 text-gray-800'
                ]"
              >
                {{ currentWorkflow.is_active ? 'Active' : 'Inactive' }}
              </span>
            </div>
            <p class="mt-1 text-sm text-gray-500">
              {{ currentWorkflow.description || 'No description provided' }}
            </p>
            <div class="mt-2 flex items-center space-x-4 text-sm text-gray-500">
              <span>Created {{ formatDate(currentWorkflow.created_at) }}</span>
              <span>{{ currentWorkflow.runs_count || 0 }} total runs</span>
            </div>
          </div>
          
          <div class="flex items-center space-x-3">
            <button
              @click="executeWorkflow"
              :disabled="!currentWorkflow.is_active || loading"
              class="btn-primary"
            >
              <PlayIcon class="h-5 w-5 mr-1" />
              Execute
            </button>
            <button
              @click="toggleStatus"
              :disabled="loading"
              class="btn-secondary"
            >
              <component :is="currentWorkflow.is_active ? PauseIcon : PlayIcon" class="h-5 w-5 mr-1" />
              {{ currentWorkflow.is_active ? 'Deactivate' : 'Activate' }}
            </button>
            <router-link
              :to="`/workflows/${currentWorkflow.id}/edit`"
              class="btn-secondary"
            >
              <PencilIcon class="h-5 w-5 mr-1" />
              Edit
            </router-link>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="border-b border-gray-200">
        <nav class="-mb-px flex space-x-8">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              'whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm',
              activeTab === tab.id
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            {{ tab.name }}
            <span v-if="tab.count" class="ml-1 text-xs bg-gray-100 rounded-full px-2 py-1">
              {{ tab.count }}
            </span>
          </button>
        </nav>
      </div>

      <!-- Tab content -->
      <div class="space-y-6">
        <!-- Overview tab -->
        <div v-if="activeTab === 'overview'">
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <!-- Workflow definition -->
            <div class="lg:col-span-2 space-y-6">
              <div class="card">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Workflow Definition</h3>
                <div class="space-y-4">
                  <!-- Triggers -->
                  <div>
                    <h4 class="text-sm font-medium text-gray-700 mb-2">Triggers</h4>
                    <div class="space-y-2">
                      <div
                        v-for="(trigger, index) in currentWorkflow.definition.triggers"
                        :key="index"
                        class="flex items-center p-3 border border-gray-200 rounded-lg"
                      >
                        <div class="h-8 w-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                          <BoltIcon class="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <div class="font-medium text-sm">{{ trigger.type }}</div>
                          <div class="text-xs text-gray-500">{{ JSON.stringify(trigger.config) }}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Steps -->
                  <div>
                    <h4 class="text-sm font-medium text-gray-700 mb-2">Steps</h4>
                    <div class="space-y-2">
                      <div
                        v-for="(step, index) in currentWorkflow.definition.steps"
                        :key="step.id"
                        class="flex items-center p-3 border border-gray-200 rounded-lg"
                      >
                        <div class="h-8 w-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                          <span class="text-green-600 text-sm font-medium">{{ index + 1 }}</span>
                        </div>
                        <div class="flex-1">
                          <div class="font-medium text-sm">{{ step.name }}</div>
                          <div class="text-xs text-gray-500">{{ step.type }}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Stats and info -->
            <div class="space-y-6">
              <!-- Stats -->
              <div class="card">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Statistics</h3>
                <div class="space-y-4">
                  <div>
                    <dt class="text-sm font-medium text-gray-500">Total Runs</dt>
                    <dd class="mt-1 text-2xl font-semibold text-gray-900">{{ currentWorkflow.runs_count || 0 }}</dd>
                  </div>
                  <div>
                    <dt class="text-sm font-medium text-gray-500">Last Run</dt>
                    <dd class="mt-1 text-sm text-gray-900">
                      {{ currentWorkflow.last_run 
                        ? formatDate(currentWorkflow.last_run.created_at) 
                        : 'Never' }}
                    </dd>
                  </div>
                  <div v-if="currentWorkflow.last_run">
                    <dt class="text-sm font-medium text-gray-500">Last Status</dt>
                    <dd class="mt-1">
                      <span
                        :class="[
                          'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                          getStatusClass(currentWorkflow.last_run.status)
                        ]"
                      >
                        {{ currentWorkflow.last_run.status }}
                      </span>
                    </dd>
                  </div>
                </div>
              </div>

              <!-- Quick actions -->
              <div class="card">
                <h3 class="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                <div class="space-y-3">
                  <button
                    @click="duplicateWorkflow"
                    class="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div class="flex items-center">
                      <DocumentDuplicateIcon class="h-5 w-5 text-gray-400 mr-3" />
                      <span class="text-sm font-medium">Duplicate Workflow</span>
                    </div>
                  </button>
                  <button
                    @click="exportWorkflow"
                    class="w-full text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div class="flex items-center">
                      <ArrowDownTrayIcon class="h-5 w-5 text-gray-400 mr-3" />
                      <span class="text-sm font-medium">Export Workflow</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Runs tab -->
        <div v-else-if="activeTab === 'runs'">
          <WorkflowRuns :workflow-id="currentWorkflow.id" />
        </div>

        <!-- Settings tab -->
        <div v-else-if="activeTab === 'settings'">
          <div class="max-w-2xl">
            <WorkflowSettings :workflow="currentWorkflow" @updated="refreshWorkflow" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useWorkflowsStore } from '@/stores/workflows'
import {
  PlayIcon,
  PauseIcon,
  PencilIcon,
  ExclamationTriangleIcon,
  BoltIcon,
  DocumentDuplicateIcon,
  ArrowDownTrayIcon
} from '@heroicons/vue/24/outline'
import WorkflowRuns from '@/components/workflows/WorkflowRuns.vue'
import WorkflowSettings from '@/components/workflows/WorkflowSettings.vue'

const route = useRoute()
const router = useRouter()
const workflowsStore = useWorkflowsStore()

const loading = ref(false)
const activeTab = ref('overview')

const currentWorkflow = computed(() => workflowsStore.currentWorkflow)

const tabs = computed(() => [
  { id: 'overview', name: 'Overview', count: null },
  { id: 'runs', name: 'Runs', count: currentWorkflow.value?.runs_count || 0 },
  { id: 'settings', name: 'Settings', count: null }
])

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const getStatusClass = (status: string) => {
  const classes: Record<string, string> = {
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    running: 'bg-yellow-100 text-yellow-800',
    pending: 'bg-gray-100 text-gray-800'
  }
  return classes[status] || 'bg-gray-100 text-gray-800'
}

const loadWorkflow = async () => {
  const workflowId = parseInt(route.params.id as string)
  if (!workflowId) {
    router.push('/workflows')
    return
  }

  try {
    loading.value = true
    await workflowsStore.fetchWorkflow(workflowId)
  } catch (error) {
    console.error('Failed to load workflow:', error)
  } finally {
    loading.value = false
  }
}

const executeWorkflow = async () => {
  if (!currentWorkflow.value) return
  
  try {
    loading.value = true
    await workflowsStore.executeWorkflow(currentWorkflow.value.id)
    // Show success message or redirect to runs
    activeTab.value = 'runs'
  } catch (error) {
    console.error('Failed to execute workflow:', error)
  } finally {
    loading.value = false
  }
}

const toggleStatus = async () => {
  if (!currentWorkflow.value) return
  
  try {
    loading.value = true
    await workflowsStore.toggleWorkflowStatus(currentWorkflow.value.id)
  } catch (error) {
    console.error('Failed to toggle workflow status:', error)
  } finally {
    loading.value = false
  }
}

const duplicateWorkflow = async () => {
  if (!currentWorkflow.value) return
  
  const name = prompt(`Enter a name for the duplicated workflow:`, `${currentWorkflow.value.name} (Copy)`)
  if (!name) return
  
  try {
    loading.value = true
    // This would need to be implemented in the workflows service
    // await workflowsService.duplicateWorkflow(currentWorkflow.value.id, name)
    console.log('Duplicate workflow not yet implemented')
  } catch (error) {
    console.error('Failed to duplicate workflow:', error)
  } finally {
    loading.value = false
  }
}

const exportWorkflow = async () => {
  if (!currentWorkflow.value) return
  
  try {
    loading.value = true
    // This would need to be implemented in the workflows service
    // const blob = await workflowsService.exportWorkflow(currentWorkflow.value.id)
    // Create download link
    console.log('Export workflow not yet implemented')
  } catch (error) {
    console.error('Failed to export workflow:', error)
  } finally {
    loading.value = false
  }
}

const refreshWorkflow = async () => {
  await loadWorkflow()
}

onMounted(() => {
  loadWorkflow()
})
</script>