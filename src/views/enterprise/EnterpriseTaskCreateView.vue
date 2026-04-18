<template>
  <div class="enterprise-task-create">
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
                  <span>创建企业任务</span>
                  <el-button @click="goBack">返回列表</el-button>
                </div>
              </template>
              
              <el-form 
                ref="formRef" 
                :model="form" 
                :rules="rules" 
                label-position="top"
                v-loading="submitting"
              >
                <el-form-item label="任务标题" prop="title">
                  <el-input 
                    v-model="form.title" 
                    placeholder="请输入任务标题"
                    maxlength="100"
                    show-word-limit
                  />
                </el-form-item>
                
                <el-form-item label="任务描述" prop="description">
                  <el-input
                    v-model="form.description"
                    type="textarea"
                    :rows="4"
                    placeholder="详细描述任务内容、要求、背景等"
                    maxlength="2000"
                    show-word-limit
                  />
                </el-form-item>
                
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="任务预算（积分）" prop="totalBudget">
                      <el-input-number
                        v-model="form.totalBudget"
                        :min="100"
                        :max="100000"
                        :step="100"
                        placeholder="请输入预算"
                        style="width: 100%"
                      />
                      <div class="form-tip">预算范围：100 - 100,000 积分</div>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="任务类型" prop="taskType">
                      <el-select v-model="form.taskType" placeholder="请选择任务类型" style="width: 100%">
                        <el-option label="单次任务" :value="1" />
                        <el-option label="长期合作" :value="2" />
                        <el-option label="竞赛任务" :value="3" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                
                <el-row :gutter="20">
                  <el-col :span="12">
                    <el-form-item label="参与人数限制" prop="participantLimit">
                      <el-input-number
                        v-model="form.participantLimit"
                        :min="0"
                        placeholder="0表示无限制"
                        style="width: 100%"
                      />
                      <div class="form-tip">0表示不限制参与人数</div>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="截止时间" prop="deadline">
                      <el-date-picker
                        v-model="form.deadline"
                        type="datetime"
                        placeholder="选择截止时间"
                        style="width: 100%"
                        :disabled-date="disabledDate"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                
                <el-form-item label="封面图片">
                  <el-upload
                    class="avatar-uploader"
                    action="#"
                    :show-file-list="false"
                    :before-upload="beforeAvatarUpload"
                    :http-request="handleUpload"
                  >
                    <img v-if="form.coverImageUrl" :src="form.coverImageUrl" class="avatar" />
                    <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
                  </el-upload>
                  <div class="form-tip">建议尺寸：800x400px，支持 JPG、PNG 格式，大小不超过 2MB</div>
                </el-form-item>
                
                <el-form-item label="任务标签">
                  <el-select
                    v-model="form.tags"
                    multiple
                    filterable
                    allow-create
                    default-first-option
                    placeholder="请输入或选择标签"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="tag in tagOptions"
                      :key="tag"
                      :label="tag"
                      :value="tag"
                    />
                  </el-select>
                  <div class="form-tip">输入标签后按回车添加，最多10个标签</div>
                </el-form-item>
                
                <el-form-item label="任务要求（JSON格式）" prop="requirements">
                  <el-input
                    v-model="form.requirements"
                    type="textarea"
                    :rows="6"
                    placeholder='例如：{"style": "动漫风格", "size": "1024x1024", "quantity": 5}'
                  />
                  <div class="form-tip">使用JSON格式描述具体的技术要求、风格偏好、交付标准等</div>
                </el-form-item>
                
                <el-form-item>
                  <el-button type="primary" @click="saveAsDraft" :loading="savingDraft">
                    保存为草稿
                  </el-button>
                  <el-button type="success" @click="submitForm" :loading="submitting">
                    提交审核
                  </el-button>
                  <el-button @click="resetForm">重置</el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import NavBar from '@/components/layout/NavBar.vue'
import { createEnterpriseTask, submitTaskForAudit } from '@/api/enterpriseTask'
import { uploadFile } from '@/api/file'

const router = useRouter()

// 表单引用
const formRef = ref()
const submitting = ref(false)
const savingDraft = ref(false)

// 表单数据
const form = reactive({
  title: '',
  description: '',
  totalBudget: 1000,
  taskType: 1,
  participantLimit: 0,
  deadline: '',
  coverImageUrl: '',
  tags: [],
  requirements: '{}'
})

// 表单验证规则
const rules = {
  title: [
    { required: true, message: '请输入任务标题', trigger: 'blur' },
    { min: 5, max: 100, message: '标题长度在5到100个字符', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入任务描述', trigger: 'blur' },
    { min: 20, max: 2000, message: '描述长度在20到2000个字符', trigger: 'blur' }
  ],
  totalBudget: [
    { required: true, message: '请输入任务预算', trigger: 'blur' },
    { type: 'number', min: 100, max: 100000, message: '预算范围：100-100000积分', trigger: 'blur' }
  ],
  taskType: [
    { required: true, message: '请选择任务类型', trigger: 'change' }
  ],
  deadline: [
    { required: true, message: '请选择截止时间', trigger: 'change' }
  ],
  requirements: [
    { 
      validator: (rule, value, callback) => {
        try {
          JSON.parse(value)
          callback()
        } catch (e) {
          callback(new Error('请输入有效的JSON格式'))
        }
      },
      trigger: 'blur'
    }
  ]
}

// 标签选项
const tagOptions = [
  '动漫', '写实', '插画', '概念设计', '角色设计', '场景设计',
  '产品设计', 'UI设计', '海报设计', 'Logo设计', '包装设计',
  '3D建模', '原画', '分镜', '故事板', '广告创意'
]

// 方法
const goBack = () => {
  router.push('/enterprise/tasks')
}

const disabledDate = (time) => {
  return time.getTime() < Date.now()
}

const beforeAvatarUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2MB!')
    return false
  }
  return true
}

const handleUpload = async ({ file }) => {
  try {
    const formData = new FormData()
    formData.append('file', file)
    
    const response = await uploadFile(formData)
    form.coverImageUrl = response.data
    ElMessage.success('上传成功')
  } catch (error) {
    console.error('上传失败', error)
    ElMessage.error('上传失败')
  }
}

const saveAsDraft = async () => {
  try {
    await formRef.value.validate()
    
    savingDraft.value = true
    
    const taskData = {
      ...form,
      requirements: JSON.parse(form.requirements),
      tags: form.tags
    }
    
    const response = await createEnterpriseTask(taskData)
    
    ElMessage.success('保存草稿成功')
    
    // 询问用户下一步操作
    await ElMessageBox.confirm('草稿保存成功，是否现在提交审核？', '提示', {
      confirmButtonText: '提交审核',
      cancelButtonText: '继续编辑',
      type: 'success'
    })
    
    // 用户选择提交审核
    await submitTaskForAudit(response.data)
    ElMessage.success('已提交审核')
    router.push('/enterprise/tasks')
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error('保存草稿失败', error)
      ElMessage.error(error.message || '保存草稿失败')
    }
  } finally {
    savingDraft.value = false
  }
}

const submitForm = async () => {
  try {
    await formRef.value.validate()
    
    submitting.value = true
    
    const taskData = {
      ...form,
      requirements: JSON.parse(form.requirements),
      tags: form.tags
    }
    
    // 先创建任务
    const response = await createEnterpriseTask(taskData)
    
    // 然后提交审核
    await submitTaskForAudit(response.data)
    
    ElMessage.success('任务创建并提交审核成功')
    router.push('/enterprise/tasks')
    
  } catch (error) {
    console.error('提交失败', error)
    ElMessage.error(error.message || '提交失败')
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  formRef.value.resetFields()
  form.tags = []
  form.coverImageUrl = ''
  form.requirements = '{}'
}
</script>

<style scoped>
.enterprise-task-create {
  min-height: 100vh;
  background: #f5f7fa;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.avatar-uploader {
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  width: 200px;
  height: 100px;
}

.avatar-uploader:hover {
  border-color: #409eff;
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 200px;
  height: 100px;
  text-align: center;
  line-height: 100px;
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>