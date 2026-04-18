<template>
  <div class="point-orders">
    <!-- 页面头部：返回键 + 标题 -->
    <div class="page-header">
      <div class="header-left">
        <el-button circle plain @click="router.back()" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <h1>兑换订单</h1>
      </div>
      <el-button type="primary" @click="router.push('/market')">
        <el-icon><ShoppingCart /></el-icon>
        去兑换
      </el-button>
    </div>

    <!-- 统计卡片 -->
    <div class="stats-row" v-if="!loading">
      <el-card shadow="hover" class="stat-card">
        <div class="stat-value">{{ stats.pending }}</div>
        <div class="stat-label">待支付</div>
      </el-card>
      <el-card shadow="hover" class="stat-card">
        <div class="stat-value">{{ stats.completed }}</div>
        <div class="stat-label">已完成</div>
      </el-card>
      <el-card shadow="hover" class="stat-card">
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">总订单</div>
      </el-card>
    </div>

    <!-- 订单表格 -->
    <div class="table-container" v-loading="loading">
      <el-empty 
        v-if="orders.length === 0 && !loading" 
        description="暂无兑换订单" 
        :image-size="100"
      >
        <el-button type="primary" @click="router.push('/market')">
          去风格包市场看看
        </el-button>
      </el-empty>

      <template v-else>
        <el-table :data="orders" border stripe style="width: 100%">
          <el-table-column prop="orderNo" label="订单号" width="180" show-overflow-tooltip />
          
          <el-table-column label="风格包" min-width="200">
            <template #default="{ row }">
              <div class="package-info">
                <el-image 
                  v-if="row.packageSnapshot?.coverImageUrl"
                  :src="row.packageSnapshot.coverImageUrl" 
                  style="width: 40px; height: 40px; border-radius: 4px; margin-right: 8px;" 
                  fit="cover"
                />
                <span v-if="row.packageSnapshot">{{ row.packageSnapshot.name }}</span>
                <span v-else class="text-gray">风格包 #{{ row.packageId }}</span>
              </div>
            </template>
          </el-table-column>
          
          <el-table-column label="消耗积分" width="120" align="center">
            <template #default="{ row }">
              <span class="point-cost">-{{ row.pointAmount }}</span>
            </template>
          </el-table-column>
          
          <el-table-column label="状态" width="100" align="center">
            <template #default="{ row }">
              <el-tag 
                :type="getStatusType(row.status)" 
                size="small"
                round
              >
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column label="创建时间" width="160">
            <template #default="{ row }">
              {{ formatDate(row.createdAt) }}
            </template>
          </el-table-column>
          
          <el-table-column label="操作" width="200" fixed="right">
            <template #default="{ row }">
              <el-button 
                v-if="row.status === 0" 
                text 
                type="primary" 
                size="small"
                @click="handlePay(row)"
              >
                去支付
              </el-button>
              <el-button 
                v-if="row.status === 0" 
                text 
                size="small"
                @click="handleCancel(row.orderNo)"
              >
                取消
              </el-button>
              <el-button 
                v-if="row.status === 1" 
                text 
                type="success" 
                size="small"
                @click="viewPackage(row.packageId)"
              >
                去使用
              </el-button>
              <span v-if="row.status === 2" class="text-gray">已取消</span>
            </template>
          </el-table-column>
        </el-table>

        <!-- 分页 -->
        <div class="pagination-wrapper" v-if="total > 0">
          <el-pagination
            v-model:current-page="currentPage"
            v-model:page-size="pageSize"
            :total="total"
            :page-sizes="[10, 20, 50]"
            layout="prev, pager, next, sizes, total"
            @change="loadOrders"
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
import { ArrowLeft, ShoppingCart } from '@element-plus/icons-vue'
import { 
  getOrderList, 
  cancelOrder, 
  payOrder,
  getPointBalance 
} from '@/api/point'

const router = useRouter()

const orders = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 统计信息
const stats = computed(() => {
  const pending = orders.value.filter(o => o.status === 0).length
  const completed = orders.value.filter(o => o.status === 1).length
  return {
    pending,
    completed,
    total: total.value
  }
})

// 加载订单列表
const loadOrders = async () => {
  loading.value = true
  try {
    const res = await getOrderList({
      current: currentPage.value,
      size: pageSize.value
    })
    orders.value = res.records || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取订单列表失败:', error)
    ElMessage.error('获取订单列表失败')
  } finally {
    loading.value = false
  }
}

// 状态文本映射
const getStatusText = (status) => {
  const map = { 0: '待支付', 1: '已完成', 2: '已取消' }
  return map[status] || '未知'
}

// 状态标签类型
const getStatusType = (status) => {
  const map = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || 'info'
}

// 格式化日期
const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// 支付订单
const handlePay = async (row) => {
  try {
    await ElMessageBox.confirm(
      `确认支付 ${row.pointAmount} 积分兑换 "${row.packageSnapshot?.name || '风格包'}"？`,
      '确认支付',
      {
        confirmButtonText: '确认支付',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await payOrder(row.orderNo)
    ElMessage.success('支付成功')
    loadOrders()  // 刷新列表
    // 可选：刷新积分余额（如果全局状态管理）
  } catch (error) {
    if (error !== 'cancel') {
      console.error('支付失败:', error)
      ElMessage.error(error.response?.data?.message || '支付失败')
    }
  }
}

// 取消订单
const handleCancel = async (orderNo) => {
  try {
    await ElMessageBox.confirm('确定取消此订单？', '提示', { 
      type: 'warning',
      confirmButtonText: '确认取消'
    })
    await cancelOrder(orderNo)
    ElMessage.success('已取消')
    loadOrders()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消失败:', error)
      ElMessage.error(error.response?.data?.message || '取消失败')
    }
  }
}

// 查看风格包详情
const viewPackage = (packageId) => {
  router.push(`/market/package/${packageId}`)
}

onMounted(() => {
  loadOrders()
})
</script>

<style scoped>
.point-orders {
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
  font-size: 20px;
  font-weight: 600;
}

.stats-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #409eff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.table-container {
  min-height: 400px;
}

.package-info {
  display: flex;
  align-items: center;
}

.point-cost {
  color: #f56c6c;
  font-weight: bold;
  font-size: 16px;
}

.text-gray {
  color: #909399;
  font-size: 13px;
}

.pagination-wrapper {
  margin-top: 24px;
  display: flex;
  justify-content: center;
}

:deep(.el-table .cell) {
  display: flex;
  align-items: center;
}
</style>