<template>
  <div class="user-profile">
    <div class="profile-header">
      <h1>我的画像</h1>
      <p>基于您的创作行为生成的个性化分析</p>
    </div>

    <div class="profile-layout">
      <!-- 左侧：创作统计 -->
      <div class="stats-section">
        <el-card shadow="hover">
          <template #header>
            <span>创作统计</span>
          </template>
          
          <div class="stat-grid">
            <div class="stat-item">
              <div class="stat-value">{{ profile.totalGenerations || 0 }}</div>
              <div class="stat-label">AI 生成次数</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ profile.totalArtworks || 0 }}</div>
              <div class="stat-label">发布作品</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ createdPackagesCount }}</div>
              <div class="stat-label">创建风格包</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ purchasedPackagesCount }}</div>
              <div class="stat-label">兑换风格包</div>
            </div>
          </div>
        </el-card>

        <el-card shadow="hover" class="preference-card">
          <template #header>
            <span>偏好风格</span>
            <el-button text type="primary" @click="editingPreferences = true">
              编辑
            </el-button>
          </template>
          
          <div v-if="!editingPreferences">
            <el-empty v-if="!preferredStyles.length" description="暂无偏好设置" />
            <div v-else class="tag-cloud">
              <el-tag 
                v-for="style in preferredStyles" 
                :key="style"
                effect="dark"
                size="large"
                class="preference-tag"
              >
                {{ style }}
              </el-tag>
            </div>
          </div>
          
          <div v-else class="preference-editor">
            <el-select
              v-model="selectedPreferences"
              multiple
              filterable
              placeholder="选择您偏好的风格标签"
              style="width: 100%"
            >
              <el-option
                v-for="tag in availableTags"
                :key="tag.id"
                :label="tag.name"
                :value="tag.name"
              />
            </el-select>
            <div class="editor-actions">
              <el-button @click="editingPreferences = false">取消</el-button>
              <el-button type="primary" @click="savePreferences">保存</el-button>
            </div>
          </div>
        </el-card>
      </div>

      <!-- 右侧：常用标签与习惯 -->
      <div class="habits-section">
        <el-card shadow="hover">
          <template #header>
            <span>常用标签 TOP 10</span>
          </template>
          
          <div v-if="frequentlyUsedTags.length === 0" class="empty-hint">
            多使用标签生成 Prompt，我们将为您分析创作习惯
          </div>
          
          <div v-else class="tag-ranking">
            <div 
              v-for="(tag, index) in frequentlyUsedTags" 
              :key="tag.id"
              class="rank-item"
            >
              <div class="rank-number" :class="{ 'top3': index < 3 }">{{ index + 1 }}</div>
              <div class="rank-info">
                <span class="tag-name">{{ tag.name }}</span>
                <span class="usage-count">使用 {{ tag.count }} 次</span>
              </div>
              <div class="rank-bar">
                <div 
                  class="bar-fill" 
                  :style="{ width: (tag.count / maxUsageCount * 100) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </el-card>

        <el-card shadow="hover" class="insight-card">
          <template #header>
            <span>创作洞察</span>
          </template>
          <div class="insight-content">
            <p v-if="profile.totalGenerations === 0">
              您还没有开始使用 AI 生成功能，快去 Prompt 生成器试试！
            </p>
            <p v-else-if="profile.totalGenerations < 10">
              您的创作之旅刚刚开始，多尝试不同风格的标签组合吧。
            </p>
            <p v-else>
              您已经是经验丰富的创作者了，考虑将您的风格封装成风格包分享吧！
            </p>
            
            <el-button 
              v-if="profile.totalGenerations >= 10" 
              type="primary" 
              @click="router.push('/package-create')"
              style="margin-top: 16px;"
            >
              创建风格包
            </el-button>
          </div>
        </el-card>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getOrCreateProfile, updatePreferredStyles } from '@/api/userProfile'
import { getTagTree } from '@/api/tag'
import { getMyPackages } from '@/api/stylePackage'

const router = useRouter()

const profile = ref({
  totalGenerations: 0,
  totalArtworks: 0,
  preferredStyles: '[]',
  frequentlyUsedTags: '{}'
})

const editingPreferences = ref(false)
const selectedPreferences = ref([])
const availableTags = ref([])
const createdPackagesCount = ref(0)
const purchasedPackagesCount = ref(0)

// 解析偏好风格
const preferredStyles = computed(() => {
  try {
    return JSON.parse(profile.value.preferredStyles || '[]')
  } catch {
    return []
  }
})

// 解析常用标签并排序
const frequentlyUsedTags = computed(() => {
  try {
    const tags = JSON.parse(profile.value.frequentlyUsedTags || '{}')
    return Object.entries(tags)
      .map(([id, count]) => ({ id, name: `标签${id}`, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  } catch {
    return []
  }
})

const maxUsageCount = computed(() => {
  if (frequentlyUsedTags.value.length === 0) return 1
  return Math.max(...frequentlyUsedTags.value.map(t => t.count))
})

const loadProfile = async () => {
  try {
    const res = await getOrCreateProfile()
    profile.value = res
    selectedPreferences.value = preferredStyles.value
  } catch (error) {
    console.error('获取画像失败', error)
  }
}

const loadTags = async () => {
  try {
    const res = await getTagTree()
    // 扁平化所有标签
    availableTags.value = res.flatMap(cat => cat.tags || [])
  } catch (error) {
    console.error('获取标签失败', error)
  }
}

const loadStats = async () => {
  try {
    // 获取创建的风格包数
    const myPackages = await getMyPackages({ size: 1 })
    createdPackagesCount.value = myPackages.total || 0
    
    // 这里可以补充获取购买的风格包数（需后端接口支持）
    purchasedPackagesCount.value = 0
  } catch (error) {
    console.error('获取统计失败', error)
  }
}

const savePreferences = async () => {
  try {
    await updatePreferredStyles(JSON.stringify(selectedPreferences.value))
    profile.value.preferredStyles = JSON.stringify(selectedPreferences.value)
    editingPreferences.value = false
    ElMessage.success('偏好已保存')
  } catch (error) {
    ElMessage.error('保存失败')
  }
}

onMounted(() => {
  loadProfile()
  loadTags()
  loadStats()
})
</script>

<style scoped>
.user-profile {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.profile-header {
  margin-bottom: 24px;
}

.profile-header h1 {
  margin: 0 0 8px 0;
  color: #303133;
}

.profile-header p {
  margin: 0;
  color: #909399;
}

.profile-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.stat-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 4px;
}

.stat-label {
  color: #606266;
  font-size: 14px;
}

.preference-card {
  margin-top: 20px;
}

.tag-cloud {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.preference-tag {
  font-size: 14px;
  padding: 8px 16px;
}

.editor-actions {
  margin-top: 16px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.tag-ranking {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rank-number {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #dcdfe6;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: bold;
  color: #606266;
}

.rank-number.top3 {
  background: #ffd700;
  color: #8b4513;
}

.rank-info {
  display: flex;
  flex-direction: column;
  width: 120px;
}

.tag-name {
  font-weight: 500;
  color: #303133;
}

.usage-count {
  font-size: 12px;
  color: #909399;
}

.rank-bar {
  flex: 1;
  height: 8px;
  background: #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 4px;
  transition: width 0.3s;
}

.empty-hint {
  color: #909399;
  text-align: center;
  padding: 40px 0;
}

.insight-card {
  margin-top: 20px;
}

.insight-content {
  color: #606266;
  line-height: 1.6;
}

@media (max-width: 768px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }
}
</style>