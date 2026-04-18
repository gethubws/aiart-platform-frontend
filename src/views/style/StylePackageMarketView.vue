<template>
  <div class="market-page">
    <div class="market-header">
      <div class="header-left">
        <!-- 优化后的返回按钮：独立视觉、不融合、高级感 -->
        <el-button text circle @click="router.back()" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <div class="header-content">
          <h1>风格包市场</h1>
          <p>发现创作者分享的 AI 绘画风格，一键应用到您的作品</p>
        </div>
      </div>
      
      <div class="market-stats">
        <div class="stat-item">
          <span class="number">{{ stats.totalPackages || 0 }}</span>
          <span class="label">风格包</span>
        </div>
        <div class="stat-item">
          <span class="number">{{ stats.totalCreators || 0 }}</span>
          <span class="label">创作者</span>
        </div>
      </div>
    </div>

    <div class="market-toolbar">
      <el-input
        v-model="searchKeyword"
        placeholder="搜索风格包..."
        class="search-input"
        clearable
        @keyup.enter="handleSearch"
      >
        <template #prefix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
      
      <el-radio-group v-model="sortBy" size="large">
        <el-radio-button label="popular">最热</el-radio-button>
        <el-radio-button label="newest">最新</el-radio-button>
        <el-radio-button label="price">价格</el-radio-button>
      </el-radio-group>
      
      <el-checkbox v-model="showFreeOnly" label="仅看免费" border />
    </div>

    <div class="market-content" v-loading="loading">
      <div v-if="packages.length === 0 && !loading" class="empty-state">
        <el-empty description="暂无风格包，成为第一个创作者吧" />
        <el-button type="primary" @click="router.push('/package-create')">
          创建风格包
        </el-button>
      </div>

      <div v-else class="package-grid">
        <StylePackageCard
          v-for="pkg in packages"
          :key="pkg.id"
          :pkg="pkg"
          @click="handleCardClick"
        />
      </div>

      <div class="load-more" v-if="packages.length > 0">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :total="total"
          layout="prev, pager, next"
          @change="loadPackages"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search, ArrowLeft } from '@element-plus/icons-vue'
import { getMarketList } from '@/api/stylePackage'
import StylePackageCard from '@/components/common/StylePackageCard.vue'

const router = useRouter()

const packages = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)
const searchKeyword = ref('')
const sortBy = ref('popular')
const showFreeOnly = ref(false)

const stats = ref({
  totalPackages: 0,
  totalCreators: 0
})

const loadPackages = async () => {
  loading.value = true
  try {
    const res = await getMarketList({
      current: currentPage.value,
      size: pageSize.value,
      keyword: searchKeyword.value || undefined,
      sort: sortBy.value,
      freeOnly: showFreeOnly.value || undefined
    })
    packages.value = res.records || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取市场列表失败', error)
  } finally {
    loading.value = false
  }
}

const handleCardClick = (pkg) => {
  router.push(`/market/package/${pkg.id}`)
}

const handleSearch = () => {
  currentPage.value = 1
  loadPackages()
}

onMounted(() => {
  loadPackages()
})

watch([sortBy, showFreeOnly], () => {
  currentPage.value = 1
  loadPackages()
})
</script>

<style scoped>
/* 全局页面容器：统一留白、最大宽度、居中 */
.market-page {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
}

/* ====================== 头部区域（UI核心优化） ====================== */
.market-header {
  /* 高级柔和渐变：告别刺眼颜色 */
  background: linear-gradient(135deg, #7c4dff 0%, #5c67ff 100%);
  border-radius: 20px;
  padding: 32px 40px;
  color: #ffffff;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 28px;
  /* 柔和阴影：提升层次感 */
  box-shadow: 0 8px 24px rgba(124, 77, 255, 0.15);
  position: relative;
  overflow: hidden;
}

/* 左侧布局：返回按钮 + 标题 */
.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

/* ✅ 核心修复：返回按钮独立视觉，永不与背景融合 */
.back-btn {
  width: 44px;
  height: 44px;
  /* 半透明白色浮层：区分背景 */
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  font-size: 20px;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
}

.back-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.5);
  transform: scale(1.05);
}

/* 标题文字层级：清晰对比 */
.header-content h1 {
  margin: 0 0 8px 0;
  font-size: 28px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.header-content p {
  margin: 0;
  font-size: 15px;
  opacity: 0.85;
  font-weight: 400;
}

/* 统计数据：精致排版 */
.market-stats {
  display: flex;
  gap: 48px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.stat-item .number {
  font-size: 30px;
  font-weight: 700;
  line-height: 1;
}

.stat-item .label {
  font-size: 14px;
  opacity: 0.8;
  font-weight: 500;
}

/* ====================== 工具栏区域 ====================== */
.market-toolbar {
  display: flex;
  gap: 20px;
  margin-bottom: 28px;
  align-items: center;
  flex-wrap: wrap;
  padding: 16px 20px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.search-input {
  width: 320px;
  --el-input-border-radius: 12px;
}

/* ====================== 内容区域 ====================== */
.market-content {
  min-height: 400px;
}

.package-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 24px;
}

.empty-state {
  text-align: center;
  padding: 80px 20px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.load-more {
  margin-top: 40px;
  display: flex;
  justify-content: center;
}

/* ====================== 响应式适配 ====================== */
@media (max-width: 768px) {
  .market-header {
    flex-direction: column;
    text-align: center;
    gap: 24px;
    padding: 28px 24px;
  }

  .header-left {
    flex-direction: column;
    gap: 16px;
  }

  .market-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .search-input {
    width: 100%;
  }

  .package-grid {
    grid-template-columns: 1fr;
  }
}
</style>