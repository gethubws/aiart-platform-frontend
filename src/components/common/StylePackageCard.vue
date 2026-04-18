<template>
  <div class="package-card" @click="handleClick">
    <div class="card-cover">
      <el-image 
        :src="pkg.coverImageUrl || defaultCover" 
        fit="cover"
        class="cover-img"
        :preview-src-list="[pkg.coverImageUrl || defaultCover]"
        preview-teleported
      >
        <template #error>
          <div class="image-error">
            <el-icon><Picture /></el-icon>
          </div>
        </template>
      </el-image>
      
      <!-- 价格标签 -->
      <div class="price-tag" :class="{ 'free': isFree }">
        <span v-if="isFree">免费</span>
        <span v-else>
          <el-icon><Coin /></el-icon>
          {{ pkg.pointPrice }}
        </span>
      </div>
      
      <!-- 已购买标记 -->
      <div v-if="pkg.hasPurchased" class="purchased-badge">
        <el-icon><Check /></el-icon>
        已拥有
      </div>
    </div>
    
    <div class="card-info">
      <h3 class="title" :title="pkg.name">{{ pkg.name }}</h3>
      <p class="description" :title="pkg.description">{{ pkg.description || '暂无描述' }}</p>
      
      <div class="meta-row">
        <div class="creator">
          <el-avatar :size="20" :src="pkg.creatorAvatar">
            <el-icon><User /></el-icon>
          </el-avatar>
          <span class="creator-name">{{ pkg.creatorNickname || '未知创作者' }}</span>
        </div>
        
        <div class="stats">
          <span class="stat-item">
            <el-icon><Download /></el-icon>
            {{ pkg.totalDownloads || 0 }}
          </span>
          <span class="stat-item">
            <el-icon><Star /></el-icon>
            {{ pkg.totalLikes || 0 }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Picture, Coin, Check, User, Download, Star } from '@element-plus/icons-vue'

const props = defineProps({
  pkg: {
    type: Object,
    required: true,
    default: () => ({
      id: null,
      name: '',
      description: '',
      coverImageUrl: '',
      pointPrice: 0,
      creatorNickname: '',
      creatorAvatar: '',
      totalDownloads: 0,
      totalLikes: 0,
      hasPurchased: false
    })
  }
})

const emit = defineEmits(['click'])

const defaultCover = '/default-package-cover.jpg' // 默认封面图路径

const isFree = computed(() => {
  return !props.pkg.pointPrice || props.pkg.pointPrice === 0
})

const handleClick = () => {
  emit('click', props.pkg)
}
</script>

<style scoped>
.package-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
  cursor: pointer;
  transition: all 0.3s ease;
  border: 1px solid #f0f0f0;
}

.package-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.12);
}

.card-cover {
  position: relative;
  height: 160px;
  overflow: hidden;
  background: #f5f7fa;
}

.cover-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.package-card:hover .cover-img {
  transform: scale(1.05);
}

.image-error {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  color: #dcdfe6;
}

.price-tag {
  position: absolute;
  top: 8px;
  right: 8px;
  padding: 4px 10px;
  background: rgba(255, 107, 107, 0.9);
  color: white;
  border-radius: 12px;
  font-size: 12px;
  font-weight: bold;
  display: flex;
  align-items: center;
  gap: 2px;
}

.price-tag.free {
  background: rgba(103, 194, 58, 0.9);
}

.purchased-badge {
  position: absolute;
  bottom: 8px;
  left: 8px;
  padding: 4px 10px;
  background: rgba(64, 158, 255, 0.9);
  color: white;
  border-radius: 12px;
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.card-info {
  padding: 12px;
}

.title {
  margin: 0 0 6px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.description {
  margin: 0 0 10px 0;
  font-size: 13px;
  color: #606266;
  line-height: 1.4;
  height: 36px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 10px;
  border-top: 1px solid #f0f0f0;
}

.creator {
  display: flex;
  align-items: center;
  gap: 6px;
}

.creator-name {
  font-size: 12px;
  color: #606266;
  max-width: 80px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stats {
  display: flex;
  gap: 12px;
  font-size: 12px;
  color: #909399;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 2px;
}
</style>