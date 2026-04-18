<template>
  <el-card class="task-card" shadow="hover" :body-style="{ padding: '0' }">
    <!-- 封面图片 -->
    <div class="task-cover" @click="viewDetail">
      <img 
        v-if="task.coverImageUrl" 
        :src="task.coverImageUrl" 
        :alt="task.title"
        class="cover-image"
      />
      <div v-else class="cover-placeholder">
        <el-icon><Picture /></el-icon>
        <span>暂无封面</span>
      </div>
      <div class="task-badge" :class="getTaskTypeClass(task.taskType)">
        {{ getTaskTypeText(task.taskType) }}
      </div>
      <div class="budget-badge">
        <el-icon><Coin /></el-icon>
        {{ task.totalBudget }} 积分
      </div>
    </div>
    
    <!-- 任务内容 -->
    <div class="task-content">
      <div class="task-header" @click="viewDetail">
        <h3 class="task-title" :title="task.title">{{ task.title }}</h3>
        <p class="task-description">{{ truncateDescription(task.description) }}</p>
      </div>
      
      <!-- 任务信息 -->
      <div class="task-info">
        <div class="info-item">
          <el-icon><User /></el-icon>
          <span>{{ task.currentParticipants }}/{{ task.participantLimit || '不限' }}</span>
        </div>
        <div class="info-item">
          <el-icon><Clock /></el-icon>
          <span>{{ formatDeadline(task.deadline) }}</span>
        </div>
        <div class="info-item">
          <el-icon><Calendar /></el-icon>
          <span>{{ formatDate(task.createdAt) }}</span>
        </div>
      </div>
      
      <!-- 标签 -->
      <div class="task-tags" v-if="task.tags && task.tags.length > 0">
        <el-tag
          v-for="tag in task.tags.slice(0, 3)"
          :key="tag"
          size="small"
          class="tag-item"
        >
          {{ tag }}
        </el-tag>
        <span v-if="task.tags.length > 3" class="more-tags">+{{ task.tags.length - 3 }}</span>
      </div>
      
      <!-- 操作按钮 -->
      <div class="task-actions">
        <el-button type="primary" size="small" @click="viewDetail" class="view-btn">
          查看详情
        </el-button>
        <el-button 
          v-if="isLoggedIn" 
          type="success" 
          size="small" 
          @click="applyTask"
          :disabled="isParticipantLimitReached"
        >
          {{ isParticipantLimitReached ? '已满员' : '立即申请' }}
        </el-button>
      </div>
    </div>
  </el-card>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { ElMessage } from 'element-plus'
import { Picture, Coin, User, Clock, Calendar } from '@element-plus/icons-vue'

const props = defineProps({
  task: {
    type: Object,
    required: true
  }
})

const router = useRouter()
const userStore = useUserStore()

// 计算属性
const isLoggedIn = computed(() => userStore.isLoggedIn)
const isParticipantLimitReached = computed(() => {
  if (!props.task.participantLimit) return false
  return props.task.currentParticipants >= props.task.participantLimit
})

// 方法
const getTaskTypeText = (type) => {
  const typeMap = {
    1: '单次任务',
    2: '长期合作',
    3: '竞赛任务'
  }
  return typeMap[type] || '未知类型'
}

const getTaskTypeClass = (type) => {
  const classMap = {
    1: 'type-single',
    2: 'type-longterm',
    3: 'type-competition'
  }
  return classMap[type] || 'type-single'
}

const truncateDescription = (description) => {
  if (!description) return '暂无描述'
  if (description.length > 80) {
    return description.substring(0, 80) + '...'
  }
  return description
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN')
}

const formatDeadline = (deadline) => {
  if (!deadline) return '长期有效'
  
  const now = new Date()
  const deadlineDate = new Date(deadline)
  const diffDays = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24))
  
  if (diffDays < 0) return '已截止'
  if (diffDays === 0) return '今天截止'
  if (diffDays === 1) return '明天截止'
  if (diffDays <= 7) return `${diffDays}天后截止`
  
  return deadlineDate.toLocaleDateString('zh-CN')
}

const viewDetail = () => {
  router.push(`/task-market/${props.task.id}`)
}

const applyTask = () => {
  if (!isLoggedIn.value) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  if (isParticipantLimitReached.value) {
    ElMessage.warning('该任务参与人数已满')
    return
  }
  
  // 跳转到申请页面
  router.push(`/task-market/${props.task.id}/apply`)
}
</script>

<style scoped>
.task-card {
  height: 100%;
  transition: transform 0.3s ease;
  cursor: pointer;
}

.task-card:hover {
  transform: translateY(-5px);
}

.task-cover {
  position: relative;
  height: 160px;
  overflow: hidden;
  cursor: pointer;
}

.cover-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.task-card:hover .cover-image {
  transform: scale(1.05);
}

.cover-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: #f5f7fa;
  color: #909399;
}

.cover-placeholder .el-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.task-badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: white;
  font-weight: bold;
}

.type-single {
  background: linear-gradient(135deg, #409eff, #337ecc);
}

.type-longterm {
  background: linear-gradient(135deg, #67c23a, #529b2e);
}

.type-competition {
  background: linear-gradient(135deg, #e6a23c, #b8822a);
}

.budget-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  padding: 4px 8px;
  border-radius: 4px;
  background: rgba(255, 193, 7, 0.9);
  color: #333;
  font-size: 12px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 4px;
}

.task-content {
  padding: 16px;
}

.task-header {
  margin-bottom: 12px;
  cursor: pointer;
}

.task-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.task-description {
  margin: 0;
  font-size: 14px;
  color: #606266;
  line-height: 1.5;
  height: 42px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.task-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #909399;
}

.info-item .el-icon {
  font-size: 14px;
}

.task-tags {
  margin-bottom: 12px;
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}

.tag-item {
  margin-right: 4px;
  margin-bottom: 4px;
}

.more-tags {
  font-size: 12px;
  color: #909399;
  align-self: center;
}

.task-actions {
  display: flex;
  justify-content: space-between;
  gap: 8px;
}

.view-btn {
  flex: 1;
}
</style>