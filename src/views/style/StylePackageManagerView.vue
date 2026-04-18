<template>
  <div class="my-packages">
    <div class="page-header">
      <div class="header-left">
        <el-button circle plain @click="router.back()" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <h1>我的风格包</h1>
      </div>
      <el-button type="primary" @click="router.push('/package-create')">
        <el-icon><Plus /></el-icon>
        创建新风格包
      </el-button>
    </div>

    <el-tabs v-model="activeTab" type="border-card" @tab-change="handleTabChange">
      <el-tab-pane label="全部" name="all" />
      <el-tab-pane label="已发布" name="published" />
      <el-tab-pane label="草稿" name="draft" />
      <el-tab-pane label="审核中" name="reviewing" />
    </el-tabs>

    <!-- 直接在这里写表格，不使用内嵌组件 -->
    <div v-loading="loading" class="table-container">
      <el-empty 
        v-if="packages.length === 0 && !loading" 
        description="暂无风格包，快去创建吧" 
        :image-size="80"
      >
        <el-button type="primary" @click="router.push('/package-create')">
          立即创建
        </el-button>
      </el-empty>
      
      <template v-else>
        <el-table :data="filteredPackages" style="width: 100%" border stripe>
          <el-table-column label="封面" width="100">
            <template #default="{ row }">
              <el-image 
                :src="row.coverImageUrl" 
                style="width: 60px; height: 60px; border-radius: 8px;" 
                fit="cover"
              >
                <template #error>
                  <div class="image-placeholder">无图</div>
                </template>
              </el-image>
            </template>
          </el-table-column>
          
          <el-table-column label="名称" prop="name" min-width="180" show-overflow-tooltip />
          
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" round size="small">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="价格" width="100">
            <template #default="{ row }">
              <span v-if="row.pointPrice === 0 || row.isFree">免费</span>
              <span v-else>{{ row.pointPrice }} 积分</span>
            </template>
          </el-table-column>
          
          <el-table-column label="下载" prop="totalDownloads" width="80" />
          
          <!-- 调整宽度适配发布按钮 -->
          <el-table-column label="操作" width="280" fixed="right">
            <template #default="{ row }">
              <el-button text type="primary" @click="viewPackage(row.id)">查看</el-button>
              
              <!-- 草稿状态：显示发布按钮 -->
              <el-button 
                v-if="row.status === 0" 
                text 
                type="success" 
                @click="handlePublish(row)"
              >
                发布
              </el-button>
              
              <!-- 草稿状态：编辑按钮 -->
              <el-button 
                v-if="row.status === 0" 
                text 
                @click="editPackage(row.id)"
              >
                编辑
              </el-button>
              
              <!-- 已发布状态：下架按钮 -->
              <el-button 
                v-if="row.status === 2" 
                text 
                type="danger" 
                @click="unpublish(row.id)">
                下架
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="pagination-wrapper" v-if="total > 0">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            layout="prev, pager, next, total"
            @change="loadData"
          />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, ArrowLeft } from '@element-plus/icons-vue'
// 1. 导入发布接口
import { getMyPackages, unpublishPackage, publishPackage } from '@/api/stylePackage'

const router = useRouter()

const activeTab = ref('all')
const packages = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 根据当前 Tab 过滤数据
const filteredPackages = computed(() => {
  if (activeTab.value === 'all') return packages.value
  const statusMap = { published: 2, draft: 0, reviewing: 1 }
  const targetStatus = statusMap[activeTab.value]
  return packages.value.filter(p => p.status === targetStatus)
})

const loadData = async () => {
  console.log('开始加载数据...')
  loading.value = true
  try {
    const res = await getMyPackages({
      current: currentPage.value,
      size: pageSize.value
    })
    console.log('API 返回:', res)
    packages.value = res.records || []
    total.value = res.total || 0
    console.log('赋值后 packages:', packages.value.length)
  } catch (error) {
    console.error('获取列表失败:', error)
    ElMessage.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

const handleTabChange = () => {
  // Tab 切换时重新加载（可选，如果前端过滤则不需要）
  // loadData()
}

const getStatusText = (status) => {
  const map = { 0: '草稿', 1: '审核中', 2: '已发布', 3: '已下架' }
  return map[status] || '未知'
}

const getStatusType = (status) => {
  const map = { 0: 'info', 1: 'warning', 2: 'success', 3: 'danger' }
  return map[status] || 'info'
}

const viewPackage = (id) => {
  router.push(`/market/package/${id}`)
}

const editPackage = (id) => {
  router.push(`/package-create?id=${id}&mode=edit`)
}

// 2. 发布风格包逻辑（已修复：自动携带 packageId）
const handlePublish = async (row) => {
  try {
    // 弹窗确认并设置价格（0表示免费）
    const { value: pointPrice } = await ElMessageBox.prompt(
      '设置兑换积分（0 表示免费）',
      '发布风格包',
      {
        confirmButtonText: '确认发布',
        cancelButtonText: '取消',
        inputPattern: /^\d+$/,
        inputErrorMessage: '请输入有效的数字',
        inputValue: row.pointPrice || 0
      }
    )
    
    // ✅ 修复：请求体同时传入 packageId + pointPrice
    await publishPackage(row.id, { 
      packageId: row.id,
      pointPrice: parseInt(pointPrice) 
    })
    
    ElMessage.success('发布成功')
    loadData()
  } catch (error) {
    if (error !== 'cancel' && error?.action !== 'confirm') {
      console.error('发布失败:', error)
      ElMessage.error(error.response?.data?.message || '发布失败')
    }
  }
}

const unpublish = async (id) => {
  try {
    await ElMessageBox.confirm('确定下架此风格包？', '提示', { type: 'warning' })
    await unpublishPackage(id)
    ElMessage.success('已下架')
    loadData()
  } catch {
    // 取消
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.my-packages {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f2f3f5;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.back-btn {
  font-size: 20px;
}

h1 {
  margin: 0;
  color: #303133;
}

.table-container {
  margin-top: 16px;
  min-height: 400px;
}

.image-placeholder {
  width: 60px;
  height: 60px;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  font-size: 12px;
  border-radius: 8px;
}

.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}
</style>