<template>
  <div class="user-center">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <el-row :gutter="20">
          <el-col :span="6">
            <el-card shadow="hover">
              <div class="user-profile">
                <el-avatar :size="80" :src="userInfo?.avatarUrl || ''">
                  <el-icon><User /></el-icon>
                </el-avatar>
                <h3>{{ userInfo?.nickname || userInfo?.username }}</h3>
                <p class="username">@{{ userInfo?.username }}</p>
                <p class="points">
                  <el-icon><Coin /></el-icon>
                  积分: {{ userInfo?.pointBalance || 0 }}
                </p>
              </div>
            </el-card>
          </el-col>
          
          <el-col :span="18">
            <el-card shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>我的作品</span>
                  <el-button type="primary" size="small" @click="$router.push('/upload')">
                    <el-icon><Plus /></el-icon> 上传作品
                  </el-button>
                </div>
              </template>
              
              <div v-if="artworks.length" class="artwork-grid">
                <artwork-waterfall-item 
                  v-for="artwork in artworks" 
                  :key="artwork.id"
                  :artwork="artwork"
                  @click="viewDetail(artwork.id)"
                />
              </div>
              
              <el-empty v-else description="还没有作品，快去创作吧！" />
              
              <el-pagination
                v-if="total > 0"
                v-model:current-page="page"
                v-model:page-size="size"
                :total="total"
                layout="prev, pager, next"
                @current-change="loadArtworks"
              />
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/modules/user'
import { getMyArtworks } from '@/api/artwork'
import NavBar from '@/components/layout/NavBar.vue'
import ArtworkWaterfallItem from '@/components/common/ArtworkWaterfallItem.vue'

const router = useRouter()
const userStore = useUserStore()
const userInfo = ref(null)
const artworks = ref([])
const page = ref(1)
const size = ref(12)
const total = ref(0)

onMounted(async () => {
  userInfo.value = await userStore.fetchUserInfo()
  loadArtworks()
})

const loadArtworks = async () => {
  try {
    const res = await getMyArtworks({ page: page.value, size: size.value })
    artworks.value = res.records
    total.value = res.total
  } catch (error) {
    console.error(error)
  }
}

const viewDetail = (id) => {
  router.push(`/artwork/${id}`)
}
</script>

<style scoped>
.user-center {
  min-height: 100vh;
  background: #f5f7fa;
}

.user-profile {
  text-align: center;
  padding: 20px;
}

.user-profile h3 {
  margin: 16px 0 8px;
  color: #303133;
}

.username {
  color: #909399;
  margin: 0 0 12px;
}

.points {
  color: #e6a23c;
  font-weight: bold;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.artwork-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.el-pagination {
  margin-top: 20px;
  justify-content: center;
}
</style>