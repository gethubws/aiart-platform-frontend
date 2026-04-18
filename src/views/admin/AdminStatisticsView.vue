<template>
  <div class="admin-statistics">
    <el-container>
      <el-header>
        <nav-bar />
      </el-header>
      
      <el-main>
        <!-- 统计概览 -->
        <el-row :gutter="20" class="overview-row">
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-icon users">
                  <el-icon><User /></el-icon>
                </div>
                <div class="stat-details">
                  <div class="stat-value">{{ statistics.totalUsers || 0 }}</div>
                  <div class="stat-label">总用户数</div>
                  <div class="stat-change" :class="getChangeClass(statistics.userGrowth)">
                    {{ formatChange(statistics.userGrowth) }}
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-icon content">
                  <el-icon><Files /></el-icon>
                </div>
                <div class="stat-details">
                  <div class="stat-value">{{ statistics.totalContent || 0 }}</div>
                  <div class="stat-label">总内容数</div>
                  <div class="stat-change" :class="getChangeClass(statistics.contentGrowth)">
                    {{ formatChange(statistics.contentGrowth) }}
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-icon tasks">
                  <el-icon><Briefcase /></el-icon>
                </div>
                <div class="stat-details">
                  <div class="stat-value">{{ statistics.totalTasks || 0 }}</div>
                  <div class="stat-label">总任务数</div>
                  <div class="stat-change" :class="getChangeClass(statistics.taskGrowth)">
                    {{ formatChange(statistics.taskGrowth) }}
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="6">
            <el-card shadow="hover" class="stat-card">
              <div class="stat-content">
                <div class="stat-icon revenue">
                  <el-icon><Coin /></el-icon>
                </div>
                <div class="stat-details">
                  <div class="stat-value">{{ statistics.totalRevenue || 0 }}</div>
                  <div class="stat-label">总交易额</div>
                  <div class="stat-change" :class="getChangeClass(statistics.revenueGrowth)">
                    {{ formatChange(statistics.revenueGrowth) }}
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 时间筛选 -->
        <el-card shadow="hover" class="filter-card">
          <div class="filter-content">
            <span class="filter-label">时间范围：</span>
            <el-radio-group v-model="timeRange" @change="handleTimeRangeChange">
              <el-radio-button label="today">今日</el-radio-button>
              <el-radio-button label="week">本周</el-radio-button>
              <el-radio-button label="month">本月</el-radio-button>
              <el-radio-button label="quarter">本季</el-radio-button>
              <el-radio-button label="year">本年</el-radio-button>
            </el-radio-group>
            
            <el-date-picker
              v-model="customDateRange"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              style="margin-left: 20px; width: 300px"
              @change="handleCustomDateChange"
            />
          </div>
        </el-card>
        
        <!-- 图表区域 -->
        <el-row :gutter="20" class="charts-row">
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <template #header>
                <span>用户增长趋势</span>
              </template>
              <div class="chart-container">
                <div class="chart-placeholder">
                  <el-icon><TrendCharts /></el-icon>
                  <p>用户增长趋势图表</p>
                  <p class="chart-desc">展示平台用户数量随时间的变化趋势</p>
                </div>
              </div>
            </el-card>
          </el-col>
          <el-col :span="12">
            <el-card shadow="hover" class="chart-card">
              <template #header>
                <span>内容类型分布</span>
              </template>
              <div class="chart-container">
                <div class="chart-placeholder">
                  <el-icon><PieChart /></el-icon>
                  <p>内容类型分布图表</p>
                  <p class="chart-desc">展示不同类型内容的占比情况</p>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 详细统计 -->
        <el-row :gutter="20" class="detail-row">
          <el-col :span="12">
            <el-card shadow="hover" class="detail-card">
              <template #header>
                <span>用户活跃度</span>
              </template>
              <div class="detail-content">
                <el-table :data="userActivityData" v-loading="loading">
                  <el-table-column prop="date" label="日期" width="120" />
                  <el-table-column prop="newUsers" label="新增用户" width="100" />
                  <el-table-column prop="activeUsers" label="活跃用户" width="100" />
                  <el-table-column prop="retentionRate" label="留存率" width="100">
                    <template #default="{ row }">
                      {{ row.retentionRate }}%
                    </template>
                  </el-table-column>
                  <el-table-column prop="avgSession" label="平均时长" width="120">
                    <template #default="{ row }">
                      {{ row.avgSession }}分钟
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-card>
          </el-col>
          
          <el-col :span="12">
            <el-card shadow="hover" class="detail-card">
              <template #header>
                <span>内容统计</span>
              </template>
              <div class="detail-content">
                <el-table :data="contentStatsData" v-loading="loading">
                  <el-table-column prop="type" label="内容类型" width="120" />
                  <el-table-column prop="count" label="数量" width="100" />
                  <el-table-column prop="growth" label="增长率" width="100">
                    <template #default="{ row }">
                      <span :class="getGrowthClass(row.growth)">
                        {{ row.growth > 0 ? '+' : '' }}{{ row.growth }}%
                      </span>
                    </template>
                  </el-table-column>
                  <el-table-column prop="avgRating" label="平均评分" width="100">
                    <template #default="{ row }">
                      <el-rate 
                        v-model="row.avgRating" 
                        disabled 
                        show-score 
                        text-color="#ff9900" 
                        score-template="{value}"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column prop="engagement" label="互动率" width="100">
                    <template #default="{ row }">
                      {{ row.engagement }}%
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-card>
          </el-col>
        </el-row>
        
        <!-- 导出功能 -->
        <el-card shadow="hover" class="export-card">
          <template #header>
            <span>数据导出</span>
          </template>
          <div class="export-content">
            <el-button type="primary" @click="exportData('excel')">
              <el-icon><Document /></el-icon>
              导出Excel
            </el-button>
            <el-button type="success" @click="exportData('csv')">
              <el-icon><DocumentCopy /></el-icon>
              导出CSV
            </el-button>
            <el-button type="info" @click="exportData('pdf')">
              <el-icon><Printer /></el-icon>
              导出PDF
            </el-button>
            <el-button type="warning" @click="refreshData">
              <el-icon><Refresh /></el-icon>
              刷新数据
            </el-button>
          </div>
        </el-card>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  User, 
  Files, 
  Briefcase, 
  Coin,
  TrendCharts,
  PieChart,
  Document,
  DocumentCopy,
  Printer,
  Refresh
} from '@element-plus/icons-vue'
import NavBar from '@/components/layout/NavBar.vue'

// 响应式数据
const loading = ref(false)
const timeRange = ref('month')
const customDateRange = ref([])
const statistics = ref({})
const userActivityData = ref([])
const contentStatsData = ref([])

// 模拟统计数据
const mockStatistics = {
  totalUsers: 12543,
  userGrowth: 12.5,
  totalContent: 8921,
  contentGrowth: 8.3,
  totalTasks: 1567,
  taskGrowth: 25.7,
  totalRevenue: 892450,
  revenueGrowth: 18.2
}

// 模拟用户活跃数据
const mockUserActivity = [
  { date: '04-15', newUsers: 45, activeUsers: 1234, retentionRate: 78.5, avgSession: 25 },
  { date: '04-14', newUsers: 38, activeUsers: 1189, retentionRate: 76.2, avgSession: 23 },
  { date: '04-13', newUsers: 42, activeUsers: 1210, retentionRate: 77.8, avgSession: 26 },
  { date: '04-12', newUsers: 51, activeUsers: 1256, retentionRate: 79.1, avgSession: 28 },
  { date: '04-11', newUsers: 39, activeUsers: 1198, retentionRate: 75.9, avgSession: 22 }
]

// 模拟内容统计数据
const mockContentStats = [
  { type: '艺术作品', count: 5678, growth: 15.2, avgRating: 4.2, engagement: 34.5 },
  { type: '企业任务', count: 1567, growth: 25.7, avgRating: 4.5, engagement: 42.3 },
  { type: '用户评论', count: 8921, growth: 8.3, avgRating: 4.0, engagement: 28.7 },
  { type: '风格包', count: 1234, growth: 18.9, avgRating: 4.3, engagement: 37.2 }
]

// 工具方法
const getChangeClass = (change) => {
  if (change > 0) return 'positive'
  if (change < 0) return 'negative'
  return 'neutral'
}

const formatChange = (change) => {
  if (change > 0) return `+${change.toFixed(1)}%`
  if (change < 0) return `${change.toFixed(1)}%`
  return '0%'
}

const getGrowthClass = (growth) => {
  if (growth > 0) return 'growth-positive'
  if (growth < 0) return 'growth-negative'
  return 'growth-neutral'
}

// 事件处理
const handleTimeRangeChange = (range) => {
  loading.value = true
  console.log('切换时间范围:', range)
  
  // 模拟数据加载
  setTimeout(() => {
    // 这里应该是根据时间范围重新加载数据
    statistics.value = { ...mockStatistics }
    userActivityData.value = [...mockUserActivity]
    contentStatsData.value = [...mockContentStats]
    loading.value = false
  }, 500)
}

const handleCustomDateChange = (dates) => {
  if (dates && dates.length === 2) {
    console.log('自定义日期范围:', dates)
    // 这里应该根据自定义日期范围加载数据
  }
}

const exportData = (format) => {
  ElMessage.success(`正在导出${format.toUpperCase()}格式数据...`)
  // 这里应该是数据导出逻辑
}

const refreshData = () => {
  loading.value = true
  console.log('刷新数据...')
  
  // 模拟数据刷新
  setTimeout(() => {
    statistics.value = { ...mockStatistics }
    userActivityData.value = [...mockUserActivity]
    contentStatsData.value = [...mockContentStats]
    loading.value = false
    ElMessage.success('数据已刷新')
  }, 800)
}

// 初始化数据
const initData = () => {
  loading.value = true
  
  setTimeout(() => {
    statistics.value = { ...mockStatistics }
    userActivityData.value = [...mockUserActivity]
    contentStatsData.value = [...mockContentStats]
    loading.value = false
  }, 1000)
}

// 生命周期
onMounted(() => {
  initData()
})
</script>

<style scoped>
.admin-statistics {
  min-height: 100vh;
  background: #f5f7fa;
}

.overview-row {
  margin-bottom: 20px;
}

.stat-card {
  cursor: pointer;
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-content {
  display: flex;
  align-items: center;
  gap: 16px;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  color: white;
}

.stat-icon.users {
  background: linear-gradient(135deg, #409eff, #337ecc);
}

.stat-icon.content {
  background: linear-gradient(135deg, #67c23a, #529b2e);
}

.stat-icon.tasks {
  background: linear-gradient(135deg, #e6a23c, #b8822a);
}

.stat-icon.revenue {
  background: linear-gradient(135deg, #f56c6c, #c45656);
}

.stat-details {
  flex: 1;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}

.stat-change {
  font-size: 12px;
  font-weight: 500;
}

.stat-change.positive {
  color: #67c23a;
}

.stat-change.negative {
  color: #f56c6c;
}

.stat-change.neutral {
  color: #909399;
}

.filter-card {
  margin-bottom: 20px;
}

.filter-content {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.filter-label {
  font-weight: 500;
  color: #303133;
}

.charts-row {
  margin-bottom: 20px;
}

.chart-card {
  height: 300px;
}

.chart-container {
  height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.chart-placeholder {
  text-align: center;
  color: #909399;
}

.chart-placeholder .el-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.chart-desc {
  font-size: 12px;
  margin-top: 8px;
  color: #c0c4cc;
}

.detail-row {
  margin-bottom: 20px;
}

.detail-card {
  height: 400px;
  display: flex;
  flex-direction: column;
}

.detail-content {
  flex: 1;
  overflow-y: auto;
}

.growth-positive {
  color: #67c23a;
}

.growth-negative {
  color: #f56c6c;
}

.growth-neutral {
  color: #909399;
}

.export-card {
  margin-top: 20px;
}

.export-content {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

@media (max-width: 1200px) {
  .overview-row .el-col {
    margin-bottom: 20px;
  }
  
  .charts-row .el-col {
    margin-bottom: 20px;
  }
  
  .detail-row .el-col {
    margin-bottom: 20px;
  }
}

@media (max-width: 768px) {
  .filter-content {
    flex-direction: column;
    align-items: flex-start;
  }
  
  .export-content {
    flex-direction: column;
  }
  
  .export-content .el-button {
    width: 100%;
  }
}
</style>