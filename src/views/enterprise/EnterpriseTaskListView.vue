<template>
  <div class="enterprise-task-list">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <el-row :gutter="20">
          <el-col :span="24">
            <el-card shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>我的企业任务</span>
                  <el-button type="primary" @click="goToCreate">
                    <el-icon><Plus /></el-icon> 创建新任务
                  </el-button>
                </div>
              </template>
              
              <el-tabs v-model="activeTab" @tab-change="handleTabChange">
                <el-tab-pane label="全部任务" name="all"></el-tab-pane>
                <el-tab-pane label="草稿" name="draft"></el-tab-pane>
                <el-tab-pane label="审核中" name="auditing"></el-tab-pane>
                <el-tab-pane label="已发布" name="published"></el-tab-pane>
                <el-tab-pane label="进行中" name="in-progress"></el-tab-pane>
                <el-tab-pane label="已完成" name="completed"></el-tab-pane>
                <el-tab-pane label="已取消" name="cancelled"></el-tab-pane>
              </el-tabs>
              
              <el-table :data="taskList" v-loading="loading" style="width: 100%">
                <el-table-column prop="id" label="ID" width="80" />
                <el-table-column prop="title" label="任务标题" min-width="200">
                  <template #default="{ row }">
                    <router-link :to="`/enterprise/task/${row.id}`" class="task-title">
                      {{ row.title }}
                    </router-link>
                  </template>
                </el-table-column>
                <el-table-column prop="totalBudget" label="预算" width="120">
                  <template #default="{ row }">
                    <el-tag type="warning">{{ row.totalBudget }} 积分</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="taskType" label="类型" width="100">
                  <template #default="{ row }">
                    <el-tag :type="getTaskTypeTag(row.taskType)">
                      {{ getTaskTypeText(row.taskType) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="status" label="状态" width="100">
                  <template #default="{ row }">
                    <el-tag :type="getStatusTag(row.status)">
                      {{ getStatusText(row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="currentParticipants" label="参与人数" width="100">
                  <template #default="{ row }">
                    {{ row.currentParticipants }}/{{ row.participantLimit || '不限' }}
                  </template>
                </el-table-column>
                <el-table-column prop="deadline" label="截止时间" width="180">
                  <template #default="{ row }">
                    {{ formatDate(row.deadline) }}
                  </template>
                </el-table-column>
                <el-table-column prop="createdAt" label="创建时间" width="180">
                  <template #default="{ row }">
                    {{ formatDate(row.createdAt) }}
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="200" fixed="right">
                  <template #default="{ row }">
                    <el-button-group>
                      <el-button size="small" @click="viewDetail(row.id)">
                        查看
                      </el-button>
                      <el-button 
                        size="small" 
                        type="primary" 
                        v-if="row.status === 0"
                        @click="editTask(row.id)"
                      >
                        编辑
                      </el-button>
                      <el-button 
                        size="small" 
                        type="success" 
                        v-if="row.status === 0"
                        @click="submitForAudit(row.id)"
                      >
                        提交审核
                      </el-button>
                      <el-button 
                        size="small" 
                        type="warning" 
                        v-if="row.status === 1"
                        @click="handleCancelTask(row.id)"
                      >
                        取消
                      </el-button>
                    </el-button-group>
                  </template>
                </el-table-column>
              </el-table>
              
              <div class="pagination-container">
                <el-pagination
                  v-model:current-page="currentPage"
                  v-model:page-size="pageSize"
                  :page-sizes="[10, 20, 30, 50]"
                  :total="total"
                  layout="total, sizes, prev, pager, next, jumper"
                  @size-change="handleSizeChange"
                  @current-change="handleCurrentChange"
                />
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 统计卡片 -->
        <el-row :gutter="20" class="statistics-row">
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <template #header>
                <span>总任务数</span>
              </template>
              <div class="stat-value">{{ statistics.totalTasks || 0 }}</div>
              <div class="stat-label">个任务</div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <template #header>
                <span>已发布任务</span>
              </template>
              <div class="stat-value">{{ statistics.publishedTasks || 0 }}</div>
              <div class="stat-label">个任务</div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <template #header>
                <span>总预算</span>
              </template>
              <div class="stat-value">{{ statistics.totalBudget || 0 }}</div>
              <div class="stat-label">积分</div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <template #header>
                <span>参与创作者</span>
              </template>
              <div class="stat-value">{{ statistics.totalParticipants || 0 }}</div>
              <div class="stat-label">人</div>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import NavBar from '@/components/layout/NavBar.vue'
import { getMyEnterpriseTasks, cancelTask as apiCancelTask, submitTaskForAudit, getTaskStatistics } from '@/api/enterpriseTask'

const router = useRouter()

// 响应式数据
const activeTab = ref('all')
const loading = ref(false)
const taskList = ref([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const statistics = ref({})

// 状态映射
const statusMap = {
  0: { text: '草稿', type: 'info' },
  1: { text: '审核中', type: 'warning' },
  2: { text: '已发布', type: 'success' },
  3: { text: '进行中', type: 'primary' },
  4: { text: '已完成', type: '' },
  5: { text: '已取消', type: 'danger' }
}

const taskTypeMap = {
  1: { text: '单次任务', type: 'primary' },
  2: { text: '长期合作', type: 'success' },
  3: { text: '竞赛任务', type: 'warning' }
}

// 方法
const fetchTasks = async () => {
  loading.value = true
  try {
    const params = {
      current: currentPage.value,
      size: pageSize.value
    }
    
    // 根据标签过滤
    if (activeTab.value !== 'all') {
      // 这里可以根据实际API调整过滤逻辑
      // params.status = getStatusByTab(activeTab.value)
    }
    
    const response = await getMyEnterpriseTasks(params)
    taskList.value = response.data?.records || []
    total.value = response.data?.total || 0
  } catch (error) {
    console.error('获取任务列表失败', error)
    ElMessage.error('获取任务列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  try {
    const response = await getTaskStatistics()
    statistics.value = response.data || {}
  } catch (error) {
    console.error('获取统计信息失败', error)
  }
}

const getStatusText = (status) => {
  return statusMap[status]?.text || '未知'
}

const getStatusTag = (status) => {
  return statusMap[status]?.type || 'info'
}

const getTaskTypeText = (type) => {
  return taskTypeMap[type]?.text || '未知'
}

const getTaskTypeTag = (type) => {
  return taskTypeMap[type]?.type || 'info'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

const goToCreate = () => {
  router.push('/enterprise/task/create')
}

const viewDetail = (taskId) => {
  router.push(`/enterprise/task/${taskId}`)
}

const editTask = (taskId) => {
  router.push(`/enterprise/task/edit/${taskId}`)
}

const submitForAudit = async (taskId) => {
  try {
    await ElMessageBox.confirm('确定要提交审核吗？提交后任务将进入审核流程。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await submitTaskForAudit(taskId)
    ElMessage.success('已提交审核')
    fetchTasks()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('提交审核失败', error)
      ElMessage.error('提交审核失败')
    }
  }
}

const handleCancelTask = async (taskId) => {
  try {
    await ElMessageBox.confirm('确定要取消这个任务吗？取消后不可恢复。', '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    })
    
    await apiCancelTask(taskId)
    ElMessage.success('任务已取消')
    fetchTasks()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消任务失败', error)
      ElMessage.error('取消任务失败')
    }
  }
}

const handleTabChange = () => {
  currentPage.value = 1
  fetchTasks()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  fetchTasks()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchTasks()
}

// 生命周期
onMounted(() => {
  fetchTasks()
  fetchStatistics()
})

// 监听分页变化
watch([currentPage, pageSize], () => {
  fetchTasks()
})
</script>

<style scoped>
.enterprise-task-list {
  min-height: 100vh;
  background: #f5f7fa;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.task-title {
  color: #409eff;
  text-decoration: none;
}

.task-title:hover {
  text-decoration: underline;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.statistics-row {
  margin-top: 20px;
}

.stat-card {
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
  margin: 10px 0;
}

.stat-label {
  color: #909399;
  font-size: 14px;
}
</style>