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
            <DialogPanel class="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all">
              <div class="flex items-center justify-between mb-6">
                <DialogTitle as="h3" class="text-lg font-medium text-gray-900">
                  Token Usage - {{ token?.name }}
                </DialogTitle>
                <button
                  @click="$emit('close')"
                  class="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon class="h-6 w-6" />
                </button>
              </div>

              <div v-if="loading" class="space-y-4">
                <div class="animate-pulse">
                  <div class="grid grid-cols-3 gap-4 mb-6">
                    <div class="bg-gray-200 h-16 rounded"></div>
                    <div class="bg-gray-200 h-16 rounded"></div>
                    <div class="bg-gray-200 h-16 rounded"></div>
                  </div>
                  <div class="bg-gray-200 h-64 rounded"></div>
                </div>
              </div>

              <div v-else-if="usage" class="space-y-6">
                <!-- Usage Stats -->
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div class="bg-gray-50 rounded-lg p-4">
                    <dt class="text-sm font-medium text-gray-500">Total Requests</dt>
                    <dd class="mt-1 text-2xl font-semibold text-gray-900">
                      {{ usage.requests_count.toLocaleString() }}
                    </dd>
                  </div>
                  <div class="bg-gray-50 rounded-lg p-4">
                    <dt class="text-sm font-medium text-gray-500">Last Used</dt>
                    <dd class="mt-1 text-lg font-medium text-gray-900">
                      {{ usage.last_request_at ? formatDate(usage.last_request_at) : 'Never' }}
                    </dd>
                  </div>
                  <div class="bg-gray-50 rounded-lg p-4">
                    <dt class="text-sm font-medium text-gray-500">Avg Daily Requests</dt>
                    <dd class="mt-1 text-lg font-medium text-gray-900">
                      {{ getAverageDailyRequests() }}
                    </dd>
                  </div>
                </div>

                <!-- Usage Chart -->
                <div>
                  <h4 class="text-sm font-medium text-gray-900 mb-3">Daily Requests (Last 30 Days)</h4>
                  <div class="bg-gray-50 rounded-lg p-4">
                    <div class="flex items-end space-x-1 h-32">
                      <div
                        v-for="day in usage.requests_per_day.slice(-30)"
                        :key="day.date"
                        class="flex-1 bg-primary-500 rounded-t"
                        :style="{ height: getBarHeight(day.count) }"
                        :title="`${day.date}: ${day.count} requests`"
                      ></div>
                    </div>
                    <div class="flex justify-between text-xs text-gray-500 mt-2">
                      <span>30 days ago</span>
                      <span>Today</span>
                    </div>
                  </div>
                </div>

                <!-- Token Info -->
                <div class="border-t border-gray-200 pt-6">
                  <h4 class="text-sm font-medium text-gray-900 mb-3">Token Information</h4>
                  <dl class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <dt class="font-medium text-gray-500">Created</dt>
                      <dd class="mt-1 text-gray-900">{{ formatDate(token.created_at) }}</dd>
                    </div>
                    <div>
                      <dt class="font-medium text-gray-500">Expires</dt>
                      <dd class="mt-1 text-gray-900">
                        {{ token.expires_at ? formatDate(token.expires_at) : 'Never' }}
                      </dd>
                    </div>
                    <div class="md:col-span-2">
                      <dt class="font-medium text-gray-500">Permissions</dt>
                      <dd class="mt-1">
                        <div class="flex flex-wrap gap-1">
                          <span
                            v-for="ability in token.abilities"
                            :key="ability"
                            class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                          >
                            {{ ability }}
                          </span>
                        </div>
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div v-else class="text-center py-8">
                <ChartBarIcon class="mx-auto h-12 w-12 text-gray-400" />
                <h3 class="mt-2 text-lg font-medium text-gray-900">No usage data</h3>
                <p class="mt-1 text-sm text-gray-500">Usage data will appear here once the token is used.</p>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useTokensStore } from '@/stores/tokens'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue'
import { XMarkIcon, ChartBarIcon } from '@heroicons/vue/24/outline'
import type { PersonalAccessToken, TokenUsage } from '@/types/token'

const props = defineProps<{
  show: boolean
  token: PersonalAccessToken | null
}>()

defineEmits<{
  close: []
}>()

const tokensStore = useTokensStore()

const loading = ref(false)
const usage = ref<TokenUsage | null>(null)

const maxRequests = computed(() => {
  if (!usage.value?.requests_per_day.length) return 1
  return Math.max(...usage.value.requests_per_day.map(d => d.count))
})

const loadUsage = async () => {
  if (!props.token) return
  
  try {
    loading.value = true
    const usageData = await tokensStore.fetchTokenUsage(props.token.id)
    usage.value = usageData
  } catch (error) {
    console.error('Failed to load token usage:', error)
  } finally {
    loading.value = false
  }
}

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString()
}

const getAverageDailyRequests = () => {
  if (!usage.value?.requests_per_day.length) return 0
  
  const total = usage.value.requests_per_day.reduce((sum, day) => sum + day.count, 0)
  const average = total / usage.value.requests_per_day.length
  
  return Math.round(average).toLocaleString()
}

const getBarHeight = (count: number) => {
  if (maxRequests.value === 0) return '2px'
  const percentage = Math.max((count / maxRequests.value) * 100, 2)
  return `${percentage}%`
}

watch(() => props.show, (show) => {
  if (show && props.token) {
    loadUsage()
  } else {
    usage.value = null
  }
})
</script>