<template>
  <div class="prompt-history">
    <!-- 统一美化头部：返回按钮 + 标题 + 筛选器 -->
    <div class="page-header">
      <div class="header-left">
        <el-button circle @click="router.back()" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <h1>Prompt 历史</h1>
      </div>

      <el-radio-group v-model="viewMode" size="large">
        <el-radio-button label="all">全部历史</el-radio-button>
        <el-radio-button label="favorite">我的收藏</el-radio-button>
      </el-radio-group>
    </div>

    <div class="history-list" v-loading="loading">
      <div v-for="item in historyList" :key="item.id" class="history-card">
        <div class="card-header">
          <el-tag size="small" :type="item.favorite ? 'danger' : 'info'" round>
            <el-icon v-if="item.favorite"><StarFilled /></el-icon>
            <span v-else>历史</span>
          </el-tag>
          <span class="time">{{ formatTime(item.createdAt) }}</span>
        </div>
        
        <div class="prompt-content">
          <div class="prompt-text">{{ item.promptText }}</div>
          <div v-if="item.negativePrompt" class="negative-prompt">
            <span class="label">排除:</span> {{ item.negativePrompt }}
          </div>
        </div>

        <div class="card-actions">
          <el-button text type="primary" @click="copyPrompt(item.promptText)">
            <el-icon><CopyDocument /></el-icon>
            复制
          </el-button>
          <el-button text :type="item.favorite ? 'danger' : 'default'" @click="toggleFavorite(item)">
            <el-icon><Star /></el-icon>
            {{ item.favorite ? '已收藏' : '收藏' }}
          </el-button>
          <el-button text type="danger" @click="deleteItem(item.id)">
            <el-icon><Delete /></el-icon>
            删除
          </el-button>
          <el-button text @click="usePrompt(item)">
            <el-icon><MagicStick /></el-icon>
            使用此Prompt
          </el-button>
        </div>
      </div>
      
      <el-empty v-if="historyList.length === 0" description="暂无历史记录" :image-size="80" />
    </div>

    <div class="pagination">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        layout="prev, pager, next"
        @change="loadHistory"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { StarFilled, Star, CopyDocument, Delete, MagicStick, ArrowLeft } from '@element-plus/icons-vue'
import { getPromptHistory, toggleFavorite as apiToggleFavorite, deletePromptHistory } from '@/api/promptHistory'
import { useClipboard } from '@vueuse/core'

const router = useRouter()
const { copy } = useClipboard()

const viewMode = ref('all')
const historyList = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)

const loadHistory = async () => {
  loading.value = true
  try {
    const res = await getPromptHistory({
      current: currentPage.value,
      size: pageSize.value,
      onlyFavorite: viewMode.value === 'favorite'
    })
    historyList.value = res.records || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取历史失败', error)
  } finally {
    loading.value = false
  }
}

const copyPrompt = async (text) => {
  try {
    await copy(text)
    ElMessage.success('已复制到剪贴板')
  } catch {
    navigator.clipboard.writeText(text).then(() => {
      ElMessage.success('已复制')
    }).catch(() => {
      ElMessage.error('复制失败')
    })
  }
}

const toggleFavorite = async (item) => {
  try {
    const res = await apiToggleFavorite(item.id)
    item.favorite = res
    item.isFavorite = res ? 1 : 0
    ElMessage.success(item.favorite ? '已收藏' : '已取消收藏')
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const deleteItem = async (id) => {
  try {
    await ElMessageBox.confirm('确定删除这条记录吗？', '提示', { type: 'warning' })
    await deletePromptHistory(id)
    ElMessage.success('已删除')
    loadHistory()
  } catch {
    // 取消
  }
}

const usePrompt = (item) => {
  router.push({
    path: '/ai-generate',
    query: {
      prompt: encodeURIComponent(item.promptText),
      negativePrompt: encodeURIComponent(item.negativePrompt || ''),
      fromHistory: item.id
    }
  })
}

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return date.toLocaleString('zh-CN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

onMounted(loadHistory)
watch(viewMode, () => {
  currentPage.value = 1
  loadHistory()
})
</script>

<style scoped>
.prompt-history {
  max-width: 1000px;
  margin: 0 auto;
  padding: 24px;
}

/* ====================== 统一头部样式 ====================== */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f2f3f5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* 统一返回按钮 */
.back-btn {
  width: 42px;
  height: 42px;
  font-size: 20px;
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
}
.back-btn:hover {
  background: #f0f2f5;
  border-color: #d0d3d9;
  transform: scale(1.05);
}

h1 {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #1f2329;
}

/* ====================== 卡片列表 ====================== */
.history-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.history-card {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #e4e7ed;
  transition: all 0.3s;
}

.history-card:hover {
  box-shadow: 0 4px 16px rgba(0,0,0,0.06);
  border-color: #dcdfe6;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  color: #909399;
  font-size: 13px;
}

.prompt-content {
  margin-bottom: 12px;
}

.prompt-text {
  font-size: 14px;
  color: #303133;
  line-height: 1.6;
  background: #f9fafb;
  padding: 14px;
  border-radius: 8px;
  font-family: monospace;
  white-space: pre-wrap;
  word-break: break-all;
}

.negative-prompt {
  margin-top: 8px;
  font-size: 13px;
  color: #606266;
}

.negative-prompt .label {
  color: #f56c6c;
  font-weight: bold;
}

.card-actions {
  display: flex;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}

.pagination {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}
</style>