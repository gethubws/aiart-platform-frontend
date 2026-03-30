<template>
  <el-upload
    class="image-uploader"
    drag
    action="#"
    :auto-upload="false"
    :show-file-list="false"
    :on-change="handleChange"
    accept="image/*"
  >
    <el-icon class="el-icon--upload"><upload-filled /></el-icon>
    <div class="el-upload__text">
      拖拽图片到此处或 <em>点击上传</em>
    </div>
    <template #tip>
      <div class="el-upload__tip">
        支持 JPG/PNG 格式，文件不超过 10MB
      </div>
    </template>
  </el-upload>
  
  <div v-if="imageUrl" class="image-preview">
    <el-image :src="imageUrl" fit="cover" />
    <div class="image-actions">
      <el-button type="danger" size="small" @click="removeImage">
        <el-icon><Delete /></el-icon> 删除
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['update:modelValue'])

const imageUrl = ref('')

watch(() => props.modelValue, (newVal) => {
  if (!newVal) {
    imageUrl.value = ''
  }
})

const handleChange = (file) => {
  const isJPG = file.raw.type === 'image/jpeg'
  const isPNG = file.raw.type === 'image/png'
  const isLt10M = file.raw.size / 1024 / 1024 < 10

  if (!isJPG && !isPNG) {
    ElMessage.error('只支持 JPG/PNG 格式!')
    return false
  }
  if (!isLt10M) {
    ElMessage.error('图片大小不能超过 10MB!')
    return false
  }

  // 预览
  imageUrl.value = URL.createObjectURL(file.raw)
  emit('update:modelValue', file.raw)
}

const removeImage = () => {
  imageUrl.value = ''
  emit('update:modelValue', null)
}
</script>

<style scoped>
.image-uploader {
  border: 2px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
}

.image-uploader:hover {
  border-color: var(--el-color-primary);
}

.el-icon--upload {
  font-size: 67px;
  color: var(--el-text-color-regular);
  margin-bottom: 16px;
  line-height: 50px;
}

.image-preview {
  margin-top: 20px;
  position: relative;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #ebeef5;
}

.image-preview .el-image {
  width: 100%;
  height: 300px;
  display: block;
}

.image-actions {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px;
  background: rgba(0, 0, 0, 0.5);
  text-align: center;
}
</style>s