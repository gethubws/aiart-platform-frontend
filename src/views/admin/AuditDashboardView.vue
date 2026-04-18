<template>
  <div class="audit-dashboard">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <!-- 审核统计 -->
        <el-row :gutter="20" class="audit-stats-row">
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-icon pending">
                  <el-icon><Clock /></el-icon>
                </div>
                <div class="stat-details">
                  <div class="stat-value">{{ statistics.pendingCount || 0 }}</div>
                  <div class="stat-label">待审核</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-icon today">
                  <el-icon><Calendar /></el-icon>
                </div>
                <div class="stat-details">
                  <div class="stat-value">{{ statistics.todayCount || 0 }}</div>
                  <div class="stat-label">今日审核</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-icon passed">
                  <el-icon><CircleCheck /></el-icon>
                </div>
                <div class="stat-details">
                  <div class="stat-value">{{ statistics.passedCount || 0 }}</div>
                  <div class="stat-label">已通过</div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-icon rejected">
                  <el-icon><CircleClose /></el-icon>
                </div>
                <div class="stat-details">
                  <div class="stat-value">{{ statistics.rejectedCount || 0 }}</div>
                  <div class="stat-label">已拒绝</div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 审核列表 -->
        <el-card shadow="hover" class="audit-list-card">
          <template #header>
            <div class="list-header">
              <span>待审核列表</span>
              <div class="header-actions">
                <el-select 
                  v-model="filter.contentType" 
                  placeholder="全部类型" 
                  clearable 
                  style="width: 120px"
                >
                  <el-option label="艺术作品" value="artwork" />
                  <el-option label="企业任务" value="task" />
                  <el-option label="用户评论" value="comment" />
                  <el-option label="用户资料" value="user" />
                </el-select>
                <el-button type="primary" @click="refreshList">
                  <el-icon><Refresh /></el-icon>
                  刷新
                </el-button>
              </div>
            </div>
          </template>
          
          <el-table 
            :data="auditList" 
            v-loading="loading"
            style="width: 100%"
            @row-click="handleRowClick"
          >
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="contentType" label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getContentTypeTag(row.contentType)" size="small">
                  {{ getContentTypeText(row.contentType) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="title" label="标题" min-width="200">
              <template #default="{ row }">
                <div class="content-title">{{ row.title || '无标题' }}</div>
                <div class="content-preview" v-if="row.preview">
                  {{ row.preview }}
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="submitter" label="提交者" width="120">
              <template #default="{ row }">
                <div class="submitter-info">
                  <el-avatar :size="24" :src="row.submitterAvatar" />
                  <span class="submitter-name">{{ row.submitterName }}</span>
                </div>
              </template>
            </el-table-column>
            <el-table-column prop="submitTime" label="提交时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.submitTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="priority" label="优先级" width="100">
              <template #default="{ row }">
                <el-tag :type="getPriorityTag(row.priority)" size="small">
                  {{ getPriorityText(row.priority) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="{ row }">
                <el-button-group>
                  <el-button type="primary" size="small" @click.stop="reviewAudit(row.id)">
                    审核
                  </el-button>
                  <el-button type="info" size="small" @click.stop="viewDetails(row)">
                    详情
                  </el-button>
                </el-button-group>
              </template>
            </el-table-column>
          </el-table>
          
          <div class="pagination-container" v-if="total > 0">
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
          
          <div class="empty-state" v-if="auditList.length === 0 && !loading">
            <el-empty description="暂无待审核内容" />
          </div>
        </el-card>
        
        <!-- 批量操作 -->
        <el-card shadow="hover" class="batch-card" v-if="selectedAudits.length > 0">
          <template #header>
            <span>批量操作 (已选择 {{ selectedAudits.length }} 项)</span>
          </template>
          
          <div class="batch-actions">
            <el-button type="success" @click="batchApprove">
              <el-icon><CircleCheck /></el-icon>
              批量通过
            </el-button>
            <el-button type="danger" @click="batchReject">
              <el-icon><CircleClose /></el-icon>
              批量拒绝
            </el-button>
            <el-button type="warning" @click="batchReturn">
              <el-icon><RefreshLeft /></el-icon>
              批量退回
            </el-button>
            <el-button @click="clearSelection">
              <el-icon><Close /></el-icon>
              取消选择
            </el-button>
          </div>
        </el-card>
        
        <!-- 审核指南 -->
        <el-card shadow="hover" class="guide-card">
          <template #header>
            <span>审核指南</span>
          </template>
          
          <div class="guide-content">
            <el-collapse v-model="activeGuide">
              <el-collapse-item title="审核原则" name="principles">
                <div class="guide-section">
                  <h4>基本原则：</h4>
                  <ul>
                    <li>公平公正：对所有内容一视同仁</li>
                    <li>及时高效：尽快处理待审核内容</li>
                    <li>有理有据：拒绝或退回需说明理由</li>
                    <li>保护原创：尊重创作者的知识产权</li>
                  </ul>
                </div>
              </el-collapse-item>
              
              <el-collapse-item title="审核标准" name="standards">
                <div class="guide-section">
                  <h4>艺术作品审核：</h4>
                  <ul>
                    <li>原创性：是否为原创作品</li>
                    <li>内容合规：不包含违规内容</li>
                    <li>质量要求：符合基本质量标准</li>
                    <li>标签准确：标签与内容相符</li>
                  </ul>
                  
                  <h4>企业任务审核：</h4>
                  <ul>
                    <li>任务描述清晰明确</li>
                    <li>预算设置合理</li>
                    <li>不包含违规或敏感内容</li>
                    <li>企业信息真实有效</li>
                  </ul>
                </div>
              </el-collapse-item>
              
              <el-collapse-item title="常见问题" name="faq">
                <div class="guide-section">
                  <h4>Q: 如何判断内容是否违规？</h4>
                  <p>A: 参考平台内容规范，主要检查是否包含：色情、暴力、政治敏感、侵权等内容。</p>
                  
                  <h4>Q: 审核时间有限制吗？</h4>
                  <p>A: 建议在24小时内完成审核，紧急内容需优先处理。</p>
                  
                  <h4>Q: 不确定的内容如何处理？</h4>
                  <p>A: 可以退回并要求补充材料，或与其他管理员讨论决定。</p>
                </div>
              </el-collapse-item>
            </el-collapse>
          </div>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  Clock, 
  Calendar, 
  CircleCheck, 
  CircleClose, 
  Refresh,
  RefreshLeft,
  Close
} from '@element-plus/icons-vue'
import NavBar from '@/components/layout/NavBar.vue'
import { getPendingAudits, getAuditStatistics } from '@/api/audit'

const router = useRouter()

// 响应式数据
const loading = ref(false)
const auditList = ref([])
const statistics = ref({})
const selectedAudits = ref([])
const activeGuide = ref(['principles'])

// 分页和筛选
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)
const filter = reactive({
  contentType: ''
})

// 获取审核统计
const fetchStatistics = async () => {
  try {
    const response = await getAuditStatistics()
    statistics.value = response.data || {}
  } catch (error) {
    console.error('获取审核统计失败', error)
  }
}

// 获取审核列表
const fetchAuditList = async () => {
  loading.value = true
  try {
    const params = {
      current: currentPage.value,
      size: pageSize.value,
      contentType: filter.contentType || undefined
    }
    
    const response = await getPendingAudits(params)
    auditList.value = response.data?.records || []
    total.value = response.data?.total || 0
  } catch (error) {
    console.error('获取审核列表失败', error)
    ElMessage.error('获取审核列表失败')
  } finally {
    loading.value = false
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

const getContentTypeTag = (type) => {
  const tagMap = {
    'artwork': 'primary',
    'task': 'success',
    'comment': 'warning',
    'user': 'info'
  }
  return tagMap[type] || 'info'
}

const getPriorityText = (priority) => {
  const priorityMap = {
    0: '低',
    1: '中',
    2: '高',
    3: '紧急'
  }
  return priorityMap[priority] || '中'
}

const getPriorityTag = (priority) => {
  const tagMap = {
    0: 'info',
    1: '',
    2: 'warning',
    3: 'danger'
  }
  return tagMap[priority] || ''
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

// 事件处理
const handleRowClick = (row) => {
  // 可以在这里实现行点击逻辑
}

const reviewAudit = (auditId) => {
  router.push(`/admin/audit/${auditId}`)
}

const viewDetails = (row) => {
  // 查看详情逻辑
  ElMessage.info(`查看 ${row.contentType} 详情`)
}

const refreshList = () => {
  currentPage.value = 1
  fetchAuditList()
  fetchStatistics()
}

const handleSizeChange = (val) => {
  pageSize.value = val
  fetchAuditList()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchAuditList()
}

// 批量操作
const batchApprove = async () => {
  try {
    await ElMessageBox.confirm(`确定要通过选中的 ${selectedAudits.value.length} 项内容吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 这里应该是批量通过的API调用
    ElMessage.success('批量通过成功')
    selectedAudits.value = []
    fetchAuditList()
    fetchStatistics()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量操作失败', error)
      ElMessage.error('批量操作失败')
    }
  }
}

const batchReject = async () => {
  try {
    await ElMessageBox.confirm(`确定要拒绝选中的 ${selectedAudits.value.length} 项内容吗？`, '警告', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    })
    
    // 这里应该是批量拒绝的API调用
    ElMessage.success('批量拒绝成功')
    selectedAudits.value = []
    fetchAuditList()
    fetchStatistics()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量操作失败', error)
      ElMessage.error('批量操作失败')
    }
  }
}

const batchReturn = async () => {
  try {
    await ElMessageBox.confirm(`确定要退回选中的 ${selectedAudits.value.length} 项内容吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    // 这里应该是批量退回的API调用
    ElMessage.success('批量退回成功')
    selectedAudits.value = []
    fetchAuditList()
    fetchStatistics()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('批量操作失败', error)
      ElMessage.error('批量操作失败')
    }
  }
}

const clearSelection = () => {
  selectedAudits.value = []
}

// 生命周期
onMounted(() => {
  fetchStatistics()
  fetchAuditList()
})

// 监听筛选条件变化
watch(filter, () => {
  currentPage.value = 1
  fetchAuditList()
})
</script>

<style scoped>
.audit-dashboard {
  min-height: 100vh;
  background: #f5f7fa;
}

.audit-stats-row {
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.stat-icon.pending {
  background: linear-gradient(135deg, #e6a23c, #b8822a);
}

.stat-icon.today {
  background: linear-gradient(135deg, #409eff, #337ecc);
}

.stat-icon.passed {
  background: linear-gradient(135deg, #67c23a, #529b2e);
}

.stat-icon.rejected {
  background: linear-gradient(135deg, #f56c6c, #c45656);
}

.stat-details {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.audit-list-card {
  margin-bottom: 20px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.content-title {
  font-weight: 500;
  margin-bottom: 4px;
}

.content-preview {
  font-size: 12px;
  color: #909399;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.submitter-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.submitter-name {
  font-size: 14px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

.empty-state {
  padding: 40px 0;
}

.batch-card {
  margin-bottom: 20px;
}

.batch-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.guide-card {
  margin-top: 20px;
}

.guide-section {
  padding: 10px 0;
}

.guide-section h4 {
  margin: 16px 0 8px 0;
  color: #303133;
}

.guide-section h4:first-child {
  margin-top: 0;
}

.guide-section ul {
  margin: 8px 0;
  padding-left: 20px;
}

.guide-section li {
  margin-bottom: 4px;
  color: #606266;
}

.guide-section p {
  margin: 8px 0;
  color: #606266;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .list-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .header-actions {
    width: 100%;
    justify-content: space-between;
  }
  
  .batch-actions {
    flex-direction: column;
  }
  
  .batch-actions .el-button {
    width: 100%;
  }
}
</style>