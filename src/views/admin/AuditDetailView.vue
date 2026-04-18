<template>
  <div class="audit-detail">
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
                  <span>审核详情</span>
                  <el-button @click="goBack">返回审核列表</el-button>
                </div>
              </template>
              
              <div class="loading-container" v-loading="loading">
                <div v-if="audit">
                  <!-- 审核基本信息 -->
                  <div class="audit-basic">
                    <el-descriptions :column="2" border>
                      <el-descriptions-item label="审核ID">{{ audit.id }}</el-descriptions-item>
                      <el-descriptions-item label="审核类型">
                        <el-tag :type="getContentTypeTag(audit.contentType)">
                          {{ getContentTypeText(audit.contentType) }}
                        </el-tag>
                      </el-descriptions-item>
                      <el-descriptions-item label="提交者">{{ audit.submitterName }}</el-descriptions-item>
                      <el-descriptions-item label="提交时间">{{ formatDate(audit.submitTime) }}</el-descriptions-item>
                      <el-descriptions-item label="优先级">
                        <el-tag :type="getPriorityTag(audit.priority)">
                          {{ getPriorityText(audit.priority) }}
                        </el-tag>
                      </el-descriptions-item>
                      <el-descriptions-item label="审核状态">
                        <el-tag :type="getAuditStatusTag(audit.status)">
                          {{ getAuditStatusText(audit.status) }}
                        </el-tag>
                      </el-descriptions-item>
                    </el-descriptions>
                  </div>
                  
                  <!-- 内容预览 -->
                  <div class="content-preview" v-if="audit.contentPreview">
                    <h3>内容预览</h3>
                    <div class="preview-content">
                      {{ audit.contentPreview }}
                    </div>
                  </div>
                  
                  <!-- 审核操作 -->
                  <div class="audit-actions" v-if="audit.status === 0">
                    <h3>审核操作</h3>
                    <el-form 
                      ref="auditFormRef" 
                      :model="auditForm" 
                      :rules="auditRules"
                      label-position="top"
                    >
                      <el-form-item label="审核结果" prop="result">
                        <el-radio-group v-model="auditForm.result">
                          <el-radio :label="1">通过</el-radio>
                          <el-radio :label="2">拒绝</el-radio>
                          <el-radio :label="3">退回修改</el-radio>
                        </el-radio-group>
                      </el-form-item>
                      
                      <el-form-item label="审核意见" prop="comment" v-if="auditForm.result !== 1">
                        <el-input
                          v-model="auditForm.comment"
                          type="textarea"
                          :rows="4"
                          placeholder="请输入审核意见或修改建议"
                          maxlength="500"
                          show-word-limit
                        />
                      </el-form-item>
                      
                      <el-form-item>
                        <el-button type="primary" @click="submitAudit" :loading="submitting">
                          提交审核
                        </el-button>
                        <el-button @click="resetForm">重置</el-button>
                      </el-form-item>
                    </el-form>
                  </div>
                  
                  <!-- 历史记录 -->
                  <div class="audit-history" v-if="audit.history && audit.history.length > 0">
                    <h3>审核历史</h3>
                    <el-timeline>
                      <el-timeline-item
                        v-for="(record, index) in audit.history"
                        :key="index"
                        :timestamp="formatDate(record.time)"
                        placement="top"
                      >
                        <el-card>
                          <h4>{{ record.operator }}</h4>
                          <p>{{ getResultText(record.result) }}</p>
                          <p v-if="record.comment">意见：{{ record.comment }}</p>
                        </el-card>
                      </el-timeline-item>
                    </el-timeline>
                  </div>
                </div>
                
                <div v-else class="empty-state">
                  <el-empty description="审核记录不存在或加载失败" />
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
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import NavBar from '@/components/layout/NavBar.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const submitting = ref(false)
const audit = ref(null)
const auditFormRef = ref()

// 审核表单
const auditForm = reactive({
  result: 1,
  comment: ''
})

// 表单验证规则
const auditRules = {
  result: [
    { required: true, message: '请选择审核结果', trigger: 'change' }
  ],
  comment: [
    { 
      required: true, 
      message: '请输入审核意见', 
      trigger: 'blur',
      validator: (rule, value, callback) => {
        if (auditForm.result !== 1 && !value.trim()) {
          callback(new Error('审核意见不能为空'))
        } else {
          callback()
        }
      }
    }
  ]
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

const getAuditStatusText = (status) => {
  const statusMap = {
    0: '待审核',
    1: '已通过',
    2: '已拒绝',
    3: '已退回'
  }
  return statusMap[status] || '未知'
}

const getAuditStatusTag = (status) => {
  const tagMap = {
    0: 'warning',
    1: 'success',
    2: 'danger',
    3: 'info'
  }
  return tagMap[status] || 'info'
}

const getResultText = (result) => {
  const resultMap = {
    1: '审核通过',
    2: '审核拒绝',
    3: '退回修改'
  }
  return resultMap[result] || '未知'
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  return new Date(dateString).toLocaleString('zh-CN')
}

// 导航
const goBack = () => {
  router.push('/admin/audit')
}

// 表单操作
const submitAudit = async () => {
  try {
    await auditFormRef.value.validate()
    
    submitting.value = true
    
    // 这里应该是提交审核的API调用
    // await submitAuditResult(audit.value.id, auditForm)
    
    ElMessage.success('审核提交成功')
    goBack()
    
  } catch (error) {
    console.error('提交审核失败', error)
    ElMessage.error('提交审核失败')
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  auditFormRef.value?.resetFields()
  auditForm.result = 1
  auditForm.comment = ''
}

// 模拟数据加载
const fetchAuditDetail = async () => {
  loading.value = true
  try {
    // 这里应该是获取审核详情的API调用
    // const response = await getAuditDetail(route.params.id)
    // audit.value = response.data
    
    // 模拟数据
    setTimeout(() => {
      audit.value = {
        id: route.params.id,
        contentType: 'artwork',
        submitterName: '用户' + Math.floor(Math.random() * 1000),
        submitTime: new Date().toISOString(),
        priority: Math.floor(Math.random() * 4),
        status: 0,
        contentPreview: '这是一段需要审核的内容预览...',
        history: [
          {
            operator: '管理员A',
            result: 3,
            comment: '需要补充更多信息',
            time: new Date(Date.now() - 3600000).toISOString()
          }
        ]
      }
      loading.value = false
    }, 500)
    
  } catch (error) {
    console.error('获取审核详情失败', error)
    loading.value = false
  }
}

onMounted(() => {
  fetchAuditDetail()
})
</script>

<style scoped>
.audit-detail {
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

.audit-basic {
  margin-bottom: 20px;
}

.content-preview {
  margin: 20px 0;
  padding: 16px;
  background: #f8f9fa;
  border-radius: 8px;
}

.content-preview h3 {
  margin: 0 0 12px 0;
  font-size: 16px;
  color: #303133;
}

.preview-content {
  line-height: 1.6;
  color: #606266;
}

.audit-actions {
  margin: 20px 0;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
}

.audit-actions h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #303133;
}

.audit-history {
  margin-top: 20px;
}

.audit-history h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #303133;
}

.empty-state {
  padding: 40px 0;
}
</style>