<template>
  <div class="task-market">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <!-- 搜索和筛选区域 -->
        <el-card shadow="hover" class="search-card">
          <el-form :model="searchForm" inline>
            <el-form-item>
              <el-input
                v-model="searchForm.keyword"
                placeholder="搜索任务标题或描述"
                clearable
                style="width: 300px"
                @keyup.enter="handleSearch"
              >
                <template #append>
                  <el-button @click="handleSearch">
                    <el-icon><Search /></el-icon>
                  </el-button>
                </template>
              </el-input>
            </el-form-item>
            
            <el-form-item label="任务类型">
              <el-select v-model="searchForm.taskType" placeholder="全部类型" clearable>
                <el-option label="单次任务" :value="1" />
                <el-option label="长期合作" :value="2" />
                <el-option label="竞赛任务" :value="3" />
              </el-select>
            </el-form-item>
            
            <el-form-item label="预算范围">
              <el-input-number
                v-model="searchForm.minBudget"
                placeholder="最低"
                :min="0"
                style="width: 120px"
              />
              <span style="margin: 0 10px">-</span>
              <el-input-number
                v-model="searchForm.maxBudget"
                placeholder="最高"
                :min="0"
                style="width: 120px"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="handleSearch">搜索</el-button>
              <el-button @click="resetSearch">重置</el-button>
            </el-form-item>
          </el-form>
        </el-card>
        
        <!-- 热门任务 -->
        <el-card shadow="hover" class="hot-tasks-card" v-if="hotTasks.length > 0">
          <template #header>
            <span>🔥 热门任务</span>
          </template>
          <el-row :gutter="20">
            <el-col 
              v-for="task in hotTasks" 
              :key="task.id" 
              :xs="24" 
              :sm="12" 
              :md="8" 
              :lg="6"
              class="hot-task-col"
            >
              <task-card :task="task" />
            </el-col>
          </el-row>
        </el-card>
        
        <!-- 任务列表 -->
        <el-card shadow="hover">
          <template #header>
            <div class="list-header">
              <span>全部任务 ({{ total }})</span>
              <div class="sort-options">
                <el-radio-group v-model="sortBy" @change="handleSortChange">
                  <el-radio-button label="newest">最新发布</el-radio-button>
                  <el-radio-button label="budget">预算最高</el-radio-button>
                  <el-radio-button label="deadline">即将截止</el-radio-button>
                  <el-radio-button label="participants">参与最多</el-radio-button>
                </el-radio-group>
              </div>
            </div>
          </template>
          
          <el-row :gutter="20" v-loading="loading">
            <el-col 
              v-for="task in taskList" 
              :key="task.id" 
              :xs="24" 
              :sm="12" 
              :md="8" 
              :lg="6"
              class="task-col"
            >
              <task-card :task="task" />
            </el-col>
            
            <el-col :span="24" v-if="taskList.length === 0 && !loading">
              <el-empty description="暂无任务" />
            </el-col>
          </el-row>
          
          <div class="pagination-container" v-if="total > 0">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :page-sizes="[12, 24, 36, 48]"
              :total="total"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleSizeChange"
              @current-change="handleCurrentChange"
            />
          </div>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from 'vue'
import { Search } from '@element-plus/icons-vue'
import NavBar from '@/components/layout/NavBar.vue'
import TaskCard from '@/components/task/TaskCard.vue'
import { getPublicTasks, getHotTasks, searchTasks } from '@/api/enterpriseTask'

// 搜索表单
const searchForm = reactive({
  keyword: '',
  taskType: null,
  minBudget: null,
  maxBudget: null
})

// 列表数据
const loading = ref(false)
const taskList = ref([])
const hotTasks = ref([])
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)
const sortBy = ref('newest')

// 获取热门任务
const fetchHotTasks = async () => {
  try {
    const response = await getHotTasks(8)
    hotTasks.value = response.data || []
  } catch (error) {
    console.error('获取热门任务失败', error)
  }
}

// 获取任务列表
const fetchTasks = async () => {
  loading.value = true
  try {
    const params = {
      current: currentPage.value,
      size: pageSize.value,
      keyword: searchForm.keyword || undefined,
      taskType: searchForm.taskType || undefined,
      minBudget: searchForm.minBudget || undefined,
      maxBudget: searchForm.maxBudget || undefined,
      sortBy: sortBy.value
    }
    
    // 如果有搜索条件，使用搜索接口
    const hasSearch = searchForm.keyword || searchForm.taskType || searchForm.minBudget || searchForm.maxBudget
    const apiFunc = hasSearch ? searchTasks : getPublicTasks
    
    const response = await apiFunc(params)
    taskList.value = response.data?.records || []
    total.value = response.data?.total || 0
  } catch (error) {
    console.error('获取任务列表失败', error)
  } finally {
    loading.value = false
  }
}

// 搜索处理
const handleSearch = () => {
  currentPage.value = 1
  fetchTasks()
}

// 重置搜索
const resetSearch = () => {
  searchForm.keyword = ''
  searchForm.taskType = null
  searchForm.minBudget = null
  searchForm.maxBudget = null
  currentPage.value = 1
  fetchTasks()
}

// 排序处理
const handleSortChange = () => {
  currentPage.value = 1
  fetchTasks()
}

// 分页处理
const handleSizeChange = (val) => {
  pageSize.value = val
  fetchTasks()
}

const handleCurrentChange = (val) => {
  currentPage.value = val
  fetchTasks()
}

// 生命周期
onMounted(() => {
  fetchHotTasks()
  fetchTasks()
})

// 监听分页变化
watch([currentPage, pageSize], () => {
  fetchTasks()
})
</script>

<style scoped>
.task-market {
  min-height: 100vh;
  background: #f5f7fa;
}

.search-card {
  margin-bottom: 20px;
}

.hot-tasks-card {
  margin-bottom: 20px;
}

.hot-task-col {
  margin-bottom: 20px;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sort-options {
  display: flex;
  align-items: center;
}

.task-col {
  margin-bottom: 20px;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

@media (max-width: 768px) {
  .list-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .sort-options {
    width: 100%;
    overflow-x: auto;
  }
}
</style>