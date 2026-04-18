import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { ElMessage } from 'element-plus'  // 修复：补充导入

const routes = [
  // ==================== Phase 1 已有路由 ====================
  {
    path: '/',
    name: 'Home',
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
    path: '/prompt',
    name: 'Prompt',
    component: () => import('@/views/prompt/PromptGeneratorView.vue')
  },
  {
    path: '/ai-generate',
    name: 'AiGenerate',
    component: () => import('@/views/ai/AiGenerateView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/upload',
    name: 'Upload',
    component: () => import('@/views/artwork/ArtworkUploadView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/user',
    name: 'User',
    component: () => import('@/views/user/UserCenterView.vue'),
    meta: { requiresAuth: true }
  },
  
  // ==================== Phase 2 新增路由 ====================
  
  // 积分中心
  {
    path: '/point-center',
    name: 'PointCenter',
    component: () => import('@/views/point/PointCenterView.vue'),
    meta: { requiresAuth: true }
  },
  
  // 风格包市场（公开访问）
  {
    path: '/market',
    name: 'StylePackageMarket',
    component: () => import('@/views/style/StylePackageMarketView.vue')  // 修正：views/style/
  },
  {
    path: '/market/package/:id',
    name: 'StylePackageDetail',
    component: () => import('@/views/style/StylePackageDetailView.vue')  // 修正：views/style/
  },
  
  // 我的风格包管理（需登录）
  {
    path: '/my-packages',
    name: 'MyPackages',
    component: () => import('@/views/style/StylePackageManagerView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/package-create',
    name: 'PackageCreate',
    component: () => import('@/views/style/StylePackageCreateView.vue'),
    meta: { requiresAuth: true }
  },
  
  // Prompt 历史（需登录）
  {
    path: '/prompt-history',
    name: 'PromptHistory',
    component: () => import('@/views/prompt/PromptHistoryView.vue'),
    meta: { requiresAuth: true }
  },
  
  // 用户画像/偏好设置（Phase 2 预留，可选）
  {
    path: '/user-preferences',
    name: 'UserPreferences',
    component: () => import('@/views/user/UserProfileView.vue'),
    meta: { requiresAuth: true }
  },
  
  // ==================== Phase 3 新增路由 ====================
  
  // 企业任务管理
  {
    path: '/enterprise/tasks',
    name: 'EnterpriseTasks',
    component: () => import('@/views/enterprise/EnterpriseTaskListView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/enterprise/task/create',
    name: 'EnterpriseTaskCreate',
    component: () => import('@/views/enterprise/EnterpriseTaskCreateView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/enterprise/task/edit/:id',
    name: 'EnterpriseTaskEdit',
    component: () => import('@/views/enterprise/EnterpriseTaskEditView.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/enterprise/task/:id',
    name: 'EnterpriseTaskDetail',
    component: () => import('@/views/task/TaskMarketDetailView.vue'), // 使用任务市场详情页面
    meta: { requiresAuth: true }
  },
  
  // 任务市场（创作者视角）
  {
    path: '/task-market',
    name: 'TaskMarket',
    component: () => import('@/views/task/TaskMarketView.vue')
  },
  {
    path: '/task-market/:id',
    name: 'TaskMarketDetail',
    component: () => import('@/views/task/TaskMarketDetailView.vue')
  },
  
  // 审核后台（管理员）
  {
    path: '/admin/audit',
    name: 'AuditDashboard',
    component: () => import('@/views/admin/AuditDashboardView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/audit/:id',
    name: 'AuditDetail',
    component: () => import('@/views/admin/AuditDetailView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  
  // 数据仪表盘（管理员）
  {
    path: '/admin/dashboard',
    name: 'AdminDashboard',
    component: () => import('@/views/admin/AdminDashboardView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/admin/statistics',
    name: 'AdminStatistics',
    component: () => import('@/views/admin/AdminStatisticsView.vue'),
    meta: { requiresAuth: true, requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 导航守卫
router.beforeEach(async (to, from, next) => {
  const userStore = useUserStore()
  
  // 检查是否需要登录
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    ElMessage.warning('请先登录')
    next('/login')
    return
  }
  
  // 检查管理员权限
  if (to.meta.requiresAdmin) {
    // 确保用户信息已加载
    if (!userStore.userInfo.id) {
      try {
        await userStore.fetchUserInfo()
      } catch (error) {
        ElMessage.error('获取用户信息失败')
        next('/login')
        return
      }
    }
    
    // 这里需要根据实际业务判断用户是否为管理员
    // 暂时简化：检查用户角色或特定字段
    const isAdmin = userStore.userInfo.role === 2 || userStore.userInfo.role === '2'
    if (!isAdmin) {
      ElMessage.error('无权限访问管理员页面')
      next('/gallery')
      return
    }
  }
  
  // 已登录用户访问登录/注册页，重定向到首页
  if (to.meta.public && userStore.isLoggedIn) {
    if (to.path === '/login' || to.path === '/register') {
      next('/gallery')
      return
    }
  }
  
  next()
})

export default router