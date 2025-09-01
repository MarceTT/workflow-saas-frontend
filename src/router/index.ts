import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Lazy load views for better performance
const LoginView = () => import('@/views/LoginView.vue')
const DashboardView = () => import('@/views/DashboardView.vue')
const WorkflowsView = () => import('@/views/WorkflowsView.vue')
const WorkflowDetailView = () => import('@/views/WorkflowDetailView.vue')
const TokensView = () => import('@/views/TokensView.vue')
const AppLayout = () => import('@/components/layout/AppLayout.vue')

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      redirect: '/dashboard'
    },
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: {
        requiresGuest: true,
        title: 'Sign In'
      }
    },
    {
      path: '/register',
      name: 'register',
      component: () => import('@/views/RegisterView.vue'),
      meta: {
        requiresGuest: true,
        title: 'Sign Up'
      }
    },
    {
      path: '/forgot-password',
      name: 'forgot-password',
      component: () => import('@/views/ForgotPasswordView.vue'),
      meta: {
        requiresGuest: true,
        title: 'Forgot Password'
      }
    },
    {
      path: '/auth/callback',
      name: 'auth-callback',
      component: () => import('@/views/AuthCallbackView.vue'),
      meta: {
        title: 'Authenticating...'
      }
    },
    {
      path: '/',
      component: AppLayout,
      meta: {
        requiresAuth: true
      },
      children: [
        {
          path: 'dashboard',
          name: 'dashboard',
          component: DashboardView,
          meta: {
            title: 'Dashboard'
          }
        },
        {
          path: 'workflows',
          name: 'workflows',
          component: WorkflowsView,
          meta: {
            title: 'Workflows'
          }
        },
        {
          path: 'workflows/create',
          name: 'workflows-create',
          component: () => import('@/views/WorkflowCreateView.vue'),
          meta: {
            title: 'Create Workflow'
          }
        },
        {
          path: 'workflows/:id',
          name: 'workflow-detail',
          component: WorkflowDetailView,
          meta: {
            title: 'Workflow Details'
          }
        },
        {
          path: 'workflows/:id/edit',
          name: 'workflow-edit',
          component: () => import('@/views/WorkflowEditView.vue'),
          meta: {
            title: 'Edit Workflow'
          }
        },
        {
          path: 'tokens',
          name: 'tokens',
          component: TokensView,
          meta: {
            title: 'API Tokens'
          }
        },
        {
          path: 'analytics',
          name: 'analytics',
          component: () => import('@/views/AnalyticsView.vue'),
          meta: {
            title: 'Analytics'
          }
        },
        {
          path: 'settings',
          name: 'settings',
          component: () => import('@/views/SettingsView.vue'),
          meta: {
            title: 'Settings'
          }
        },
        {
          path: 'profile',
          name: 'profile',
          component: () => import('@/views/ProfileView.vue'),
          meta: {
            title: 'Profile'
          }
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: {
        title: 'Page Not Found'
      }
    }
  ]
})

// Global navigation guards
router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  
  // Set page title
  document.title = to.meta.title ? `${to.meta.title} - Workflow SaaS` : 'Workflow SaaS'
  
  // Check authentication requirements
  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    // Redirect to login with return path
    next({
      name: 'login',
      query: { redirect: to.fullPath }
    })
    return
  }
  
  // Check guest-only routes (login, register, etc.)
  if (to.meta.requiresGuest && authStore.isAuthenticated) {
    next({ name: 'dashboard' })
    return
  }
  
  // If user is authenticated but trying to access root, redirect to dashboard
  if (to.path === '/' && authStore.isAuthenticated) {
    next({ name: 'dashboard' })
    return
  }
  
  next()
})

// Global after guards for analytics, etc.
router.afterEach((to) => {
  // You could add analytics tracking here
  console.log('Navigated to:', to.fullPath)
})

export default router