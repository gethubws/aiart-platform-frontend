<template>
  <div class="task-detail">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main v-loading="loading">
        <el-row :gutter="20">
          <!-- 左侧任务详情 -->
          <el-col :span="16">
            <el-card shadow="hover" class="task-main-card">
              <!-- 封面和基本信息 -->
              <div class="task-header">
                <div class="cover-section">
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
                </div>
                
                <div class="basic-info">
                  <div class="title-section">
                    <h1 class="task-title">{{ task.title }}</h1>
                    <div class="task-meta">
                      <el-tag :type="getTaskTypeTag(task.taskType)" class="type-tag">
                        {{ getTaskTypeText(task.taskType) }}
                      </el-tag>
                      <el-tag :type="getStatusTag(task.status)" class="status-tag">
                        {{ getStatusText(task.status) }}
                      </el-tag>
                      <span class="budget">
                        <el-icon><Coin /></el-icon>
                        <strong>{{ task.totalBudget }}</strong> 积分
                      </span>
                    </div>
                  </div>
                  
                  <div class="enterprise-info">
                    <el-avatar :size="40" :src="task.enterpriseAvatar || ''">
                      <el-icon><OfficeBuilding /></el-icon>
                    </el-avatar>
                    <div class="enterprise-details">
                      <div class="enterprise-name">{{ task.enterpriseName || '匿名企业' }}</div>
                      <div class="enterprise-rating">
                        <el-rate 
                          v-model="task.enterpriseRating" 
                          disabled 
                          show-score 
                          text-color="#ff9900" 
                          score-template="{value} 分"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- 任务描述 -->
              <div class="task-description-section">
                <h3>任务描述</h3>
                <div class="description-content">
                  {{ task.description }}
                </div>
              </div>
              
              <!-- 任务要求 -->
              <div class="task-requirements-section" v-if="task.requirements">
                <h3>任务要求</h3>
                <div class="requirements-content">
                  <el-descriptions :column="2" border>
                    <template v-for="(value, key) in parsedRequirements" :key="key">
                      <el-descriptions-item :label="formatKey(key)">
                        {{ value }}
                      </el-descriptions-item>
                    </template>
                  </el-descriptions>
                </div>
              </div>
              
              <!-- 参与信息 -->
              <div class="participation-section">
                <h3>参与信息</h3>
                <div class="participation-stats">
                  <el-row :gutter="20">
                    <el-col :span="6">
                      <div class="stat-item">
                        <div class="stat-label">当前参与</div>
                        <div class="stat-value">{{ task.currentParticipants }}</div>
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="stat-item">
                        <div class="stat-label">人数限制</div>
                        <div class="stat-value">{{ task.participantLimit || '不限' }}</div>
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="stat-item">
                        <div class="stat-label">截止时间</div>
                        <div class="stat-value">{{ formatDeadline(task.deadline) }}</div>
                      </div>
                    </el-col>
                    <el-col :span="6">
                      <div class="stat-item">
                        <div class="stat-label">创建时间</div>
                        <div class="stat-value">{{ formatDate(task.createdAt) }}</div>
                      </div>
                    </el-col>
                  </el-row>
                </div>
              </div>
              
              <!-- 标签 -->
              <div class="tags-section" v-if="task.tags && task.tags.length > 0">
                <h3>任务标签</h3>
                <div class="tags-list">
                  <el-tag
                    v-for="tag in task.tags"
                    :key="tag"
                    type="info"
                    size="large"
                    class="tag-item"
                  >
                    {{ tag }}
                  </el-tag>
                </div>
              </div>
            </el-card>
            
            <!-- 申请区域 -->
            <el-card shadow="hover" class="apply-card" v-if="showApplySection">
              <template #header>
                <span>申请任务</span>
              </template>
              
              <div class="apply-content">
                <div class="apply-status" v-if="hasApplied">
                  <el-alert
                    title="您已申请此任务"
                    type="success"
                    :closable="false"
                    show-icon
                  >
                    <template #default>
                      <p>申请状态：{{ getApplicationStatusText(userApplication.status) }}</p>
                      <p v-if="userApplication.applyMessage">申请说明：{{ userApplication.applyMessage }}</p>
                      <p v-if="userApplication.applyTime">申请时间：{{ formatDate(userApplication.applyTime) }}</p>
                    </template>
                  </el-alert>
                  
                  <div class="apply-actions" v-if="userApplication.status === 0">
                    <el-button type="warning" @click="handleCancelApplication">
                      取消申请
                    </el-button>
                  </div>
                </div>
                
                <div v-else>
                  <el-form 
                    ref="applyFormRef" 
                    :model="applyForm" 
                    :rules="applyRules"
                    label-position="top"
                  >
                    <el-form-item label="申请说明" prop="applyMessage">
                      <el-input
                        v-model="applyForm.applyMessage"
                        type="textarea"
                        :rows="4"
                        placeholder="请说明您为什么适合这个任务，以及您的相关经验"
                        maxlength="500"
                        show-word-limit
                      />
                    </el-form-item>
                    
                    <el-form-item label="作品集链接（可选）" prop="portfolioUrl">
                      <el-input
                        v-model="applyForm.portfolioUrl"
                        placeholder="请输入您的作品集链接"
                      />
                    </el-form-item>
                    
                    <el-form-item>
                      <el-button 
                        type="primary" 
                        @click="submitApplication"
                        :loading="applying"
                        :disabled="isParticipantLimitReached"
                      >
                        {{ isParticipantLimitReached ? '已满员' : '提交申请' }}
                      </el-button>
                      <el-button @click="resetApplyForm">重置</el-button>
                    </el-form-item>
                  </el-form>
                </div>
              </div>
            </el-card>
          </el-col>
          
          <!-- 右侧相关信息 -->
          <el-col :span="8">
            <!-- 企业其他任务 -->
            <el-card shadow="hover" class="related-tasks-card" v-if="relatedTasks.length > 0">
              <template #header>
                <span>该企业的其他任务</span>
              </template>
              <div class="related-tasks-list">
                <div 
                  v-for="relatedTask in relatedTasks" 
                  :key="relatedTask.id"
                  class="related-task-item"
                  @click="viewRelatedTask(relatedTask.id)"
                >
                  <div class="related-task-title">{{ relatedTask.title }}</div>
                  <div class="related-task-meta">
                    <span class="budget">{{ relatedTask.totalBudget }} 积分</span>
                    <span class="participants">{{ relatedTask.currentParticipants }}人参与</span>
                  </div>
                </div>
              </div>
            </el-card>
            
            <!-- 相似任务 -->
            <el-card shadow="hover" class="similar-tasks-card" v-if="similarTasks.length > 0">
              <template #header>
                <span>相似任务推荐</span>
              </template>
              <div class="similar-tasks-list">
                <div 
                  v-for="similarTask in similarTasks" 
                  :key="similarTask.id"
                  class="similar-task-item"
                  @click="viewRelatedTask(similarTask.id)"
                >
                  <div class="similar-task-title">{{ similarTask.title }}</div>
                  <div class="similar-task-meta">
                    <el-tag size="small" :type="getTaskTypeTag(similarTask.taskType)">
                      {{ getTaskTypeText(similarTask.taskType) }}
                    </el-tag>
                    <span class="budget">{{ similarTask.totalBudget }} 积分</span>
                  </div>
                </div>
              </div>
            </el-card>
            
            <!-- 操作指南 -->
            <el-card shadow="hover" class="guide-card">
              <template #header>
                <span>申请指南</span>
              </template>
              <div class="guide-content">
                <el-steps direction="vertical" :active="1">
                  <el-step title="查看任务" description="仔细阅读任务描述和要求" />
                  <el-step title="准备申请" description="准备您的作品集和申请说明" />
                  <el-step title="提交申请" description="等待企业审核您的申请" />
                  <el-step title="开始创作" description="申请通过后开始创作任务" />
                  <el-step title="提交作品" description="按时提交您的创作成果" />
                  <el-step title="获得报酬" description="作品通过审核后获得积分报酬" />
                </el-steps>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Picture, 
  Coin, 
  OfficeBuilding 
} from '@element-plus/icons-vue'
import NavBar from '@/components/layout/NavBar.vue'
import { useUserStore } from '@/store/modules/user'
import { 
  getEnterpriseTaskDetail, 
  getPublicTasks 
} from '@/api/enterpriseTask'
import { 
  applyForTask, 
  getMyApplications, 
  cancelApplication as apiCancelApplication 
} from '@/api/taskApplication'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

// 任务ID
const taskId = route.params.id

// 响应式数据
const loading = ref(false)
const task = ref({})
const relatedTasks = ref([])
const similarTasks = ref([])
const userApplication = ref(null)
const applying = ref(false)

// 申请表单
const applyFormRef = ref()
const applyForm = reactive({
  applyMessage: '',
  portfolioUrl: ''
})

// 表单验证规则
const applyRules = {
  applyMessage: [
    { required: true, message: '请输入申请说明', trigger: 'blur' },
    { min: 20, max: 500, message: '申请说明长度在20到500个字符', trigger: 'blur' }
  ],
  portfolioUrl: [
    { 
      validator: (rule, value, callback) => {
        if (value && !/^https?:\/\/.+/.test(value)) {
          callback(new Error('请输入有效的URL地址'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 计算属性
const isLoggedIn = computed(() => userStore.isLoggedIn)
const isParticipantLimitReached = computed(() => {
  if (!task.value.participantLimit) return false
  return task.value.currentParticipants >= task.value.participantLimit
})
const hasApplied = computed(() => !!userApplication.value)
const showApplySection = computed(() => {
  return isLoggedIn.value && task.value.status === 2 // 只有已发布的任务可以申请
})
const parsedRequirements = computed(() => {
  try {
    return JSON.parse(task.value.requirements || '{}')
  } catch {
    return {}
  }
})

// 状态映射
const statusMap = {
  0: { text: '草稿', type: 'info' },
  1: { text: '审核中', type: 'warning' },
  2: { text: '已发布', type: 'success' },
  3: { text: '进行中', type: 'primary' },
  4: { text: '已完成', type: '' },
  5: { text: '已取消', type: 'danger' }
}

const applicationStatusMap = {
  0: '待审核',
  1: '已通过',
  2: '已拒绝',
  3: '已取消'
}

const taskTypeMap = {
  1: { text: '单次任务', type: 'primary' },
  2: { text: '长期合作', type: 'success' },
  3: { text: '竞赛任务', type: 'warning' }
}

// 方法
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

const getApplicationStatusText = (status) => {
  return applicationStatusMap[status] || '未知'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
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

const formatKey = (key) => {
  const keyMap = {
    style: '风格要求',
    size: '尺寸要求',
    quantity: '数量要求',
    format: '文件格式',
    deadline: '内部截止',
    quality: '质量要求',
    reference: '参考素材'
  }
  return keyMap[key] || key
}

// 获取任务详情
const fetchTaskDetail = async () => {
  loading.value = true
  try {
    const response = await getEnterpriseTaskDetail(taskId)
    task.value = response.data || {}
    
    // 获取相关任务
    await fetchRelatedTasks()
    await fetchSimilarTasks()
    
    // 如果用户已登录，检查是否已申请
    if (isLoggedIn.value) {
      await checkUserApplication()
    }
  } catch (error) {
    console.error('获取任务详情失败', error)
    ElMessage.error('获取任务详情失败')
  } finally {
    loading.value = false
  }
}

// 获取企业其他任务
const fetchRelatedTasks = async () => {
  try {
    const params = {
      enterpriseId: task.value.enterpriseId,
      excludeId: taskId,
      size: 5
    }
    const response = await getPublicTasks(params)
    relatedTasks.value = response.data?.records || []
  } catch (error) {
    console.error('获取相关任务失败', error)
  }
}

// 获取相似任务
const fetchSimilarTasks = async () => {
  try {
    const params = {
      taskType: task.value.taskType,
      excludeId: taskId,
      size: 5
    }
    const response = await getPublicTasks(params)
    similarTasks.value = response.data?.records || []
  } catch (error) {
    console.error('获取相似任务失败', error)
  }
}

// 检查用户申请状态
const checkUserApplication = async () => {
  try {
    const response = await getMyApplications({ taskId })
    if (response.data?.records?.length > 0) {
      userApplication.value = response.data.records[0]
    }
  } catch (error) {
    console.error('检查申请状态失败', error)
  }
}

// 提交申请
const submitApplication = async () => {
  if (!isLoggedIn.value) {
    ElMessage.warning('请先登录')
    router.push('/login')
    return
  }
  
  if (isParticipantLimitReached.value) {
    ElMessage.warning('该任务参与人数已满')
    return
  }
  
  try {
    await applyFormRef.value.validate()
    
    applying.value = true
    
    const response = await applyForTask(taskId, applyForm)
    userApplication.value = response.data
    
    ElMessage.success('申请提交成功')
    
    // 更新任务参与人数
    task.value.currentParticipants += 1
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('提交申请失败', error)
      ElMessage.error(error.message || '提交申请失败')
    }
  } finally {
    applying.value = false
  }
}

// 取消申请
const handleCancelApplication = async () => {
  try {
    await ElMessageBox.confirm('确定要取消申请吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await apiCancelApplication(userApplication.value.id)
    userApplication.value = null
    
    // 更新任务参与人数
    task.value.currentParticipants = Math.max(0, task.value.currentParticipants - 1)
    
    ElMessage.success('已取消申请')
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消申请失败', error)
      ElMessage.error('取消申请失败')
    }
  }
}

const resetApplyForm = () => {
  applyFormRef.value?.resetFields()
}

const viewRelatedTask = (taskId) => {
  router.push(`/task-market/${taskId}`)
}

// 生命周期
onMounted(() => {
  fetchTaskDetail()
})
</script>

<style scoped>
.task-detail {
  min-height: 100vh;
  background: #f5f7fa;
}

.task-main-card {
  margin-bottom: 20px;
}

.task-header {
  display: flex;
  gap: 20px;
  margin-bottom: 30px;
}

.cover-section {
  flex-shrink: 0;
}

.cover-image {
  width: 300px;
  height: 200px;
  object-fit: cover;
  border-radius: 8px;
}

.cover-placeholder {
  width: 300px;
  height: 200px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: #f5f7fa;
  border-radius: 8px;
  color: #909399;
}

.cover-placeholder .el-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.basic-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.title-section {
  margin-bottom: 20px;
}

.task-title {
  margin: 0 0 10px 0;
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.task-meta {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.type-tag,
.status-tag {
  font-weight: bold;
}

.budget {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 18px;
  color: #e6a23c;
}

.enterprise-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
}

.enterprise-details {
  flex: 1;
}

.enterprise-name {
  font-weight: bold;
  margin-bottom: 4px;
}

.task-description-section,
.task-requirements-section,
.participation-section,
.tags-section {
  margin-bottom: 30px;
}

.task-description-section h3,
.task-requirements-section h3,
.participation-section h3,
.tags-section h3 {
  margin: 0 0 12px 0;
  font-size: 18px;
  color: #303133;
  border-bottom: 2px solid #409eff;
  padding-bottom: 8px;
}

.description-content {
  line-height: 1.8;
  color: #606266;
  white-space: pre-wrap;
}

.requirements-content {
  margin-top: 12px;
}

.participation-stats {
  margin-top: 12px;
}

.stat-item {
  text-align: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 8px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-value {
  font-size: 18px;
  font-weight: bold;
  color: #303133;
}

.tags-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.tag-item {
  font-size: 14px;
}

.apply-card {
  margin-top: 20px;
}

.apply-status {
  margin-bottom: 20px;
}

.apply-actions {
  margin-top: 20px;
}

.related-tasks-card,
.similar-tasks-card,
.guide-card {
  margin-bottom: 20px;
}

.related-tasks-list,
.similar-tasks-list {
  max-height: 300px;
  overflow-y: auto;
}

.related-task-item,
.similar-task-item {
  padding: 12px;
  border-bottom: 1px solid #ebeef5;
  cursor: pointer;
  transition: background 0.3s;
}

.related-task-item:hover,
.similar-task-item:hover {
  background: #f5f7fa;
}

.related-task-item:last-child,
.similar-task-item:last-child {
  border-bottom: none;
}

.related-task-title,
.similar-task-title {
  font-weight: 500;
  margin-bottom: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.related-task-meta,
.similar-task-meta {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #909399;
}

.guide-content {
  padding: 10px 0;
}

@media (max-width: 992px) {
  .task-header {
    flex-direction: column;
  }
  
  .cover-section {
    width: 100%;
  }
  
  .cover-image,
  .cover-placeholder {
    width: 100%;
    height: 200px;
  }
}

@media (max-width: 768px) {
  .task-meta {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .participation-stats .el-col {
    margin-bottom: 10px;
  }
}
</style>