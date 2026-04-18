<template>
  <div class="admin-dashboard">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <!-- 欢迎区域 -->
        <el-card shadow="hover" class="welcome-card">
          <div class="welcome-content">
            <div class="welcome-text">
              <h1>管理员控制台</h1>
              <p>欢迎回来，{{ userStore.displayName }}！</p>
              <p class="welcome-subtitle">这里是平台管理中心，您可以管理用户、内容、审核和系统配置。</p>
            </div>
            <div class="welcome-stats">
              <div class="stat-item">
                <div class="stat-value">{{ statistics.totalUsers || 0 }}</div>
                <div class="stat-label">总用户</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ statistics.todayActiveUsers || 0 }}</div>
                <div class="stat-label">今日活跃</div>
              </div>
              <div class="stat-item">
                <div class="stat-value">{{ statistics.pendingAudits || 0 }}</div>
                <div class="stat-label">待审核</div>
              </div>
            </div>
          </div>
        </el-card>
        
        <!-- 快速操作 -->
        <el-row :gutter="20" class="quick-actions-row">
          <el-col :span="6">
            <el-card shadow="hover" class="action-card" @click="goToAudit">
              <div class="action-icon audit">
                <el-icon><DocumentChecked /></el-icon>
              </div>
              <div class="action-title">内容审核</div>
              <div class="action-desc">审核待处理的内容</div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="action-card" @click="goToUserManagement">
              <div class="action-icon user">
                <el-icon><User /></el-icon>
              </div>
              <div class="action-title">用户管理</div>
              <div class="action-desc">管理用户账户</div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="action-card" @click="goToContentManagement">
              <div class="action-icon content">
                <el-icon><Files /></el-icon>
              </div>
              <div class="action-title">内容管理</div>
              <div class="action-desc">管理平台内容</div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="action-card" @click="goToSystemConfig">
              <div class="action-icon system">
                <el-icon><Setting /></el-icon>
              </div>
              <div class="action-title">系统配置</div>
              <div class="action-desc">配置系统参数</div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 数据统计 -->
        <el-row :gutter="20" class="statistics-row">
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <template #header>
                <span>用户增长趋势</span>
              </template>
              <div class="chart-container">
                <!-- 这里可以放置图表组件 -->
                <div class="chart-placeholder">
                  <el-icon><TrendCharts /></el-icon>
                  <p>用户增长图表</p>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <template #header>
                <span>内容分布</span>
              </template>
              <div class="chart-container">
                <!-- 这里可以放置图表组件 -->
                <div class="chart-placeholder">
                  <el-icon><PieChart /></el-icon>
                  <p>内容分布图表</p>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 待办事项 -->
        <el-row :gutter="20">
          <el-col :span="12">
            <el-card shadow="hover" class="todo-card">
              <template #header>
                <div class="todo-header">
                  <span>待审核内容</span>
                  <el-button type="primary" size="small" @click="goToAudit">
                    前往审核
                  </el-button>
                </div>
              </template>
              
              <el-table :data="pendingAudits" v-loading="loadingAudits">
                <el-table-column prop="id" label="ID" width="80" />
                <el-table-column prop="contentType" label="类型" width="100">
                  <template #default="{ row }">
                    <el-tag size="small">{{ getContentTypeText(row.contentType) }}</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="title" label="标题" min-width="150">
                  <template #default="{ row }">
                    <div class="content-title">{{ row.title || '无标题' }}</div>
                  </template>
                </el-table-column>
                <el-table-column prop="submitter" label="提交者" width="120" />
                <el-table-column prop="submitTime" label="提交时间" width="180">
                  <template #default="{ row }">
                    {{ formatDate(row.submitTime) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="120" fixed="right">
                  <template #default="{ row }">
                    <el-button size="small" @click="reviewAudit(row.id)">
                      审核
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
              
              <div class="empty-state" v-if="pendingAudits.length === 0 && !loadingAudits">
                <el-empty description="暂无待审核内容" />
              </div>
            </el-card>
          </el-col>
          
          <el-col :span="12">
            <el-card shadow="hover" class="recent-card">
              <template #header>
                <span>最近操作日志</span>
              </template>
              
              <div class="log-list">
                <div v-for="log in recentLogs" :key="log.id" class="log-item">
                  <div class="log-header">
                    <span class="log-operator">{{ log.operator }}</span>
                    <span class="log-time">{{ formatTimeAgo(log.operationTime) }}</span>
                  </div>
                  <div class="log-content">
                    {{ log.operation }}
                  </div>
                  <div class="log-details">
                    <el-tag size="small" :type="getLogTypeTag(log.operationType)">
                      {{ getLogTypeText(log.operationType) }}
                    </el-tag>
                    <span class="log-target">{{ log.target }}</span>
                  </div>
                </div>
                
                <div class="empty-state" v-if="recentLogs.length === 0">
                  <el-empty description="暂无操作日志" />
                </div>
              </div>
              
              <div class="view-all">
                <el-button type="text" @click="goToOperationLogs">
                  查看全部日志
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 系统状态 -->
        <el-card shadow="hover" class="system-status-card">
          <template #header>
            <span>系统状态</span>
          </template>
          
          <el-row :gutter="20">
            <el-col :span="6">
              <div class="status-item">
                <div class="status-label">数据库状态</div>
                <div class="status-value">
                  <el-tag type="success" size="small">正常</el-tag>
                </div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="status-item">
                <div class="status-label">Redis状态</div>
                <div class="status-value">
                  <el-tag type="success" size="small">正常</el-tag>
                </div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="status-item">
                <div class="status-label">API响应</div>
                <div class="status-value">
                  <el-tag type="success" size="small">{{ systemStatus.apiResponseTime || '0' }}ms</el-tag>
                </div>
              </div>
            </el-col>
            <el-col :span="6">
              <div class="status-item">
                <div class="status-label">系统负载</div>
                <div class="status-value">
                  <el-tag :type="getLoadTag(systemStatus.systemLoad)" size="small">
                    {{ systemStatus.systemLoad || '0' }}%
                  </el-tag>
                </div>
              </div>
            </el-col>
          </el-row>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { 
  DocumentChecked, 
  User, 
  Files, 
  Setting,
  TrendCharts,
  PieChart
} from '@element-plus/icons-vue'
import NavBar from '@/components/layout/NavBar.vue'
import { getPlatformStatistics } from '@/api/admin'
import { getPendingAudits } from '@/api/audit'

const router = useRouter()
const userStore = useUserStore()

// 响应式数据
const statistics = ref({})
const pendingAudits = ref([])
const recentLogs = ref([])
const systemStatus = ref({})
const loadingAudits = ref(false)

// 获取统计数据
const fetchStatistics = async () => {
  try {
    const response = await getPlatformStatistics()
    statistics.value = response.data || {}
  } catch (error) {
    console.error('获取统计数据失败', error)
  }
}

// 获取待审核内容
const fetchPendingAudits = async () => {
  loadingAudits.value = true
  try {
    const response = await getPendingAudits({ size: 5 })
    pendingAudits.value = response.data?.records || []
  } catch (error) {
    console.error('获取待审核内容失败', error)
  } finally {
    loadingAudits.value = false
  }
}

// 获取最近日志（模拟数据）
const fetchRecentLogs = async () => {
  // 这里应该是API调用，暂时使用模拟数据
  recentLogs.value = [
    {
      id: 1,
      operator: '管理员',
      operation: '审核通过用户上传的作品',
      operationType: 'audit',
      target: '作品ID: 123',
      operationTime: new Date(Date.now() - 5 * 60 * 1000).toISOString()
    },
    {
      id: 2,
      operator: '系统',
      operation: '自动清理过期缓存',
      operationType: 'system',
      target: '缓存清理',
      operationTime: new Date(Date.now() - 30 * 60 * 1000).toISOString()
    },
    {
      id: 3,
      operator: '管理员',
      operation: '封禁违规用户',
      operationType: 'user',
      target: '用户ID: 456',
      operationTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    }
  ]
}

// 获取系统状态（模拟数据）
const fetchSystemStatus = async () => {
  // 这里应该是API调用，暂时使用模拟数据
  systemStatus.value = {
    apiResponseTime: 45,
    systemLoad: 28,
    databaseStatus: 'normal',
    redisStatus: 'normal'
  }
}

// 工具方法
const getContentTypeText = (type) => {
  const typeMap = {
    'artwork': '艺术作品',
    'task': '企业任务',
    'comment': '评论',
    'user': '用户资料'
  }
  return typeMap[type] || type
}

const getLogTypeText = (type) => {
  const typeMap = {
    'audit': '审核',
    'user': '用户管理',
    'content': '内容管理',
    'system': '系统操作'
  }
  return typeMap[type] || type
}

const getLogTypeTag = (type) => {
  const tagMap = {
    'audit': 'primary',
    'user': 'success',
    'content': 'warning',
    'system': 'info'
  }
  return tagMap[type] || 'info'
}

const getLoadTag = (load) => {
  if (load < 50) return 'success'
  if (load < 80) return 'warning'
  return 'danger'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

const formatTimeAgo = (dateString) => {
  if (!dateString) return '-'
  
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / (1000 * 60))
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
  if (diffMins < 1) return '刚刚'
  if (diffMins < 60) return `${diffMins}分钟前`
  if (diffHours < 24) return `${diffHours}小时前`
  return `${diffDays}天前`
}

// 导航方法
const goToAudit = () => {
  router.push('/admin/audit')
}

const goToUserManagement = () => {
  // 这里应该跳转到用户管理页面
  ElMessage.info('用户管理功能开发中')
}

const goToContentManagement = () => {
  // 这里应该跳转到内容管理页面
  ElMessage.info('内容管理功能开发中')
}

const goToSystemConfig = () => {
  // 这里应该跳转到系统配置页面
  ElMessage.info('系统配置功能开发中')
}

const goToOperationLogs = () => {
  // 这里应该跳转到操作日志页面
  ElMessage.info('操作日志功能开发中')
}

const reviewAudit = (auditId) => {
  router.push(`/admin/audit/${auditId}`)
}

// 生命周期
onMounted(() => {
  fetchStatistics()
  fetchPendingAudits()
  fetchRecentLogs()
  fetchSystemStatus()
})
</script>

<style scoped>
.admin-dashboard {
  min-height: 100vh;
  background: #f5f7fa;
}

.welcome-card {
  margin-bottom: 20px;
}

.welcome-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.welcome-text h1 {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #303133;
}

.welcome-text p {
  margin: 0;
  color: #606266;
}

.welcome-subtitle {
  margin-top: 8px !important;
  font-size: 14px;
  color: #909399;
}

.welcome-stats {
  display: flex;
  gap: 30px;
}

.stat-item {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.quick-actions-row {
  margin-bottom: 20px;
}

.action-card {
  cursor: pointer;
  transition: transform 0.3s ease;
  text-align: center;
  padding: 20px 0;
}

.action-card:hover {
  transform: translateY(-5px);
}

.action-icon {
  width: 60px;
  height: 60px;
  margin: 0 auto 12px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.action-icon.audit {
  background: linear-gradient(135deg, #409eff, #337ecc);
}

.action-icon.user {
  background: linear-gradient(135deg, #67c23a, #529b2e);
}

.action-icon.content {
  background: linear-gradient(135deg, #e6a23c, #b8822a);
}

.action-icon.system {
  background: linear-gradient(135deg, #909399, #6b7280);
}

.action-title {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 4px;
  color: #303133;
}

.action-desc {
  font-size: 12px;
  color: #909399;
}

.statistics-row {
  margin-bottom: 20px;
}

.chart-card {
  height: 300px;
}

.chart-container {
  height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  text-align: center;
  color: #909399;
}

.chart-placeholder .el-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.todo-card,
.recent-card {
  height: 400px;
  display: flex;
  flex-direction: column;
}

.todo-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.content-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.log-list {
  flex: 1;
  overflow-y: auto;
}

.log-item {
  padding: 12px 0;
  border-bottom: 1px solid #ebeef5;
}

.log-item:last-child {
  border-bottom: none;
}

.log-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
}

.log-operator {
  font-weight: 500;
  color: #303133;
}

.log-time {
  font-size: 12px;
  color: #909399;
}

.log-content {
  margin-bottom: 4px;
  color: #606266;
  line-height: 1.5;
}

.log-details {
  display: flex;
  align-items: center;
  gap: 8px;
}

.log-target {
  font-size: 12px;
  color: #909399;
}

.view-all {
  text-align: center;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.system-status-card {
  margin-top: 20px;
}

.status-item {
  text-align: center;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.status-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.status-value {
  font-size: 16px;
  font-weight: 500;
}

@media (max-width: 1200px) {
  .welcome-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
  
  .welcome-stats {
    width: 100%;
    justify-content: space-around;
  }
}

@media (max-width: 768px) {
  .quick-actions-row .el-col {
    margin-bottom: 20px;
  }
  
  .statistics-row .el-col {
    margin-bottom: 20px;
  }
  
  .welcome-stats {
    flex-direction: column;
    gap: 10px;
  }
}
</style>