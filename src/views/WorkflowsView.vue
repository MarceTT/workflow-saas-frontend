<template>
  <div class="space-y-6">
    <!-- Header with actions -->
    <div class="border-b border-gray-200 pb-5">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl">
            Workflows
          </h1>
          <p class="mt-1 text-sm text-gray-500">
            Manage and monitor your automated workflows
          </p>
        </div>
        <div>
          <router-link
            to="/workflows/create"
            class="btn-primary"
          >
            <PlusIcon class="h-5 w-5 mr-1" />
            Create Workflow
          </router-link>
        </div>
      </div>
    </div>

    <!-- Filters and search -->
    <div class="flex flex-col sm:flex-row gap-4">
      <div class="flex-1">
        <div class="relative">
          <MagnifyingGlassIcon class="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search workflows..."
            class="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
          />
        </div>
      </div>
      <div class="flex gap-2">
        <select
          v-model="statusFilter"
          class="block px-3 py-2 border border-gray-300 rounded-lg focus:ring-primary-500 focus:border-primary-500"
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="loading && workflows.length === 0" class="space-y-4">
      <div v-for="i in 5" :key="i" class="animate-pulse">
        <div class="card">
          <div class="flex items-center space-x-4">
            <div class="h-12 w-12 bg-gray-200 rounded-lg"></div>
            <div class="flex-1">
              <div class="h-4 bg-gray-200 rounded w-1/3 mb-2"></div>
              <div class="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
            <div class="h-8 w-16 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div v-else-if="filteredWorkflows.length === 0 && !loading" class="text-center py-12">
      <DocumentIcon class="mx-auto h-12 w-12 text-gray-400" />
      <h3 class="mt-2 text-lg font-medium text-gray-900">
        {{ searchQuery ? 'No workflows found' : 'No workflows yet' }}
      </h3>
      <p class="mt-1 text-sm text-gray-500">
        {{ searchQuery 
          ? 'Try adjusting your search criteria.' 
          : 'Get started by creating your first automated workflow.' 
        }}
      </p>
      <div class="mt-6" v-if="!searchQuery">
        <router-link to="/workflows/create" class="btn-primary">
          <PlusIcon class="h-5 w-5 mr-1" />
          Create Your First Workflow
        </router-link>
      </div>
    </div>

    <!-- Workflows list -->
    <div v-else class="space-y-4">
      <div
        v-for="workflow in filteredWorkflows"
        :key="workflow.id"
        class="card hover:bg-gray-50 transition-colors"
      >
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-4">
            <div class="flex-shrink-0">
              <div class="h-12 w-12 rounded-lg bg-primary-100 flex items-center justify-center">
                <DocumentIcon class="h-6 w-6 text-primary-600" />
              </div>
            </div>
            <div class="min-w-0 flex-1">
              <router-link
                :to="`/workflows/${workflow.id}`"
                class="text-lg font-medium text-gray-900 hover:text-primary-600 transition-colors"
              >
                {{ workflow.name }}
              </router-link>
              <p class="text-sm text-gray-500 mt-1">
                {{ workflow.description || 'No description provided' }}
              </p>
              <div class="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                <span>{{ workflow.runs_count || 0 }} runs</span>
                <span>Updated {{ formatDate(workflow.updated_at) }}</span>
              </div>
            </div>
          </div>
          
          <div class="flex items-center space-x-3">
            <!-- Status badge -->
            <span
              :class="[
                'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                workflow.is_active
                  ? 'bg-green-100 text-green-800'
                  : 'bg-gray-100 text-gray-800'
              ]"
            >
              {{ workflow.is_active ? 'Active' : 'Inactive' }}
            </span>
            
            <!-- Actions dropdown -->
            <WorkflowActions
              :workflow="workflow"
              @toggle-status="toggleWorkflowStatus"
              @execute="executeWorkflow"
              @delete="deleteWorkflow"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Pagination -->
    <div v-if="pagination.last_page > 1" class="flex items-center justify-between">
      <div class="text-sm text-gray-700">
        Showing {{ (pagination.current_page - 1) * pagination.per_page + 1 }} to 
        {{ Math.min(pagination.current_page * pagination.per_page, pagination.total) }} 
        of {{ pagination.total }} results
      </div>
      <div class="flex space-x-1">
        <button
          @click="loadPage(pagination.current_page - 1)"
          :disabled="pagination.current_page <= 1"
          class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Previous
        </button>
        <button
          v-for="page in visiblePages"
          :key="page"
          @click="loadPage(page)"
          :class="[
            'px-3 py-1 text-sm border rounded',
            page === pagination.current_page
              ? 'bg-primary-600 text-white border-primary-600'
              : 'border-gray-300 hover:bg-gray-50'
          ]"
        >
          {{ page }}
        </button>
        <button
          @click="loadPage(pagination.current_page + 1)"
          :disabled="pagination.current_page >= pagination.last_page"
          class="px-3 py-1 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useWorkflowsStore } from '@/stores/workflows'
import {
  PlusIcon,
  DocumentIcon,
  MagnifyingGlassIcon
} from '@heroicons/vue/24/outline'
import WorkflowActions from '@/components/workflows/WorkflowActions.vue'
import type { Workflow } from '@/types/workflow'

const router = useRouter()
const workflowsStore = useWorkflowsStore()

const loading = ref(false)
const searchQuery = ref('')
const statusFilter = ref('all')

const workflows = computed(() => workflowsStore.workflows)
const pagination = computed(() => workflowsStore.pagination)

const filteredWorkflows = computed(() => {
  let filtered = workflows.value

  // Apply status filter
  if (statusFilter.value === 'active') {
    filtered = filtered.filter(w => w.is_active)
  } else if (statusFilter.value === 'inactive') {
    filtered = filtered.filter(w => !w.is_active)
  }

  // Apply search filter
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(w =>
      w.name.toLowerCase().includes(query) ||
      (w.description && w.description.toLowerCase().includes(query))
    )
  }

  return filtered
})

const visiblePages = computed(() => {
  const current = pagination.value.current_page
  const total = pagination.value.last_page
  const delta = 2
  
  const range = []
  const rangeWithDots = []
  
  for (let i = Math.max(2, current - delta); i <= Math.min(total - 1, current + delta); i++) {
    range.push(i)
  }
  
  if (current - delta > 2) {
    rangeWithDots.push(1, '...')
  } else {
    rangeWithDots.push(1)
  }
  
  rangeWithDots.push(...range)
  
  if (current + delta < total - 1) {
    rangeWithDots.push('...', total)
  } else if (total > 1) {
    rangeWithDots.push(total)
  }
  
  return rangeWithDots.filter(item => item !== '...' || typeof item === 'number')
})

const formatDate = (dateString: string) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffDays === 0) {
    return 'today'
  } else if (diffDays === 1) {
    return 'yesterday'
  } else if (diffDays < 7) {
    return `${diffDays} days ago`
  } else {
    return date.toLocaleDateString()
  }
}

const loadWorkflows = async (page: number = 1) => {
  try {
    loading.value = true
    await workflowsStore.fetchWorkflows(page)
  } catch (error) {
    console.error('Failed to load workflows:', error)
  } finally {
    loading.value = false
  }
}

const loadPage = (page: number) => {
  if (page >= 1 && page <= pagination.value.last_page) {
    loadWorkflows(page)
  }
}

const toggleWorkflowStatus = async (workflow: Workflow) => {
  try {
    await workflowsStore.toggleWorkflowStatus(workflow.id)
  } catch (error) {
    console.error('Failed to toggle workflow status:', error)
  }
}

const executeWorkflow = async (workflow: Workflow) => {
  try {
    await workflowsStore.executeWorkflow(workflow.id)
    // Could show a success message or redirect to run details
  } catch (error) {
    console.error('Failed to execute workflow:', error)
  }
}

const deleteWorkflow = async (workflow: Workflow) => {
  if (confirm(`Are you sure you want to delete "${workflow.name}"? This action cannot be undone.`)) {
    try {
      await workflowsStore.deleteWorkflow(workflow.id)
    } catch (error) {
      console.error('Failed to delete workflow:', error)
    }
  }
}

// Watch for filter changes to reload data
watch([searchQuery, statusFilter], () => {
  if (workflows.value.length > 0) {
    // If we have data, just filter locally for now
    // In a real app, you might want to debounce and fetch from server
  }
})

onMounted(() => {
  loadWorkflows()
})
</script>