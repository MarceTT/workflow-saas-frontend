<template>
  <TransitionRoot appear :show="show" as="template">
    <Dialog as="div" @close="$emit('close')" class="relative z-10">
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
              <DialogTitle as="h3" class="text-lg font-medium text-gray-900 mb-4">
                Create API Token
              </DialogTitle>

              <form @submit.prevent="createToken" class="space-y-4">
                <div>
                  <label for="name" class="block text-sm font-medium text-gray-700">
                    Token Name
                  </label>
                  <input
                    id="name"
                    v-model="form.name"
                    type="text"
                    required
                    :disabled="loading"
                    class="mt-1 block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50"
                    placeholder="e.g., Production API, Mobile App"
                  />
                  <p class="mt-1 text-xs text-gray-500">
                    Choose a descriptive name to identify this token
                  </p>
                </div>

                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-3">
                    Permissions
                  </label>
                  <div class="space-y-2">
                    <div
                      v-for="ability in availableAbilities"
                      :key="ability.value"
                      class="flex items-center"
                    >
                      <input
                        :id="ability.value"
                        v-model="form.abilities"
                        :value="ability.value"
                        type="checkbox"
                        :disabled="loading"
                        class="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded disabled:opacity-50"
                      />
                      <label :for="ability.value" class="ml-2 block text-sm text-gray-900">
                        {{ ability.label }}
                      </label>
                    </div>
                  </div>
                </div>

                <div>
                  <label for="expires_at" class="block text-sm font-medium text-gray-700">
                    Expiration (Optional)
                  </label>
                  <select
                    id="expires_at"
                    v-model="expirationOption"
                    :disabled="loading"
                    class="mt-1 block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50"
                  >
                    <option value="">Never expires</option>
                    <option value="30">30 days</option>
                    <option value="90">90 days</option>
                    <option value="365">1 year</option>
                    <option value="custom">Custom date</option>
                  </select>
                </div>

                <div v-if="expirationOption === 'custom'">
                  <label for="custom_expires_at" class="block text-sm font-medium text-gray-700">
                    Custom Expiration Date
                  </label>
                  <input
                    id="custom_expires_at"
                    v-model="customExpirationDate"
                    type="date"
                    :min="minDate"
                    :disabled="loading"
                    class="mt-1 block w-full rounded-lg border-gray-300 focus:border-primary-500 focus:ring-primary-500 disabled:opacity-50"
                  />
                </div>

                <!-- Error message -->
                <div v-if="error" class="rounded-md bg-red-50 p-4">
                  <div class="flex">
                    <div class="ml-3">
                      <h3 class="text-sm font-medium text-red-800">
                        {{ error }}
                      </h3>
                    </div>
                  </div>
                </div>

                <div class="flex space-x-3 justify-end mt-6">
                  <button
                    type="button"
                    @click="$emit('close')"
                    :disabled="loading"
                    class="btn-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    :disabled="loading || !form.name || form.abilities.length === 0"
                    class="btn-primary"
                  >
                    <span v-if="loading">Creating...</span>
                    <span v-else>Create Token</span>
                  </button>
                </div>
              </form>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { useTokensStore } from '@/stores/tokens'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue'
import type { PersonalAccessToken } from '@/types/token'

defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  close: []
  created: [token: PersonalAccessToken]
}>()

const tokensStore = useTokensStore()

const loading = ref(false)
const error = ref<string | null>(null)
const expirationOption = ref('')
const customExpirationDate = ref('')

const form = reactive({
  name: '',
  abilities: [] as string[]
})

const availableAbilities = [
  { value: 'workflows:read', label: 'Read workflows' },
  { value: 'workflows:write', label: 'Create and update workflows' },
  { value: 'workflows:execute', label: 'Execute workflows' },
  { value: 'workflows:delete', label: 'Delete workflows' },
  { value: 'runs:read', label: 'Read workflow runs' },
  { value: 'runs:write', label: 'Cancel workflow runs' }
]

const minDate = computed(() => {
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  return tomorrow.toISOString().split('T')[0]
})

const getExpirationDate = () => {
  if (!expirationOption.value) return null
  
  if (expirationOption.value === 'custom') {
    return customExpirationDate.value || null
  }
  
  const days = parseInt(expirationOption.value)
  const expirationDate = new Date()
  expirationDate.setDate(expirationDate.getDate() + days)
  return expirationDate.toISOString().split('T')[0]
}

const createToken = async () => {
  try {
    loading.value = true
    error.value = null

    const tokenData = {
      name: form.name,
      abilities: form.abilities,
      expires_at: getExpirationDate()
    }

    const newToken = await tokensStore.createToken(tokenData)
    emit('created', newToken)
    
    // Reset form
    form.name = ''
    form.abilities = []
    expirationOption.value = ''
    customExpirationDate.value = ''
  } catch (err: any) {
    error.value = err.message || 'Failed to create token'
  } finally {
    loading.value = false
  }
}
</script>