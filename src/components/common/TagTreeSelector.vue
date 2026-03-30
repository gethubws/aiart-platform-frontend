<template>
  <div class="tag-tree-selector">
    <el-input
      v-model="searchText"
      placeholder="搜索标签..."
      prefix-icon="Search"
      clearable
      class="search-input"
    />
    
    <div class="tag-categories">
      <el-collapse v-model="activeNames">
        <el-collapse-item
          v-for="category in filteredCategories"
          :key="category.categoryId"
          :title="category.categoryName"
          :name="category.categoryId"
        >
          <div class="tag-list">
            <el-tag
              v-for="tag in category.tags"
              :key="tag.id"
              :type="isSelected(tag.id) ? 'primary' : 'info'"
              :effect="isSelected(tag.id) ? 'dark' : 'plain'"
              class="tag-item"
              @click="toggleTag(tag)"
            >
              {{ tag.name }}
              <span v-if="tag.usageCount" class="tag-count">({{ tag.usageCount }})</span>
            </el-tag>
          </div>
          
          <!-- 子分类 -->
          <div v-if="category.children && category.children.length" class="sub-categories">
            <tag-tree-selector
              :categories="category.children"
              :selected-ids="selectedIds"
              @change="handleSubChange"
              :is-sub="true"
            />
          </div>
        </el-collapse-item>
      </el-collapse>
    </div>
    
    <div class="selected-summary">
      <span>已选择 {{ selectedIds.length }} 个标签</span>
      <el-button type="primary" size="small" @click="emitGenerate">生成 Prompt</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  categories: {
    type: Array,
    default: () => []
  },
  selectedIds: {
    type: Array,
    default: () => []
  },
  isSub: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['change', 'generate'])

const searchText = ref('')
const activeNames = ref([])

// 过滤分类和标签
const filteredCategories = computed(() => {
  if (!searchText.value) return props.categories
  
  const keyword = searchText.value.toLowerCase()
  return props.categories.map(cat => {
    const filteredTags = cat.tags?.filter(tag => 
      tag.name.toLowerCase().includes(keyword)
    ) || []
    
    if (filteredTags.length > 0 || cat.categoryName.toLowerCase().includes(keyword)) {
      return { ...cat, tags: filteredTags }
    }
    return null
  }).filter(Boolean)
})

const isSelected = (tagId) => {
  return props.selectedIds.includes(tagId)
}

const toggleTag = (tag) => {
  const newIds = [...props.selectedIds]
  const index = newIds.indexOf(tag.id)
  
  if (index > -1) {
    newIds.splice(index, 1)
  } else {
    newIds.push(tag.id)
  }
  
  emit('change', newIds)
}

const handleSubChange = (ids) => {
  emit('change', ids)
}

const emitGenerate = () => {
  emit('generate')
}
</script>

<style scoped>
.tag-tree-selector {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
}

.search-input {
  margin-bottom: 20px;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 10px 0;
}

.tag-item {
  cursor: pointer;
  transition: all 0.3s;
}

.tag-item:hover {
  transform: translateY(-2px);
}

.tag-count {
  font-size: 12px;
  opacity: 0.7;
  margin-left: 4px;
}

.selected-summary {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sub-categories {
  padding-left: 20px;
  border-left: 2px solid #ebeef5;
  margin-top: 10px;
}
</style>