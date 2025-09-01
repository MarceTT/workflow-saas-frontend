<template>
  <div class="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-4 border-b border-gray-200 bg-white px-4 shadow-sm sm:gap-x-6 sm:px-6 lg:px-8">
    <!-- Mobile menu button -->
    <button 
      type="button" 
      class="-m-2.5 p-2.5 text-gray-700 lg:hidden"
      @click="$emit('toggle-sidebar')"
    >
      <span class="sr-only">Open sidebar</span>
      <Bars3Icon class="h-6 w-6" />
    </button>

    <!-- Separator -->
    <div class="h-6 w-px bg-gray-200 lg:hidden"></div>

    <!-- Breadcrumbs/Page title -->
    <div class="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
      <div class="flex items-center">
        <h1 class="text-lg font-semibold text-gray-900">
          {{ pageTitle }}
        </h1>
      </div>
      
      <!-- Search (if needed) -->
      <div class="flex flex-1 justify-end">
        <div class="flex items-center gap-x-4 lg:gap-x-6">
          <!-- Notifications -->
          <button type="button" class="-m-2.5 p-2.5 text-gray-400 hover:text-gray-500">
            <span class="sr-only">View notifications</span>
            <BellIcon class="h-6 w-6" />
          </button>

          <!-- Profile dropdown -->
          <div class="hidden lg:block lg:h-6 lg:w-px lg:bg-gray-200"></div>
          <UserMenu />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { Bars3Icon, BellIcon } from '@heroicons/vue/24/outline'
import UserMenu from './UserMenu.vue'

const route = useRoute()

defineEmits<{
  'toggle-sidebar': []
}>()

const pageTitle = computed(() => {
  const routeNames: Record<string, string> = {
    '/dashboard': 'Dashboard',
    '/workflows': 'Workflows',
    '/tokens': 'API Tokens',
    '/analytics': 'Analytics',
    '/settings': 'Settings'
  }
  
  // Check for exact match first
  if (routeNames[route.path]) {
    return routeNames[route.path]
  }
  
  // Check for partial matches (for detail pages)
  for (const [path, title] of Object.entries(routeNames)) {
    if (route.path.startsWith(path + '/')) {
      return title
    }
  }
  
  return 'Workflow SaaS'
})
</script>