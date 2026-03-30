<template>
  <div class="artwork-upload">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <el-row justify="center">
          <el-col :span="12">
            <el-card shadow="hover">
              <template #header>
                <span>上传作品</span>
              </template>
              
              <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
                <el-form-item label="作品图片" prop="imageFile">
                  <image-upload-dragger v-model="form.imageFile" />
                </el-form-item>
                
                <el-form-item label="作品标题" prop="title">
                  <el-input v-model="form.title" placeholder="给你的作品起个名字" />
                </el-form-item>
                
                <el-form-item label="Prompt" prop="promptText">
                  <el-input 
                    v-model="form.promptText" 
                    type="textarea" 
                    :rows="4"
                    placeholder="生成这幅作品使用的完整Prompt..."
                  />
                </el-form-item>
                
                <el-form-item label="负向 Prompt">
                  <el-input 
                    v-model="form.negativePrompt" 
                    type="textarea" 
                    :rows="2"
                    placeholder="（可选）使用的负向Prompt..."
                  />
                </el-form-item>
                
                <el-form-item label="生成参数">
                  <el-input 
                    v-model="form.generationParams" 
                    type="textarea" 
                    :rows="2"
                    placeholder='（可选）如: {"steps": 20, "cfgScale": 7.0}'
                  />
                </el-form-item>
                
                <el-form-item>
                  <el-button 
                    type="primary" 
                    :loading="uploading" 
                    style="width: 100%"
                    @click="handleUpload"
                  >
                    <el-icon><Upload /></el-icon> 发布作品
                  </el-button>
                </el-form-item>
              </el-form>
            </el-card>
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { uploadArtwork } from '@/api/artwork'
import NavBar from '@/components/layout/NavBar.vue'
import ImageUploadDragger from '@/components/common/ImageUploadDragger.vue'

const router = useRouter()
const formRef = ref(null)
const uploading = ref(false)

const form = reactive({
  title: '',
  promptText: '',
  negativePrompt: '',
  generationParams: '',
  imageFile: null
})

const rules = {
  title: [{ required: true, message: '请输入作品标题', trigger: 'blur' }],
  promptText: [{ required: true, message: '请输入Prompt信息', trigger: 'blur' }],
  imageFile: [{ required: true, message: '请上传作品图片', trigger: 'change' }]
}

const handleUpload = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (valid) {
      uploading.value = true
      try {
        const formData = new FormData()
        formData.append('title', form.title)
        formData.append('promptText', form.promptText)
        formData.append('negativePrompt', form.negativePrompt || '')
        formData.append('imageFile', form.imageFile)
        formData.append('generationParams', form.generationParams || '{}')
        
        const artworkId = await uploadArtwork(formData)
        ElMessage.success('作品发布成功')
        router.push(`/artwork/${artworkId}`)
      } catch (error) {
        console.error(error)
      } finally {
        uploading.value = false
      }
    }
  })
}
</script>

<style scoped>
.artwork-upload {
  min-height: 100vh;
  background: #f5f7fa;
  padding: 20px 0;
}
</style>