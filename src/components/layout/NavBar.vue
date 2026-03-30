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
        <el-dropdown @command="handleCommand">
          <span class="user-info">
            <el-avatar :size="32" :src="userStore.userInfo?.avatarUrl || ''">
              <el-icon><User /></el-icon>
            </el-avatar>
            <span class="username">{{ userStore.userInfo?.nickname || userStore.username }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="profile">个人中心</el-dropdown-item>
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
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/modules/user'

const router = useRouter()
const userStore = useUserStore()

const handleCommand = (command) => {
  if (command === 'profile') {
    router.push('/user')
  } else if (command === 'logout') {
    userStore.clearToken()
    ElMessage.success('已退出登录')
    router.push('/login')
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
  gap: 10px;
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