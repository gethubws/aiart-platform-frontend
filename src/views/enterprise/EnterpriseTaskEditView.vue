<template>
  <div class="enterprise-task-edit">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <el-row :gutter="20">
          <el-col :span="16" :offset="4">
            <el-card shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>编辑企业任务</span>
                  <el-button @click="goBack">返回列表</el-button>
                </div>
              </template>
              
              <div class="loading-container" v-loading="loading">
                <div v-if="task">
                  <el-alert
                    title="编辑功能开发中"
                    type="info"
                    description="任务编辑功能正在开发中，目前请使用创建页面重新创建任务。"
                    show-icon
                    :closable="false"
                  />
                  
                  <div class="task-info">
                    <h3>当前任务信息</h3>
                    <el-descriptions :column="2" border>
                      <el-descriptions-item label="任务ID">{{ task.id }}</el-descriptions-item>
                      <el-descriptions-item label="任务标题">{{ task.title }}</el-descriptions-item>
                      <el-descriptions-item label="任务状态">
                        <el-tag :type="getStatusTag(task.status)">
                          {{ getStatusText(task.status) }}
                        </el-tag>
                      </el-descriptions-item>
                      <el-descriptions-item label="任务预算">{{ task.totalBudget }} 积分</el-descriptions-item>
                      <el-descriptions-item label="创建时间">{{ formatDate(task.createdAt) }}</el-descriptions-item>
                      <el-descriptions-item label="截止时间">{{ formatDate(task.deadline) }}</el-descriptions-item>
                    </el-descriptions>
                  </div>
                  
                  <div class="action-buttons">
                    <el-button type="primary" @click="goToCreateNew">
                      创建新任务
                    </el-button>
                    <el-button @click="viewTaskDetail">
                      查看任务详情
                    </el-button>
                  </div>
                </div>
                
                <div v-else class="empty-state">
                  <el-empty description="任务不存在或加载失败" />
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import NavBar from '@/components/layout/NavBar.vue'
import { getEnterpriseTaskDetail } from '@/api/enterpriseTask'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const task = ref(null)

// 状态映射
const statusMap = {
  0: { text: '草稿', type: 'info' },
  1: { text: '审核中', type: 'warning' },
  2: { text: '已发布', type: 'success' },
  3: { text: '进行中', type: 'primary' },
  4: { text: '已完成', type: '' },
  5: { text: '已取消', type: 'danger' }
}

const getStatusText = (status) => {
  return statusMap[status]?.text || '未知'
}

const getStatusTag = (status) => {
  return statusMap[status]?.type || 'info'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

const goBack = () => {
  router.push('/enterprise/tasks')
}

const goToCreateNew = () => {
  router.push('/enterprise/task/create')
}

const viewTaskDetail = () => {
  router.push(`/enterprise/task/${route.params.id}`)
}

// 获取任务详情
const fetchTaskDetail = async () => {
  loading.value = true
  try {
    const response = await getEnterpriseTaskDetail(route.params.id)
    task.value = response.data || null
  } catch (error) {
    console.error('获取任务详情失败', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchTaskDetail()
})
</script>

<style scoped>
.enterprise-task-edit {
  min-height: 100vh;
  background: #f5f7fa;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.loading-container {
  min-height: 300px;
}

.task-info {
  margin-top: 20px;
}

.task-info h3 {
  margin: 0 0 16px 0;
  font-size: 18px;
  color: #303133;
}

.action-buttons {
  margin-top: 20px;
  display: flex;
  gap: 12px;
}

.empty-state {
  padding: 40px 0;
}
</style>