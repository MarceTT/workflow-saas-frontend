<template>
  <ul role="list" class="flex flex-1 flex-col gap-y-7">
    <li>
      <ul role="list" class="-mx-2 space-y-1">
        <li v-for="item in navigation" :key="item.name">
          <router-link
            :to="item.href"
            :class="[
              isCurrentRoute(item.href)
                ? 'bg-gray-50 text-primary-600'
                : 'text-gray-700 hover:text-primary-600 hover:bg-gray-50',
              'group flex gap-x-3 rounded-md p-2 text-sm leading-6 font-semibold'
            ]"
          >
            <component
              :is="item.icon"
              :class="[
                isCurrentRoute(item.href) ? 'text-primary-600' : 'text-gray-400 group-hover:text-primary-600',
                'h-6 w-6 shrink-0'
              ]"
            />
            {{ item.name }}
            <span
              v-if="item.count"
              class="ml-auto w-9 min-w-max whitespace-nowrap rounded-full bg-gray-100 px-2.5 py-0.5 text-center text-xs font-medium leading-5 text-gray-600"
            >
              {{ item.count }}
            </span>
          </router-link>
        </li>
      </ul>
    </li>
    
    <!-- User section at bottom -->
    <li class="mt-auto">
      <div class="border-t border-gray-200 pt-6">
        <UserMenu />
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  HomeIcon,
  CogIcon,
  KeyIcon,
  ChartBarIcon,
  DocumentIcon
} from '@heroicons/vue/24/outline'
import { useWorkflowsStore } from '@/stores/workflows'
import UserMenu from './UserMenu.vue'

const route = useRoute()
const workflowsStore = useWorkflowsStore()

const navigation = computed(() => [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: HomeIcon,
    count: null
  },
  {
    name: 'Workflows',
    href: '/workflows',
    icon: DocumentIcon,
    count: workflowsStore.totalWorkflows > 0 ? workflowsStore.totalWorkflows : null
  },
  {
    name: 'API Tokens',
    href: '/tokens',
    icon: KeyIcon,
    count: null
  },
  {
    name: 'Analytics',
    href: '/analytics',
    icon: ChartBarIcon,
    count: null
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: CogIcon,
    count: null
  }
])

const isCurrentRoute = (href: string) => {
  return route.path === href || route.path.startsWith(href + '/')
}
</script>