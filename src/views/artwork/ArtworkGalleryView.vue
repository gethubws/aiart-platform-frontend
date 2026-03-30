<template>
  <div class="artwork-gallery">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <div class="gallery-header">
          <h1>作品画廊</h1>
          <p>探索 AI 创作的无限可能</p>
        </div>
        
        <el-row :gutter="20">
          <el-col 
            v-for="artwork in artworks" 
            :key="artwork.id"
            :xs="12" :sm="8" :md="6" :lg="4"
          >
            <artwork-waterfall-item 
              :artwork="artwork"
              @click="viewDetail(artwork.id)"
            />
          </el-col>
        </el-row>
        
        <div v-if="loading" class="loading-more">
          <el-icon class="is-loading"><Loading /></el-icon> 加载中...
        </div>
        
        <div v-if="!hasMore && artworks.length > 0" class="no-more">
          没有更多作品了
        </div>
        
        <el-empty v-if="!loading && artworks.length === 0" description="暂无作品" />
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { getPublicArtworks } from '@/api/artwork'
import NavBar from '@/components/layout/NavBar.vue'
import ArtworkWaterfallItem from '@/components/common/ArtworkWaterfallItem.vue'

const router = useRouter()
const artworks = ref([])
const page = ref(1)
const size = ref(20)
const loading = ref(false)
const hasMore = ref(true)

onMounted(() => {
  loadArtworks()
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})

const loadArtworks = async () => {
  if (loading.value || !hasMore.value) return
  
  loading.value = true
  try {
    const res = await getPublicArtworks({ page: page.value, size: size.value })
    if (res.records.length < size.value) {
      hasMore.value = false
    }
    artworks.value.push(...res.records)
    page.value++
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleScroll = () => {
  const scrollHeight = document.documentElement.scrollHeight
  const scrollTop = document.documentElement.scrollTop
  const clientHeight = document.documentElement.clientHeight
  
  if (scrollTop + clientHeight >= scrollHeight - 100) {
    loadArtworks()
  }
}

const viewDetail = (id) => {
  router.push(`/artwork/${id}`)
}
</script>

<style scoped>
.artwork-gallery {
  min-height: 100vh;
  background: #f5f7fa;
}

.gallery-header {
  text-align: center;
  padding: 40px 0;
  color: #303133;
}

.gallery-header h1 {
  font-size: 32px;
  margin-bottom: 10px;
}

.gallery-header p {
  color: #909399;
  font-size: 16px;
}

.loading-more, .no-more {
  text-align: center;
  padding: 20px;
  color: #909399;
}
</style>