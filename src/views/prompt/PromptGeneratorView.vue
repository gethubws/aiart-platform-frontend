<template>
  <div class="prompt-generator">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-card shadow="hover">
              <template #header>
                <div class="card-header">
                  <span>选择标签</span>
                  <el-button type="primary" size="small" @click="handleGenerate">
                    <el-icon><MagicStick /></el-icon> 生成
                  </el-button>
                </div>
              </template>
              
              <tag-tree-selector 
                :categories="tagTree" 
                :selected-ids="selectedTagIds"
                @change="handleTagChange"
                @generate="handleGenerate"
              />
            </el-card>
          </el-col>
          
          <el-col :span="16">
            <prompt-display-card 
              v-if="promptResult"
              :prompt="promptResult.prompt"
              :negative-prompt="promptResult.negativePrompt"
              :used-tags="promptResult.usedTags"
              :suggested-params="{
                width: promptResult.suggestedWidth,
                height: promptResult.suggestedHeight,
                steps: promptResult.suggestedSteps,
                cfgScale: promptResult.suggestedCfgScale,
                sampler: promptResult.suggestedSampler
              }"
              @generate="goToGenerate"
            />
            
            <el-empty v-else description="选择左侧标签，点击生成Prompt" />
          </el-col>
        </el-row>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getTagTree } from '@/api/tag'
import { generatePrompt } from '@/api/prompt'
import NavBar from '@/components/layout/NavBar.vue'
import TagTreeSelector from '@/components/common/TagTreeSelector.vue'
import PromptDisplayCard from '@/components/common/PromptDisplayCard.vue'

const router = useRouter()
const tagTree = ref([])
const selectedTagIds = ref([])
const promptResult = ref(null)

onMounted(async () => {
  try {
    tagTree.value = await getTagTree()
  } catch (error) {
    console.error(error)
  }
})

const handleTagChange = (ids) => {
  selectedTagIds.value = ids
}

const handleGenerate = async () => {
  if (selectedTagIds.value.length === 0) {
    ElMessage.warning('请至少选择一个标签')
    return
  }
  
  try {
    const result = await generatePrompt({
      tagIds: selectedTagIds.value,
      includeNegativePrompt: true
    })
    promptResult.value = result
    ElMessage.success('Prompt生成成功')
  } catch (error) {
    console.error(error)
  }
}

const goToGenerate = () => {
  // 将生成的Prompt传递到AI生成页面
  router.push({
    path: '/ai-generate',
    query: {
      prompt: promptResult.value.prompt,
      negativePrompt: promptResult.value.negativePrompt
    }
  })
}
</script>

<style scoped>
.prompt-generator {
  min-height: 100vh;
  background: #f5f7fa;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>