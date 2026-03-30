<template>
  <el-card class="prompt-display-card" shadow="hover">
    <template #header>
      <div class="card-header">
        <span>生成的 Prompt</span>
        <div class="actions">
          <el-button type="primary" size="small" @click="copyPrompt">
            <el-icon><CopyDocument /></el-icon> 复制
          </el-button>
          <el-button v-if="showGenerate" type="success" size="small" @click="$emit('generate')">
            <el-icon><MagicStick /></el-icon> 去生成
          </el-button>
        </div>
      </div>
    </template>
    
    <div class="prompt-content">
      <div class="prompt-section">
        <div class="label">正向 Prompt</div>
        <div class="content positive">{{ prompt }}</div>
      </div>
      
      <div v-if="negativePrompt" class="prompt-section">
        <div class="label">负向 Prompt</div>
        <div class="content negative">{{ negativePrompt }}</div>
      </div>
      
      <div v-if="usedTags && usedTags.length" class="tags-section">
        <div class="label">使用的标签</div>
        <div class="tags">
          <el-tag 
            v-for="tag in usedTags" 
            :key="tag.tagId"
            size="small"
            :style="{ opacity: 0.6 + (tag.weight * 0.4) }"
          >
            {{ tag.tagName }} ({{ tag.weight.toFixed(1) }})
          </el-tag>
        </div>
      </div>
    </div>
    
    <div v-if="suggestedParams" class="suggested-params">
      <el-divider>建议参数</el-divider>
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="param-item">
            <span class="param-label">尺寸</span>
            <span class="param-value">{{ suggestedParams.width }}x{{ suggestedParams.height }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="param-item">
            <span class="param-label">步数</span>
            <span class="param-value">{{ suggestedParams.steps }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="param-item">
            <span class="param-label">CFG Scale</span>
            <span class="param-value">{{ suggestedParams.cfgScale }}</span>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="param-item">
            <span class="param-label">采样器</span>
            <span class="param-value">{{ suggestedParams.sampler }}</span>
          </div>
        </el-col>
      </el-row>
    </div>
  </el-card>
</template>

<script setup>
import { ElMessage } from 'element-plus'

const props = defineProps({
  prompt: {
    type: String,
    required: true
  },
  negativePrompt: {
    type: String,
    default: ''
  },
  usedTags: {
    type: Array,
    default: () => []
  },
  suggestedParams: {
    type: Object,
    default: null
  },
  showGenerate: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['generate'])

const copyPrompt = () => {
  const textToCopy = `正向: ${props.prompt}\n负向: ${props.negativePrompt}`
  navigator.clipboard.writeText(textToCopy).then(() => {
    ElMessage.success('Prompt 已复制到剪贴板')
  }).catch(() => {
    ElMessage.error('复制失败')
  })
}
</script>

<style scoped>
.prompt-display-card {
  margin-top: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.actions {
  display: flex;
  gap: 10px;
}

.prompt-section {
  margin-bottom: 16px;
}

.label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
  font-weight: bold;
}

.content {
  padding: 12px;
  background: #f5f7fa;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  line-height: 1.6;
  word-break: break-all;
}

.content.positive {
  background: #f0f9ff;
  border-left: 4px solid #409eff;
}

.content.negative {
  background: #fff5f5;
  border-left: 4px solid #f56c6c;
  color: #666;
}

.tags-section .tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.suggested-params {
  margin-top: 20px;
}

.param-item {
  text-align: center;
  padding: 10px;
  background: #f5f7fa;
  border-radius: 4px;
}

.param-label {
  display: block;
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.param-value {
  font-weight: bold;
  color: #303133;
}
</style>