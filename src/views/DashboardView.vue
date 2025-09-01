<template>
  <div class="space-y-6">
    <!-- Welcome header -->
    <div class="border-b border-gray-200 pb-5">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
            Welcome back, {{ authStore.userName }}!
          </h1>
          <p class="mt-1 text-sm text-gray-500">
            Here's what's happening with your workflows today.
          </p>
        </div>
        <div>
          <router-link
            to="/workflows/create"
            class="btn-primary"
          >
            <PlusIcon class="h-5 w-5 mr-1" />
            New Workflow
          </router-link>
        </div>
      </div>
    </div>

    <!-- Stats overview -->
    <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      <div class="card">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <DocumentIcon class="h-6 w-6 text-gray-400" />
          </div>
          <div class="ml-5 w-0 flex-1">
            <dl>
              <dt class="text-sm font-medium text-gray-500 truncate">
                Total Workflows
              </dt>
              <dd class="text-lg font-medium text-gray-900">
                {{ stats.totalWorkflows }}
              </dd>
            </dl>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <PlayIcon class="h-6 w-6 text-green-400" />
          </div>
          <div class="ml-5 w-0 flex-1">
            <dl>
              <dt class="text-sm font-medium text-gray-500 truncate">
                Active Workflows
              </dt>
              <dd class="text-lg font-medium text-gray-900">
                {{ stats.activeWorkflows }}
              </dd>
            </dl>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <ChartBarIcon class="h-6 w-6 text-blue-400" />
          </div>
          <div class="ml-5 w-0 flex-1">
            <dl>
              <dt class="text-sm font-medium text-gray-500 truncate">
                Total Runs
              </dt>
              <dd class="text-lg font-medium text-gray-900">
                {{ stats.totalRuns }}
              </dd>
            </dl>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="flex items-center">
          <div class="flex-shrink-0">
            <CheckCircleIcon class="h-6 w-6 text-primary-400" />
          </div>
          <div class="ml-5 w-0 flex-1">
            <dl>
              <dt class="text-sm font-medium text-gray-500 truncate">
                Success Rate
              </dt>
              <dd class="text-lg font-medium text-gray-900">
                {{ stats.successRate }}%
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <!-- Recent Workflows -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-medium text-gray-900">Recent Workflows</h3>
          <router-link
            to="/workflows"
            class="text-sm text-primary-600 hover:text-primary-500"
          >
            View all
          </router-link>
        </div>
        
        <div v-if="loading" class="space-y-3">
          <div v-for="i in 3" :key="i" class="animate-pulse">
            <div class="flex items-center space-x-3">
              <div class="h-4 bg-gray-200 rounded w-3/4"></div>
              <div class="h-4 bg-gray-200 rounded w-1/4"></div>
            </div>
          </div>
        </div>

        <div v-else-if="recentWorkflows.length === 0" class="text-center py-6">
          <DocumentIcon class="mx-auto h-12 w-12 text-gray-400" />
          <h3 class="mt-2 text-sm font-medium text-gray-900">No workflows yet</h3>
          <p class="mt-1 text-sm text-gray-500">Get started by creating your first workflow.</p>
          <div class="mt-6">
            <router-link to="/workflows/create" class="btn-primary">
              <PlusIcon class="h-5 w-5 mr-1" />
              Create Workflow
            </router-link>
          </div>
        </div>

        <div v-else class="space-y-3">
          <div
            v-for="workflow in recentWorkflows"
            :key="workflow.id"
            class="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <div class="flex items-center space-x-3">
              <div
                :class="[
                  'h-2 w-2 rounded-full',
                  workflow.is_active ? 'bg-green-400' : 'bg-gray-400'
                ]"
              ></div>
              <div>
                <router-link
                  :to="`/workflows/${workflow.id}`"
                  class="text-sm font-medium text-gray-900 hover:text-primary-600"
                >
                  {{ workflow.name }}
                </router-link>
                <p class="text-xs text-gray-500">
                  {{ workflow.runs_count || 0 }} runs
                </p>
              </div>
            </div>
            <div class="text-xs text-gray-500">
              {{ formatDate(workflow.updated_at) }}
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="card">
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-medium text-gray-900">Recent Activity</h3>
        </div>

        <div v-if="loading" class="space-y-3">
          <div v-for="i in 5" :key="i" class="animate-pulse">
            <div class="flex items-center space-x-3">
              <div class="h-8 w-8 bg-gray-200 rounded-full"></div>
              <div class="flex-1">
                <div class="h-4 bg-gray-200 rounded w-3/4 mb-1"></div>
                <div class="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>

        <div v-else-if="recentActivity.length === 0" class="text-center py-6">
          <ChartBarIcon class="mx-auto h-12 w-12 text-gray-400" />
          <h3 class="mt-2 text-sm font-medium text-gray-900">No recent activity</h3>
          <p class="mt-1 text-sm text-gray-500">Activity will appear here when workflows run.</p>
        </div>

        <div v-else class="space-y-4">
          <div
            v-for="activity in recentActivity"
            :key="activity.id"
            class="flex items-start space-x-3"
          >
            <div class="flex-shrink-0">
              <div
                :class="[
                  'h-8 w-8 rounded-full flex items-center justify-center',
                  getActivityIconClass(activity.status)
                ]"
              >
                <component :is="getActivityIcon(activity.status)" class="h-4 w-4" />
              </div>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-sm text-gray-900">
                Workflow <span class="font-medium">{{ activity.workflow_name }}</span>
                {{ getActivityMessage(activity.status) }}
              </p>
              <p class="text-xs text-gray-500">
                {{ formatDate(activity.created_at) }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useWorkflowsStore } from '@/stores/workflows'
import {
  PlusIcon,
  DocumentIcon,
  PlayIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon
} from '@heroicons/vue/24/outline'
import type { Workflow, WorkflowRun } from '@/types/workflow'

const authStore = useAuthStore()
const workflowsStore = useWorkflowsStore()

const loading = ref(true)
const recentWorkflows = ref<Workflow[]>([])
const recentActivity = ref<any[]>([])

const stats = computed(() => ({
  totalWorkflows: workflowsStore.totalWorkflows,
  activeWorkflows: workflowsStore.activeWorkflows.length,
  totalRuns: recentActivity.value.length,
  successRate: Math.round(
    recentActivity.value.length > 0
      ? (recentActivity.value.filter(a => a.status === 'completed').length / recentActivity.value.length) * 100
      : 0
  )
}))

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return 'Today'
  } else if (diffDays === 1) {
    return 'Yesterday'
  } else if (diffDays < 7) {
    return `${diffDays} days ago`
  } else {
    return date.toLocaleDateString()
  }
}

const getActivityIcon = (status: string) => {
  const icons: Record<string, any> = {
    completed: CheckCircleIcon,
    failed: ExclamationCircleIcon,
    running: ClockIcon,
    pending: ClockIcon
  }
  return icons[status] || ClockIcon
}

const getActivityIconClass = (status: string) => {
  const classes: Record<string, string> = {
    completed: 'bg-green-100 text-green-600',
    failed: 'bg-red-100 text-red-600',
    running: 'bg-yellow-100 text-yellow-600',
    pending: 'bg-gray-100 text-gray-600'
  }
  return classes[status] || 'bg-gray-100 text-gray-600'
}

const getActivityMessage = (status: string) => {
  const messages: Record<string, string> = {
    completed: 'completed successfully',
    failed: 'failed to execute',
    running: 'is currently running',
    pending: 'is pending execution'
  }
  return messages[status] || 'had an update'
}

const loadDashboardData = async () => {
  try {
    loading.value = true
    
    // Load recent workflows
    await workflowsStore.fetchWorkflows(1, 5)
    recentWorkflows.value = workflowsStore.workflows.slice(0, 5)
    
    // Simulate recent activity (in real app, this would be a separate API call)
    recentActivity.value = [
      {
        id: 1,
        workflow_name: 'Email Campaign',
        status: 'completed',
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        workflow_name: 'Data Processing',
        status: 'running',
        created_at: new Date(Date.now() - 60000).toISOString()
      },
      {
        id: 3,
        workflow_name: 'Report Generation',
        status: 'failed',
        created_at: new Date(Date.now() - 120000).toISOString()
      }
    ]
  } catch (error) {
    console.error('Failed to load dashboard data:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadDashboardData()
})
</script>