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
            <DialogPanel class="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white p-6 shadow-xl transition-all">
              <div class="flex items-center mb-4">
                <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
                  <CheckCircleIcon class="h-6 w-6 text-green-600" />
                </div>
              </div>
              
              <div class="text-center">
                <DialogTitle as="h3" class="text-lg font-medium text-gray-900 mb-2">
                  Token Created Successfully
                </DialogTitle>
                <p class="text-sm text-gray-500 mb-6">
                  Your new API token "{{ tokenData?.name }}" has been created. 
                  <strong>Make sure to copy it now as you won't be able to see it again.</strong>
                </p>
                
                <!-- Token display -->
                <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
                  <div class="flex items-center justify-between">
                    <code class="text-sm font-mono text-gray-900 break-all">
                      {{ tokenData?.token }}
                    </code>
                    <button
                      @click="copyToken"
                      class="ml-3 flex-shrink-0 text-primary-600 hover:text-primary-500"
                      :class="{ 'text-green-600': copied }"
                    >
                      <component :is="copied ? CheckIcon : ClipboardDocumentIcon" class="h-5 w-5" />
                    </button>
                  </div>
                </div>

                <!-- Usage example -->
                <div class="text-left bg-gray-900 rounded-lg p-4 mb-6">
                  <p class="text-xs text-gray-300 mb-2">Usage Example:</p>
                  <code class="text-xs text-green-400 font-mono">
                    curl -H "Authorization: Bearer {{ tokenData?.token }}" \<br>
                    &nbsp;&nbsp;&nbsp;&nbsp;{{ apiBaseUrl }}/workflows
                  </code>
                </div>

                <!-- Security warning -->
                <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <div class="flex">
                    <div class="flex-shrink-0">
                      <ExclamationTriangleIcon class="h-5 w-5 text-yellow-400" />
                    </div>
                    <div class="ml-3 text-left">
                      <h3 class="text-sm font-medium text-yellow-800">
                        Security Notice
                      </h3>
                      <div class="mt-2 text-sm text-yellow-700">
                        <ul class="list-disc pl-5 space-y-1">
                          <li>Keep this token secure and don't share it</li>
                          <li>Use HTTPS when making API requests</li>
                          <li>Regenerate the token if you suspect it's been compromised</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div class="flex space-x-3 justify-center">
                  <button
                    @click="copyTokenAndClose"
                    class="btn-primary"
                  >
                    <ClipboardDocumentIcon class="h-5 w-5 mr-1" />
                    Copy & Close
                  </button>
                  <button
                    @click="$emit('close')"
                    class="btn-secondary"
                  >
                    Close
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
import { ref, computed } from 'vue'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  TransitionChild,
  TransitionRoot,
} from '@headlessui/vue'
import {
  CheckCircleIcon,
  ClipboardDocumentIcon,
  CheckIcon,
  ExclamationTriangleIcon
} from '@heroicons/vue/24/outline'
import type { PersonalAccessToken } from '@/types/token'

const props = defineProps<{
  show: boolean
  tokenData: PersonalAccessToken | null
}>()

const emit = defineEmits<{
  close: []
}>()

const copied = ref(false)

const apiBaseUrl = import.meta.env.VITE_API_URL

const copyToken = async () => {
  if (!props.tokenData?.token) return
  
  try {
    await navigator.clipboard.writeText(props.tokenData.token)
    copied.value = true
    
    setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch (error) {
    console.error('Failed to copy token:', error)
  }
}

const copyTokenAndClose = async () => {
  await copyToken()
  setTimeout(() => {
    emit('close')
  }, 500)
}
</script>