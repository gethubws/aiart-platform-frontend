<template>
  <div class="create-package">
    <!-- 优化版页面头部：返回按钮 + 标题，视觉独立高级 -->
    <div class="page-header-bar">
      <el-button @click="router.back()" class="back-btn">
        <el-icon><ArrowLeft /></el-icon>
        返回
      </el-button>
      <h1>创建风格包</h1>
    </div>
    <p class="subtitle">将您的 Prompt 技巧封装为可复用的风格模板</p>

    <el-form :model="form" :rules="rules" ref="formRef" label-position="top" class="package-form">
      <el-row :gutter="40">
        <!-- 左侧表单区域 -->
        <el-col :span="16">
          <el-form-item label="风格包名称" prop="name">
            <el-input 
              v-model="form.name" 
              placeholder="给您的风格起个名字，如：赛博朋克夜景"
              maxlength="100"
              show-word-limit
            />
          </el-form-item>

          <el-form-item label="风格描述" prop="description">
            <el-input 
              v-model="form.description" 
              type="textarea"
              :rows="4"
              placeholder="描述这个风格包的特点、适用场景..."
              maxlength="2000"
              show-word-limit
            />
          </el-form-item>

          <el-form-item label="风格 DNA（标签组合）" required>
            <div class="tag-selector">
              <!-- 已选标签 -->
              <div class="selected-tags">
                <div 
                  v-for="(tag, index) in selectedTags" 
                  :key="tag.tagId"
                  class="selected-tag-item"
                >
                  <el-tag closable @close="removeTag(index)" size="large" effect="dark">
                    {{ tag.tagName }}
                    <el-tooltip content="权重越高，该标签在生成时影响越大">
                      <span class="weight-badge">x{{ tag.weight }}</span>
                    </el-tooltip>
                  </el-tag>
                  
                  <div class="tag-controls">
                    <el-checkbox v-model="tag.isCore" :true-label="1" :false-label="0">
                      核心标签
                    </el-checkbox>
                    <el-slider 
                      v-model="tag.weight" 
                      :min="0.1" 
                      :max="2" 
                      :step="0.1"
                      show-stops
                      style="width: 120px;"
                    />
                  </div>
                </div>
                
                <el-empty v-if="selectedTags.length === 0" description="点击右侧标签添加" :image-size="60" />
              </div>

              <!-- 可选标签（带加载/空状态） -->
              <div class="available-tags">
                <h4>可选标签 <el-tag size="small">{{ availableTags.length }}</el-tag></h4>
                
                <div v-if="loadingTags" class="tags-loading">
                  <el-icon class="is-loading"><Loading /></el-icon>
                  加载标签中...
                </div>
                
                <div v-else-if="availableTags.length === 0" class="tags-empty">
                  <el-empty description="暂无可用标签，请联系管理员" :image-size="60" />
                </div>
                
                <div v-else class="tag-category" v-for="category in tagCategories" :key="category.id">
                  <div class="category-name">{{ category.name }}</div>
                  <div class="category-tags">
                    <el-tag 
                      v-for="tag in category.tags" 
                      :key="tag.id"
                      @click="addTag(tag)"
                      :disabled="isTagSelected(tag.id)"
                      class="clickable-tag"
                      effect="plain"
                    >
                      {{ tag.name }}
                    </el-tag>
                  </div>
                </div>
              </div>
            </div>
          </el-form-item>
        </el-col>

        <!-- 右侧信息区域 -->
        <el-col :span="8">
          <div class="side-card">
            <el-form-item label="封面图片">
              <el-upload
                class="cover-uploader"
                action="/api/file/upload"
                :headers="uploadHeaders"
                :on-success="handleUploadSuccess"
                :before-upload="beforeUpload"
                :show-file-list="false"
              >
                <img v-if="form.coverImageUrl" :src="form.coverImageUrl" class="cover-preview" />
                <div v-else class="upload-placeholder">
                  <el-icon><Plus /></el-icon>
                  <div>点击上传封面</div>
                  <div class="upload-tip">建议尺寸 800x600</div>
                </div>
              </el-upload>
            </el-form-item>

            <el-form-item label="定价" prop="pointPrice">
              <el-radio-group v-model="form.pointPrice">
                <el-radio-button :label="0">免费分享</el-radio-button>
                <el-radio-button :label="100">100 积分</el-radio-button>
                <el-radio-button :label="500">500 积分</el-radio-button>
                <el-radio-button :label="customPrice">
                  自定义
                </el-radio-button>
              </el-radio-group>
              
              <el-input-number 
                v-if="form.pointPrice === customPrice"
                v-model="customPriceValue"
                :min="1" 
                :max="10000"
                style="margin-top: 12px; width: 100%;"
              />
            </el-form-item>

            <div class="form-actions">
              <el-button type="primary" size="large" @click="submitForm" :loading="submitting">
                创建风格包
              </el-button>
              <el-button size="large" @click="saveDraft">保存草稿</el-button>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft, Plus, Loading } from '@element-plus/icons-vue'
import { createPackage } from '@/api/stylePackage'
import { getTagTree } from '@/api/tag'

const router = useRouter()
const formRef = ref(null)

// 表单基础数据
const form = ref({
  name: '',
  description: '',
  coverImageUrl: '',
  pointPrice: 0
})

// 标签相关
const selectedTags = ref([])
const tagCategories = ref([])
const availableTags = ref([])
const loadingTags = ref(false)

// 定价相关
const customPrice = -1
const customPriceValue = ref(100)
const submitting = ref(false)

// 上传配置
const uploadHeaders = {
  Authorization: `Bearer ${localStorage.getItem('token')}`
}

// 表单校验
const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }]
}

// 加载标签列表（带状态）
const loadTags = async () => {
  loadingTags.value = true
  try {
    const res = await getTagTree()
    console.log('API返回:', res)
    
    // 递归提取所有层级的分类和标签
    const flattenCategories = (nodes, level = 0) => {
      const result = []
      for (const node of nodes || []) {
        // 当前节点有标签，作为一个可选组
        if (node.tags && node.tags.length > 0) {
          result.push({
            id: node.categoryId,
            name: node.categoryName,
            level: level,
            tags: node.tags.map(tag => ({
              id: parseInt(tag.id),
              name: tag.name,
              weight: tag.weight || 1.0
            }))
          })
        }
        // 递归处理子分类
        if (node.children && node.children.length > 0) {
          result.push(...flattenCategories(node.children, level + 1))
        }
      }
      return result
    }
    
    // 处理所有层级
    tagCategories.value = flattenCategories(res)
    availableTags.value = tagCategories.value.flatMap(cat => cat.tags)
    
    console.log('解析后的分类:', tagCategories.value)
    console.log('可用标签总数:', availableTags.value.length)
    
    if (availableTags.value.length === 0) {
      ElMessage.error('未能从多级结构中提取到标签')
    }
  } catch (error) {
    console.error('获取标签失败:', error)
    ElMessage.error('获取标签列表失败')
  } finally {
    loadingTags.value = false
  }
}

// 标签操作
const isTagSelected = (tagId) => {
  return selectedTags.value.some(t => t.tagId === tagId)
}

const addTag = (tag) => {
  if (isTagSelected(tag.id)) return
  selectedTags.value.push({
    tagId: tag.id,
    tagName: tag.name,
    weight: 1.0,
    isCore: 0
  })
}

const removeTag = (index) => {
  selectedTags.value.splice(index, 1)
}

// 图片上传
const handleUploadSuccess = (res) => {
  form.value.coverImageUrl = res.url
  ElMessage.success('上传成功')
}

const beforeUpload = (file) => {
  const isJpg = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isJpg) ElMessage.error('只支持 JPG/PNG 格式!')
  if (!isLt2M) ElMessage.error('图片大小不能超过 2MB!')
  return isJpg && isLt2M
}

// 提交表单
const submitForm = async () => {
  if (selectedTags.value.length === 0) {
    ElMessage.warning('至少选择一个标签')
    return
  }
  await formRef.value.validate()
  
  submitting.value = true
  try {
    const price = form.value.pointPrice === customPrice ? customPriceValue.value : form.value.pointPrice
    await createPackage({
      name: form.value.name,
      description: form.value.description,
      coverImageUrl: form.value.coverImageUrl,
      pointPrice: price,
      tags: selectedTags.value.map(t => ({
        tagId: t.tagId,
        weight: t.weight,
        isCore: t.isCore
      }))
    })
    ElMessage.success('创建成功！')
    router.push('/my-packages')
  } catch (error) {
    ElMessage.error('创建失败')
  } finally {
    submitting.value = false
  }
}

// 保存草稿
const saveDraft = () => {
  localStorage.setItem('package_draft', JSON.stringify({
    form: form.value,
    tags: selectedTags.value,
    savedAt: new Date().toISOString()
  }))
  ElMessage.success('草稿已保存')
}

// 初始化
onMounted(() => {
  loadTags()
  // 恢复草稿（可选）
  // const draft = localStorage.getItem('package_draft')
})
</script>

<style scoped>
/* 页面容器：统一规范、居中、留白 */
.create-package {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

/* ====================== 头部区域（UI核心优化） ====================== */
.page-header-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  margin-bottom: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f2f3f5;
}

.page-header-bar h1 {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #1f2329;
}

/* 返回按钮：高级质感，不突兀 */
.back-btn {
  border-radius: 8px;
  transition: all 0.3s ease;
}
.back-btn:hover {
  background: #f5f7fa;
  border-color: #c0c4cc;
}

.subtitle {
  color: #6e7583;
  font-size: 15px;
  margin-bottom: 32px;
}

/* 表单整体样式 */
.package-form {
  background: #ffffff;
  border-radius: 16px;
  padding: 28px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

/* 右侧卡片：视觉层级统一 */
.side-card {
  background: #fafbfc;
  border-radius: 12px;
  padding: 20px;
  border: 1px solid #f2f3f5;
}

/* ====================== 标签选择器 ====================== */
.tag-selector {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  border: 1px solid #e4e7ed;
  border-radius: 12px;
  padding: 20px;
  min-height: 450px;
  background: #fafbfc;
}

.selected-tags {
  border-right: 1px solid #e4e7ed;
  padding-right: 20px;
}

.selected-tag-item {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.tag-controls {
  margin-top: 10px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.weight-badge {
  background: rgba(255,255,255,0.3);
  padding: 0 6px;
  border-radius: 4px;
  margin-left: 6px;
  font-size: 12px;
}

.available-tags {
  padding-left: 8px;
  overflow-y: auto;
  max-height: 550px;
}

/* 标签加载/空状态 */
.tags-loading {
  padding: 60px 0;
  text-align: center;
  color: #909399;
  font-size: 14px;
}

.tags-empty {
  padding: 40px 0;
}

.tag-category {
  margin-bottom: 24px;
}

.category-name {
  font-weight: 600;
  color: #303133;
  margin-bottom: 10px;
  font-size: 14px;
}

.category-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.clickable-tag {
  cursor: pointer;
  transition: all 0.25s ease;
  border-radius: 6px;
}

.clickable-tag:hover {
  transform: scale(1.08);
  background: #e8f3ff;
  border-color: #409eff;
  color: #409eff;
}

.clickable-tag[disabled] {
  opacity: 0.5;
  cursor: not-allowed;
  transform: none;
}

/* ====================== 图片上传 ====================== */
.cover-uploader {
  border: 1px dashed #dcdfe6;
  border-radius: 10px;
  cursor: pointer;
  width: 100%;
  height: 220px;
  transition: all 0.3s ease;
}

.cover-uploader:hover {
  border-color: #409eff;
  background: #f5faff;
}

.cover-preview {
  width: 100%;
  height: 220px;
  object-fit: cover;
  border-radius: 10px;
}

.upload-placeholder {
  width: 100%;
  height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8c939d;
  gap: 8px;
}

.upload-tip {
  font-size: 12px;
  color: #c0c4cc;
}

/* ====================== 按钮区域 ====================== */
.form-actions {
  margin-top: 32px;
  display: flex;
  gap: 12px;
  justify-content: center;
}

.form-actions .el-button {
  border-radius: 8px;
}

/* ====================== 响应式适配 ====================== */
@media (max-width: 768px) {
  .tag-selector {
    grid-template-columns: 1fr;
  }
  .selected-tags {
    border-right: none;
    border-bottom: 1px solid #e4e7ed;
    padding-right: 0;
    padding-bottom: 20px;
  }
  .available-tags {
    padding-left: 0;
  }
}
</style>