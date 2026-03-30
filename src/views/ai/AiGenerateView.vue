<template>
  <div class="ai-generate">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <el-row :gutter="20">
          <el-col :span="10">
            <el-card shadow="hover">
              <template #header>
                <span>生成参数</span>
              </template>
              
              <el-form :model="form" label-position="top">
                <el-form-item label="正向 Prompt">
                  <el-input 
                    v-model="form.prompt" 
                    type="textarea" 
                    :rows="4"
                    placeholder="描述你想要的画面..."
                  />
                </el-form-item>
                
                <el-form-item label="负向 Prompt">
                  <el-input 
                    v-model="form.negativePrompt" 
                    type="textarea" 
                    :rows="2"
                    placeholder="不想出现的元素..."
                  />
                </el-form-item>
                
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-form-item label="宽度">
                      <el-select v-model="form.width" style="width: 100%">
                        <el-option label="512" :value="512" />
                        <el-option label="768" :value="768" />
                        <el-option label="1024" :value="1024" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="高度">
                      <el-select v-model="form.height" style="width: 100%">
                        <el-option label="512" :value="512" />
                        <el-option label="768" :value="768" />
                        <el-option label="1024" :value="1024" />
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                
                <el-form-item label="采样步数">
                  <el-slider v-model="form.steps" :min="10" :max="50" show-input />
                </el-form-item>
                
                <el-form-item label="CFG Scale">
                  <el-slider v-model="form.cfgScale" :min="1" :max="15" :step="0.5" show-input />
                </el-form-item>
                
                <el-form-item>
                  <el-button 
                    type="primary" 
                    :loading="submitting" 
                    style="width: 100%"
                    @click="submitJob"
                  >
                    <el-icon><MagicStick /></el-icon> 开始生成
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
          
          <el-col :span="14">
            <ai-generate-progress 
              v-if="currentJob"
              :job="currentJob"
              @retry="retryJob"
              @save="saveToGallery"
            />
            
            <el-empty v-else description="提交生成任务后在此查看进度" />
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { submitGeneration, getJobStatus } from '@/api/aiGenerate'
import NavBar from '@/components/layout/NavBar.vue'
import AiGenerateProgress from '@/components/common/AiGenerateProgress.vue'

const route = useRoute()
const submitting = ref(false)
const currentJob = ref(null)
const pollTimer = ref(null)

const form = reactive({
  prompt: '',
  negativePrompt: '',
  width: 512,
  height: 512,
  steps: 20,
  sampler: 'Euler a',
  cfgScale: 7.0,
  model: 'sd-v1-5'
})

onMounted(() => {
  // 从URL参数获取Prompt（从Prompt生成器跳转过来）
  if (route.query.prompt) {
    form.prompt = route.query.prompt
  }
  if (route.query.negativePrompt) {
    form.negativePrompt = route.query.negativePrompt
  }
})

onUnmounted(() => {
  if (pollTimer.value) {
    clearInterval(pollTimer.value)
  }
})

const submitJob = async () => {
  if (!form.prompt.trim()) {
    ElMessage.warning('请输入Prompt')
    return
  }
  
  submitting.value = true
  try {
    const jobId = await submitGeneration(form)
    ElMessage.success('任务已提交')
    
    // 获取初始状态
    await pollJobStatus(jobId)
    
    // 开始轮询
    startPolling(jobId)
  } catch (error) {
    console.error(error)
  } finally {
    submitting.value = false
  }
}

const startPolling = (jobId) => {
  if (pollTimer.value) {
    clearInterval(pollTimer.value)
  }
  
  pollTimer.value = setInterval(async () => {
    await pollJobStatus(jobId)
    
    // 如果已完成或失败，停止轮询
    if (currentJob.value && (currentJob.value.status === 2 || currentJob.value.status === 3)) {
      clearInterval(pollTimer.value)
    }
  }, 2000) // 每2秒查询一次
}

const pollJobStatus = async (jobId) => {
  try {
    const job = await getJobStatus(jobId)
    currentJob.value = job
  } catch (error) {
    console.error('查询状态失败', error)
  }
}

const retryJob = () => {
  submitJob()
}

const saveToGallery = (job) => {
  // 跳转到上传页面，预填充信息
  // 实际实现可能需要先下载图片再上传，或者改进后端支持直接保存生成结果
  ElMessage.info('请手动下载图片后到作品上传页面发布')
}
</script>

<style scoped>
.ai-generate {
  min-height: 100vh;
  background: #f5f7fa;
}
</style>