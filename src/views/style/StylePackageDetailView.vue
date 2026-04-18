<template>
  <div class="package-detail" v-if="detail.id">
    <div class="detail-header">
      <div class="header-left">
        <!-- 👈 新增：返回按钮 -->
        <el-button circle plain @click="router.back()" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>

        <div class="header-breadcrumb">
          <el-breadcrumb>
            <el-breadcrumb-item @click="router.push('/market')">风格市场</el-breadcrumb-item>
            <el-breadcrumb-item>{{ detail.name }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
      </div>
      
      <div class="header-actions">
        <el-button v-if="isCreator" type="primary" @click="editPackage">
          <el-icon><Edit /></el-icon>
          编辑
        </el-button>
        <el-button v-if="isCreator" type="danger" text @click="unpublish">
          下架
        </el-button>
      </div>
    </div>

    <div class="detail-content">
      <div class="detail-left">
        <el-image 
          :src="detail.coverImageUrl" 
          class="cover-image"
          fit="cover"
          :preview-src-list="[detail.coverImageUrl]"
        >
          <template #error>
            <div class="image-placeholder">
              <el-icon><Picture /></el-icon>
            </div>
          </template>
        </el-image>
        
        <div class="creator-info">
          <el-avatar :size="48" :src="detail.creatorAvatar" />
          <div class="creator-meta">
            <div class="creator-name">{{ detail.creatorNickname }}</div>
            <div class="creator-id">创作者 ID: {{ detail.userId }}</div>
          </div>
        </div>
      </div>

      <div class="detail-right">
        <h1 class="package-title">{{ detail.name }}</h1>
        <p class="package-desc">{{ detail.description || '暂无描述' }}</p>
        
        <div class="package-stats">
          <div class="stat">
            <el-icon><Download /></el-icon>
            <span>{{ detail.totalDownloads }} 次下载</span>
          </div>
          <div class="stat">
            <el-icon><Star /></el-icon>
            <span>{{ detail.totalLikes }} 收藏</span>
          </div>
          <div class="stat">
            <el-icon><Collection /></el-icon>
            <span>{{ detail.versionCount }} 个版本</span>
          </div>
        </div>

        <div class="tag-dna-section">
          <h3>风格 DNA</h3>
          <div class="tag-list">
            <el-tag 
              v-for="tag in detail.tags" 
              :key="tag.tagId"
              :type="tag.isCore ? 'danger' : 'primary'"
              effect="dark"
              size="large"
              class="dna-tag"
            >
              {{ tag.tagName }}
              <span v-if="tag.weight !== 1" class="tag-weight">x{{ tag.weight }}</span>
            </el-tag>
          </div>
        </div>

        <div class="version-section" v-if="detail.versionHistory?.length > 0">
          <h3>版本历史</h3>
          <el-timeline>
            <el-timeline-item 
              v-for="ver in detail.versionHistory" 
              :key="ver.versionId"
              :type="ver.status === 1 ? 'primary' : 'info'"
              :timestamp="formatTime(ver.createdAt)"
            >
              版本 {{ ver.versionNumber }}: {{ ver.description || '无说明' }}
            </el-timeline-item>
          </el-timeline>
        </div>

        <div class="purchase-section">
          <div class="price-display">
            <template v-if="isFree">
              <span class="free-badge">免费</span>
            </template>
            <template v-else>
              <el-icon class="coin-icon"><Coin /></el-icon>
              <span class="price">{{ detail.pointPrice }}</span>
              <span class="unit">积分</span>
            </template>
          </div>

          <div class="purchase-actions">
            <el-button 
              v-if="detail.hasPurchased"
              type="success" 
              size="large" 
              disabled
              class="action-btn"
            >
              <el-icon><Check /></el-icon>
              已拥有
            </el-button>
            
            <el-button 
              v-else-if="!userStore.isLoggedIn"
              type="primary" 
              size="large" 
              @click="router.push('/login')"
              class="action-btn"
            >
              登录后购买
            </el-button>
            
            <el-button 
              v-else
              type="primary" 
              size="large" 
              :loading="purchasing"
              @click="handlePurchase"
              class="action-btn"
              :disabled="!canAfford"
            >
              <el-icon><ShoppingCart /></el-icon>
              {{ canAfford ? '立即兑换' : '积分不足' }}
            </el-button>
            
            <el-button 
              v-if="!detail.hasPurchased && !isFree"
              size="large"
              @click="router.push('/point-center')"
              class="action-btn"
            >
              去充值
            </el-button>
          </div>
          
          <div v-if="!canAfford && !detail.hasPurchased" class="balance-hint">
            您的余额: {{ userStore.userInfo.pointBalance || 0 }} 积分
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <el-skeleton v-else :rows="10" animated />
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
// 👇 新增导入 ArrowLeft 图标
import { Picture, Download, Star, Collection, Coin, Check, ShoppingCart, Edit, ArrowLeft } from '@element-plus/icons-vue'
import { getMarketDetail } from '@/api/stylePackage'
import { exchangePackage, checkPurchase } from '@/api/point'
import { useUserStore } from '@/store/modules/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const detail = ref({})
const loading = ref(false)
const purchasing = ref(false)
const packageId = computed(() => route.params.id)

const isCreator = computed(() => {
  return userStore.isLoggedIn && userStore.userInfo.id === detail.value.userId
})

const isFree = computed(() => {
  return !detail.value.pointPrice || detail.value.pointPrice === 0
})

const canAfford = computed(() => {
  if (isFree.value) return true
  return (userStore.userInfo.pointBalance || 0) >= detail.value.pointPrice
})

const loadDetail = async () => {
  loading.value = true
  try {
    const res = await getMarketDetail(packageId.value)
    detail.value = res
    
    // 如果是已登录用户且不是创作者，检查购买状态
    if (userStore.isLoggedIn && !isCreator.value) {
      const hasPurchased = await checkPurchase(packageId.value)
      detail.value.hasPurchased = hasPurchased
    }
  } catch (error) {
    ElMessage.error('获取风格包详情失败')
    router.push('/market')
  } finally {
    loading.value = false
  }
}

const handlePurchase = async () => {
  if (!canAfford.value) {
    ElMessage.warning('积分余额不足')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确认消耗 ${detail.value.pointPrice} 积分兑换 "${detail.value.name}" 吗？`,
      '兑换确认',
      {
        confirmButtonText: '确认兑换',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    purchasing.value = true
    await exchangePackage(packageId.value, detail.value.pointPrice)
    ElMessage.success('兑换成功！')
    detail.value.hasPurchased = true
    // 刷新用户积分
    await userStore.fetchUserInfo()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('兑换失败：' + (error.message || '未知错误'))
    }
  } finally {
    purchasing.value = false
  }
}

const unpublish = async () => {
  try {
    await ElMessageBox.confirm('下架后其他用户将无法查看和购买，确认下架？', '提示', {
      type: 'warning'
    })
    // 调用下架 API
    ElMessage.success('已下架')
    router.push('/my-packages')
  } catch {
    // 取消
  }
}

const editPackage = () => {
  router.push(`/package-create?id=${packageId.value}&mode=edit`)
}

const formatTime = (time) => {
  if (!time) return '-'
  return new Date(time).toLocaleDateString('zh-CN')
}

onMounted(() => {
  loadDetail()
})
</script>

<style scoped>
.package-detail {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

/* 👇 新增：返回按钮样式 */
.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
.back-btn {
  font-size: 20px;
}

.header-breadcrumb {
  cursor: pointer;
}

.detail-content {
  display: grid;
  grid-template-columns: 400px 1fr;
  gap: 40px;
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.1);
}

.cover-image {
  width: 100%;
  height: 400px;
  border-radius: 8px;
  object-fit: cover;
}

.image-placeholder {
  width: 100%;
  height: 400px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  font-size: 60px;
  color: #dcdfe6;
}

.creator-info {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e4e7ed;
}

.creator-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.creator-name {
  font-weight: 600;
  color: #303133;
}

.creator-id {
  font-size: 12px;
  color: #909399;
}

.package-title {
  margin: 0 0 16px 0;
  font-size: 28px;
  color: #303133;
}

.package-desc {
  color: #606266;
  line-height: 1.6;
  margin-bottom: 24px;
}

.package-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 24px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e4e7ed;
}

.stat {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #606266;
  font-size: 14px;
}

.tag-dna-section, .version-section {
  margin-bottom: 24px;
}

.tag-dna-section h3, .version-section h3 {
  margin-bottom: 12px;
  color: #303133;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.dna-tag {
  font-size: 14px;
}

.tag-weight {
  margin-left: 4px;
  opacity: 0.8;
  font-size: 12px;
}

.purchase-section {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 2px solid #e4e7ed;
}

.price-display {
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 16px;
}

.price {
  font-size: 36px;
  font-weight: bold;
  color: #f56c6c;
}

.coin-icon {
  font-size: 28px;
  color: #ffd700;
}

.unit {
  color: #909399;
}

.free-badge {
  font-size: 24px;
  color: #67c23a;
  font-weight: bold;
  background: #f0f9eb;
  padding: 4px 16px;
  border-radius: 8px;
}

.purchase-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  min-width: 140px;
  height: 44px;
}

.balance-hint {
  margin-top: 12px;
  color: #909399;
  font-size: 13px;
}

@media (max-width: 768px) {
  .detail-content {
    grid-template-columns: 1fr;
  }
}
</style>