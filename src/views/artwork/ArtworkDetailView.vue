<template>
  <div class="artwork-detail">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main v-if="artwork">
        <el-row :gutter="20">
          <el-col :span="16">
            <el-card shadow="hover">
              <el-image 
                :src="artwork.imageUrl" 
                fit="contain"
                :preview-src-list="[artwork.imageUrl]"
                style="width: 100%; max-height: 80vh;"
              />
            </el-card>
          </el-col>
          
          <el-col :span="8">
            <el-card shadow="hover">
              <template #header>
                <div class="detail-header">
                  <h2>{{ artwork.title || '未命名作品' }}</h2>
                  <div v-if="artwork.editable" class="actions">
                    <el-button type="danger" size="small" @click="deleteArtwork">
                      <el-icon><Delete /></el-icon> 删除
                    </el-button>
                  </div>
                </div>
              </template>
              
              <div class="author-info">
                <el-avatar :size="40" :src="artwork.authorAvatar || ''">
                  <el-icon><User /></el-icon>
                </el-avatar>
                <div class="author-meta">
                  <div class="author-name">{{ artwork.authorNickname || '匿名用户' }}</div>
                  <div class="publish-time">{{ formatTime(artwork.createdAt) }}</div>
                </div>
              </div>
              
              <el-divider />
              
              <div class="stats">
                <span><el-icon><View /></el-icon> {{ artwork.viewCount }} 浏览</span>
                <span><el-icon><Star /></el-icon> {{ artwork.likeCount }} 收藏</span>
              </div>
              
              <el-divider />
              
              <div class="prompt-info">
                <h4>正向 Prompt</h4>
                <div class="prompt-box">{{ artwork.promptText }}</div>
                
                <template v-if="artwork.negativePrompt">
                  <h4>负向 Prompt</h4>
                  <div class="prompt-box negative">{{ artwork.negativePrompt }}</div>
                </template>
                
                <template v-if="artwork.generationParams">
                  <h4>生成参数</h4>
                  <el-descriptions :column="1" border>
                    <el-descriptions-item 
                      v-for="(value, key) in parseParams(artwork.generationParams)" 
                      :key="key"
                      :label="key"
                    >
                      {{ value }}
                    </el-descriptions-item>
                  </el-descriptions>
                </template>
              </div>
              
              <el-divider />
              
              <div class="actions-footer">
                <el-button type="primary" @click="copyPrompt">
                  <el-icon><CopyDocument /></el-icon> 复制 Prompt
                </el-button>
                <el-button @click="goBack">
                  <el-icon><Back /></el-icon> 返回画廊
                </el-button>
              </div>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
      
      <el-empty v-else description="作品不存在或已删除" />
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'

import { getArtworkDetail, deleteArtwork as deleteApi } from '@/api/artwork'

import NavBar from '@/components/layout/NavBar.vue'

const route = useRoute()
const router = useRouter()
const artwork = ref(null)

onMounted(async () => {
  const artworkId = route.params.id
  if (!artworkId) {
    ElMessage.error('无效的作品ID')
    return
  }
  
  try {
    artwork.value = await getArtworkDetail(artworkId)
  } catch (error) {
    console.error(error)
  }
})

const formatTime = (time) => {
  if (!time) return ''
  const date = new Date(time)
  return date.toLocaleString()
}

const parseParams = (paramsJson) => {
  try {
    return JSON.parse(paramsJson)
  } catch {
    return {}
  }
}

const copyPrompt = () => {
  const text = `正向: ${artwork.value.promptText}\n负向: ${artwork.value.negativePrompt || '无'}`
  navigator.clipboard.writeText(text).then(() => {
    ElMessage.success('Prompt 已复制')
  })
}

const deleteArtwork = async () => {
  try {
    // 确认弹窗
    await ElMessageBox.confirm('确定删除？不可恢复！', '提示', { type: 'warning' })
    // 调用删除接口
    await deleteApi(route.params.id)
    // 成功提示+跳转
    ElMessage.success('删除成功')
    router.push('/gallery')
  } catch (e) {
    // 仅在非取消操作时提示失败
    if (e !== 'cancel') ElMessage.error('删除失败')
  }
}


const goBack = () => {
  router.back()
}
</script>

<style scoped>
.artwork-detail {
  min-height: 100vh;
  background: #f5f7fa;
  padding-bottom: 40px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.detail-header h2 {
  margin: 0;
  font-size: 20px;
}

.author-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.author-meta {
  flex: 1;
}

.author-name {
  font-weight: bold;
  color: #303133;
}

.publish-time {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.stats {
  display: flex;
  gap: 20px;
  color: #606266;
}

.stats span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.prompt-info h4 {
  margin: 16px 0 8px;
  color: #606266;
  font-size: 14px;
}

.prompt-box {
  background: #f5f7fa;
  padding: 12px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 13px;
  line-height: 1.6;
  word-break: break-all;
  color: #303133;
}

.prompt-box.negative {
  background: #fff5f5;
  color: #f56c6c;
}

.actions-footer {
  display: flex;
  gap: 10px;
}
</style>