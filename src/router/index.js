import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/modules/user'

const routes = [
  {
    path: '/',
    redirect: '/gallery'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { public: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: { public: true }
  },
  {
    path: '/gallery',
    name: 'Gallery',
    component: () => import('@/views/artwork/ArtworkGalleryView.vue')
  },
  {
    path: '/artwork/:id',
    name: 'ArtworkDetail',
    component: () => import('@/views/artwork/ArtworkDetailView.vue')
  },
  {
    path: '/upload',
    name: 'Upload',
    // 修复：ArtworkUpload.vue → ArtworkUploadView.vue
    component: () => import('@/views/artwork/ArtworkUploadView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/prompt',
    name: 'PromptGenerator',
    component: () => import('@/views/prompt/PromptGeneratorView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/ai-generate',
    name: 'AiGenerate',
    component: () => import('@/views/ai/AiGenerateView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/user',
    name: 'UserCenter',
    component: () => import('@/views/user/UserCenterView.vue'),
    meta: { requiresAuth: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const token = localStorage.getItem('token')
  
  // 如果访问登录页但已登录，跳转到首页
  if (to.meta.public && token) {
    next('/gallery')
    return
  }
  
  // 如果页面需要登录但未登录，跳转到登录页
  if (to.meta.requiresAuth && !token) {
    next('/login')
    return
  }
  
  next()
})

export default router