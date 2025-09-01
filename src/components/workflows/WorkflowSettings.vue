<template>
  <div class="space-y-6">
    <!-- Basic Settings -->
    <div class="card">
      <h3 class="text-lg font-medium text-gray-900 mb-4">Basic Settings</h3>
      
      <form @submit.prevent="saveSettings" class="space-y-4">
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700">
            Workflow Name
          </label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            required
            :disabled="loading"
            class="mt-1 block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50"
          />
        </div>

        <div>
          <label for="description" class="block text-sm font-medium text-gray-700">
            Description
          </label>
          <textarea
            id="description"
            v-model="form.description"
            rows="3"
            :disabled="loading"
            class="mt-1 block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50"
            placeholder="Describe what this workflow does..."
          ></textarea>
        </div>

        <div class="flex items-center">
          <input
            id="is_active"
            v-model="form.is_active"
            type="checkbox"
            :disabled="loading"
            class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded disabled:opacity-50"
          />
          <label for="is_active" class="ml-2 block text-sm text-gray-900">
            Active (workflow will respond to triggers)
          </label>
        </div>

        <div class="flex justify-end space-x-3">
          <button
            type="button"
            @click="resetForm"
            :disabled="loading"
            class="btn-secondary"
          >
            Reset
          </button>
          <button
            type="submit"
            :disabled="loading || !hasChanges"
            class="btn-primary"
          >
            <span v-if="loading">Saving...</span>
            <span v-else>Save Changes</span>
          </button>
        </div>
      </form>
    </div>

    <!-- Advanced Settings -->
    <div class="card">
      <h3 class="text-lg font-medium text-gray-900 mb-4">Advanced Settings</h3>
      
      <div class="space-y-4">
        <div>
          <h4 class="text-sm font-medium text-gray-700 mb-2">Execution Settings</h4>
          <div class="space-y-3">
            <div>
              <label class="block text-sm text-gray-600">
                Max Concurrent Runs
              </label>
              <select
                v-model="form.max_concurrent_runs"
                :disabled="loading"
                class="mt-1 block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50"
              >
                <option value="1">1 (Sequential)</option>
                <option value="3">3</option>
                <option value="5">5</option>
                <option value="10">10</option>
                <option value="0">Unlimited</option>
              </select>
            </div>

            <div>
              <label class="block text-sm text-gray-600">
                Timeout (minutes)
              </label>
              <input
                v-model.number="form.timeout_minutes"
                type="number"
                min="1"
                max="1440"
                :disabled="loading"
                class="mt-1 block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50"
              />
            </div>
          </div>
        </div>

        <div>
          <h4 class="text-sm font-medium text-gray-700 mb-2">Error Handling</h4>
          <div class="space-y-3">
            <div class="flex items-center">
              <input
                id="retry_failed"
                v-model="form.retry_failed"
                type="checkbox"
                :disabled="loading"
                class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded disabled:opacity-50"
              />
              <label for="retry_failed" class="ml-2 block text-sm text-gray-900">
                Retry failed executions
              </label>
            </div>

            <div v-if="form.retry_failed">
              <label class="block text-sm text-gray-600">
                Max Retries
              </label>
              <input
                v-model.number="form.max_retries"
                type="number"
                min="1"
                max="10"
                :disabled="loading"
                class="mt-1 block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Danger Zone -->
    <div class="card border-red-200">
      <h3 class="text-lg font-medium text-red-900 mb-4">Danger Zone</h3>
      
      <div class="space-y-4">
        <div class="bg-red-50 border border-red-200 rounded-lg p-4">
          <h4 class="text-sm font-medium text-red-800 mb-2">Delete Workflow</h4>
          <p class="text-sm text-red-700 mb-3">
            Once you delete a workflow, there is no going back. This will permanently delete the workflow and all its run history.
          </p>
          <button
            @click="confirmDelete"
            :disabled="loading"
            class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Delete Workflow
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Delete confirmation modal -->
  <TransitionRoot appear :show="showDeleteModal" as="template">
    <Dialog as="div" @close="showDeleteModal = false" class="relative z-10">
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
            <DialogPanel class="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all">
              <div class="flex items-center mb-4">
                <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
                  <ExclamationTriangleIcon class="h-6 w-6 text-red-600" />
                </div>
              </div>
              
              <div class="text-center">
                <DialogTitle as="h3" class="text-lg font-medium text-gray-900 mb-2">
                  Delete Workflow
                </DialogTitle>
                <p class="text-sm text-gray-500 mb-4">
                  Are you sure you want to delete "{{ workflow.name }}"? This action cannot be undone.
                </p>
                
                <div class="flex space-x-3 justify-center">
                  <button
                    @click="showDeleteModal = false"
                    class="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    @click="deleteWorkflow"
                    :disabled="loading"
                    class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-50"
                  >
                    Delete
                  </button>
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
import { reactive, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useWorkflowsStore } from '@/stores/workflows'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue'
import { ExclamationTriangleIcon } from '@heroicons/vue/24/outline'
import type { Workflow } from '@/types/workflow'

const props = defineProps<{
  workflow: Workflow
}>()

const emit = defineEmits<{
  updated: [workflow: Workflow]
}>()

const router = useRouter()
const workflowsStore = useWorkflowsStore()

const loading = ref(false)
const showDeleteModal = ref(false)

const form = reactive({
  name: props.workflow.name,
  description: props.workflow.description || '',
  is_active: props.workflow.is_active,
  max_concurrent_runs: 1,
  timeout_minutes: 60,
  retry_failed: false,
  max_retries: 3
})

const originalForm = {
  name: props.workflow.name,
  description: props.workflow.description || '',
  is_active: props.workflow.is_active,
  max_concurrent_runs: 1,
  timeout_minutes: 60,
  retry_failed: false,
  max_retries: 3
}

const hasChanges = computed(() => {
  return JSON.stringify(form) !== JSON.stringify(originalForm)
})

const saveSettings = async () => {
  try {
    loading.value = true
    
    const updatedWorkflow = await workflowsStore.updateWorkflow(props.workflow.id, {
      name: form.name,
      description: form.description,
      is_active: form.is_active
    })
    
    emit('updated', updatedWorkflow)
    
    // Update original form values
    Object.assign(originalForm, {
      name: form.name,
      description: form.description,
      is_active: form.is_active
    })
  } catch (error) {
    console.error('Failed to save workflow settings:', error)
  } finally {
    loading.value = false
  }
}

const resetForm = () => {
  Object.assign(form, originalForm)
}

const confirmDelete = () => {
  showDeleteModal.value = true
}

const deleteWorkflow = async () => {
  try {
    loading.value = true
    await workflowsStore.deleteWorkflow(props.workflow.id)
    router.push('/workflows')
  } catch (error) {
    console.error('Failed to delete workflow:', error)
  } finally {
    loading.value = false
    showDeleteModal.value = false
  }
}
</script>