<template>
  <div class="artwork-item" @click="$emit('click')">
    <div class="image-wrapper">
      <el-image :src="artwork.thumbnailUrl || artwork.imageUrl" fit="cover" lazy>
        <template #placeholder>
          <div class="image-placeholder">
            <el-icon><Picture /></el-icon>
          </div>
        </template>
      </el-image>
      <div class="overlay">
        <div class="stats">
          <span><el-icon><View /></el-icon> {{ artwork.viewCount || 0 }}</span>
          <span><el-icon><Star /></el-icon> {{ artwork.likeCount || 0 }}</span>
        </div>
      </div>
    </div>
    <div class="info">
      <h4 class="title">{{ artwork.title || '未命名作品' }}</h4>
      <p class="author">@{{ artwork.authorNickname || '匿名用户' }}</p>
      <p v-if="artwork.promptSummary" class="prompt-summary">{{ artwork.promptSummary }}</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  artwork: {
    type: Object,
    required: true
  }
})

defineEmits(['click'])
</script>

<style scoped>
.artwork-item {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
  transition: all 0.3s;
  cursor: pointer;
}

.artwork-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 24px 0 rgba(0,0,0,0.15);
}

.image-wrapper {
  position: relative;
  aspect-ratio: 1;
  overflow: hidden;
}

.el-image {
  width: 100%;
  height: 100%;
  display: block;
}

.image-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
  color: #909399;
  font-size: 40px;
}

.overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px;
  background: linear-gradient(to top, rgba(0,0,0,0.7), transparent);
  color: white;
  opacity: 0;
  transition: opacity 0.3s;
}

.artwork-item:hover .overlay {
  opacity: 1;
}

.stats {
  display: flex;
  gap: 15px;
  font-size: 14px;
}

.stats span {
  display: flex;
  align-items: center;
  gap: 4px;
}

.info {
  padding: 12px;
}

.title {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #303133;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.author {
  margin: 0 0 8px 0;
  font-size: 13px;
  color: #909399;
}

.prompt-summary {
  margin: 0;
  font-size: 12px;
  color: #c0c4cc;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>