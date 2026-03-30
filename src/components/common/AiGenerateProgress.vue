<template>
  <div class="ai-generate-progress">
    <el-card v-if="job" shadow="hover">
      <template #header>
        <div class="progress-header">
          <span>生成任务 #{{ job.id }}</span>
          <el-tag :type="statusType">{{ job.statusText }}</el-tag>
        </div>
      </template>
      
      <div class="progress-content">
        <el-steps :active="activeStep" finish-status="success">
          <el-step title="提交任务" description="正在排队" />
          <el-step title="AI生成中" description="Stable Diffusion 正在绘制" />
          <el-step title="完成" description="图片已生成" />
        </el-steps>
        
        <div v-if="job.status === 1" class="generating-animation">
          <el-progress :percentage="50" :indeterminate="true" :duration="5" />
          <p class="hint">AI 正在努力绘制中，请稍候...</p>
        </div>
        
        <div v-if="job.status === 2 && job.resultImageUrl" class="result-preview">
          <el-image :src="job.resultImageUrl" fit="contain" :preview-src-list="[job.resultImageUrl]" />
          <div class="result-actions">
            <el-button type="primary" @click="downloadImage">
              <el-icon><Download /></el-icon> 下载图片
            </el-button>
            <el-button type="success" @click="saveToGallery">
              <el-icon><Collection /></el-icon> 保存到作品集
            </el-button>
          </div>
        </div>
        
        <div v-if="job.status === 3" class="error-message">
          <el-alert :title="'生成失败: ' + job.errorMessage" type="error" show-icon />
          <el-button style="margin-top: 10px" @click="$emit('retry')">重试</el-button>
        </div>
      </div>
      
      <div class="prompt-info" v-if="job.promptText">
        <el-divider>使用的 Prompt</el-divider>
        <p class="prompt-text">{{ job.promptText }}</p>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  job: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['retry', 'save'])

const statusType = computed(() => {
  const map = { 0: 'info', 1: 'warning', 2: 'success', 3: 'danger' }
  return map[props.job?.status] || 'info'
})

const activeStep = computed(() => {
  const status = props.job?.status
  if (status === 0) return 1
  if (status === 1) return 2
  if (status === 2) return 3
  return 0
})

const downloadImage = () => {
  const link = document.createElement('a')
  link.href = props.job.resultImageUrl
  link.download = `ai-art-${props.job.id}.png`
  link.click()
}

const saveToGallery = () => {
  emit('save', props.job)
}
</script>

<style scoped>
.ai-generate-progress {
  margin-top: 20px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.generating-animation {
  margin: 30px 0;
  text-align: center;
}

.hint {
  color: #909399;
  margin-top: 10px;
}

.result-preview {
  margin-top: 20px;
  text-align: center;
}

.result-preview .el-image {
  max-height: 512px;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.result-actions {
  margin-top: 20px;
  display: flex;
  justify-content: center;
  gap: 10px;
}

.error-message {
  margin-top: 20px;
}

.prompt-info {
  margin-top: 20px;
}

.prompt-text {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  font-family: monospace;
  color: #606266;
  word-break: break-all;
}
</style>