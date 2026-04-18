<template>
  <div class="nav-bar">
    <div class="logo" @click="$router.push('/')">
      <el-icon><PictureFilled /></el-icon>
      <span>AI Art Platform</span>
    </div>
    
    <div class="nav-menu">
      <el-menu mode="horizontal" :router="true" :default-active="$route.path">
        <el-menu-item index="/gallery">
          <el-icon><Picture /></el-icon>
          <span>画廊</span>
        </el-menu-item>
        <el-menu-item index="/market">
          <el-icon><ShoppingBag /></el-icon>
          <span>风格市场</span>
        </el-menu-item>
        <!-- Phase 3 新增：任务市场 -->
        <el-menu-item index="/task-market">
          <el-icon><Briefcase /></el-icon>
          <span>任务市场</span>
        </el-menu-item>
        <el-menu-item index="/prompt">
          <el-icon><MagicStick /></el-icon>
          <span>Prompt生成</span>
        </el-menu-item>
        <el-menu-item index="/ai-generate">
          <el-icon><VideoCamera /></el-icon>
          <span>AI绘画</span>
        </el-menu-item>
        <el-menu-item index="/upload" v-if="userStore.isLoggedIn">
          <el-icon><Upload /></el-icon>
          <span>上传作品</span>
        </el-menu-item>
      </el-menu>
    </div>
    
    <div class="user-section">
      <template v-if="userStore.isLoggedIn">
        <!-- Phase 2 新增：积分显示 -->
<div class="points-badge" @click="$router.push('/point-center')">
  <el-icon><Coin /></el-icon>
  <span class="points-text">{{ userStore.formattedPointBalance || 0 }}</span>
</div>
        
        <el-dropdown @command="handleCommand">
          <span class="user-info">
            <el-avatar :size="32" :src="userStore.userInfo?.avatarUrl || ''">
              <el-icon><User /></el-icon>
            </el-avatar>
            <span class="username">{{ userStore.displayName }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
              <el-dropdown-item command="my-packages">我的风格包</el-dropdown-item>
              <!-- Phase 3 新增：企业任务管理 -->
              <el-dropdown-item command="enterprise-tasks">企业任务管理</el-dropdown-item>
              <el-dropdown-item command="point-center">积分中心</el-dropdown-item>
              <el-dropdown-item command="prompt-history">Prompt历史</el-dropdown-item>
              <!-- Phase 3 新增：管理员入口 -->
              <el-dropdown-item 
                v-if="isAdmin" 
                command="admin-dashboard" 
                divided
              >
                管理员后台
              </el-dropdown-item>
              <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
      <template v-else>
        <el-button type="primary" @click="$router.push('/login')">登录</el-button>
        <el-button @click="$router.push('/register')">注册</el-button>
      </template>
    </div>
  </div>
</template>

<script setup>
import { onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/modules/user'
import { PictureFilled, Picture, MagicStick, VideoCamera, Upload, User, ArrowDown, ShoppingBag, Coin, Briefcase } from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()

// 计算属性：判断是否为管理员
const isAdmin = computed(() => {
  const userInfo = userStore.userInfo
  return userInfo.role === 'admin' || userInfo.isAdmin === true
})

// Phase 2 新增：页面加载时获取最新用户信息（含积分）
onMounted(() => {
  if (userStore.isLoggedIn) {
    userStore.fetchUserInfo()
  }
})

const handleCommand = (command) => {
  switch (command) {
    case 'profile':
      router.push('/user')
      break
    case 'my-packages':
      router.push('/my-packages')
      break
    case 'point-center':
      router.push('/point-center')
      break
    case 'prompt-history':
      router.push('/prompt-history')
      break
    // Phase 3 新增
    case 'enterprise-tasks':
      router.push('/enterprise/tasks')
      break
    case 'admin-dashboard':
      router.push('/admin/dashboard')
      break
    case 'logout':
      userStore.clearToken()
      ElMessage.success('已退出登录')
      router.push('/login')
      break
  }
}
</script>

<style scoped>
.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 60px;
  padding: 0 20px;
  background: #fff;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: bold;
  color: #409eff;
  cursor: pointer;
}

.nav-menu {
  flex: 1;
  margin: 0 40px;
}

.nav-menu :deep(.el-menu) {
  border-bottom: none;
}

.user-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* Phase 2 新增：积分徽标样式 */
.points-badge {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  border-radius: 12px;
  cursor: pointer;
  transition: transform 0.2s;
  color: #8b4513;
  font-weight: bold;
  font-size: 14px;
}

.points-badge:hover {
  transform: scale(1.05);
}

.points-text {
  min-width: 30px;
  text-align: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: background 0.3s;
}

.user-info:hover {
  background: #f5f7fa;
}

.username {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>