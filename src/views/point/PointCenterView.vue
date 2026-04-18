<template>
  <div class="point-center">
    <!-- 统一美化头部：返回按钮 + 标题 + 描述 -->
    <div class="page-header-bar">
      <el-button circle @click="router.back()" class="back-btn">
        <el-icon><ArrowLeft /></el-icon>
      </el-button>
      <div class="header-content">
        <h1>积分中心</h1>
        <p>管理您的积分资产，支持风格包兑换与创作者收益</p>
      </div>
    </div>

    <div class="center-layout">
      <!-- 左侧：账户概览 -->
      <div class="balance-section">
        <el-card class="balance-card" shadow="hover">
          <div class="balance-header">
            <div class="balance-item main">
              <span class="label">可用余额</span>
              <span class="value highlight">{{ balance.availableBalance || 0 }}</span>
            </div>
            <div class="balance-item sub">
              <span class="label">冻结中</span>
              <span class="value">{{ balance.frozenBalance || 0 }}</span>
            </div>
            <div class="balance-item sub">
              <span class="label">累计收入</span>
              <span class="value income">{{ balance.totalEarned || 0 }}</span>
            </div>
            <div class="balance-item sub">
              <span class="label">累计支出</span>
              <span class="value expense">{{ balance.totalSpent || 0 }}</span>
            </div>
          </div>
          
          <div class="balance-actions">
            <el-button type="primary" size="large" @click="showRecharge = true">
              <el-icon><Plus /></el-icon>
              充值积分
            </el-button>
            <el-button size="large" @click="router.push('/market')">
              <el-icon><ShoppingBag /></el-icon>
              去兑换
            </el-button>
          </div>
        </el-card>
      </div>

      <!-- 右侧：流水记录 -->
      <div class="transaction-section">
        <el-card shadow="never">
          <template #header>
            <div class="card-header">
              <span>收支明细</span>
              <el-radio-group v-model="filterType" size="small">
                <el-radio-button label="">全部</el-radio-button>
                <el-radio-button label="1">充值</el-radio-button>
                <el-radio-button label="2">消费</el-radio-button>
                <el-radio-button label="3">收入</el-radio-button>
              </el-radio-group>
            </div>
          </template>

          <el-table :data="transactionList" v-loading="loading" style="width: 100%" border stripe>
            <el-table-column label="类型" width="100">
              <template #default="{ row }">
                <el-tag :type="getTransactionType(row.transactionType).type" size="small" round>
                  {{ getTransactionType(row.transactionType).label }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="变动" width="120">
              <template #default="{ row }">
                <span :class="row.amount > 0 ? 'amount-in' : 'amount-out'">
                  {{ row.amount > 0 ? '+' : '' }}{{ row.amount }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="余额" prop="balanceAfter" width="100" />
            <el-table-column label="说明" prop="description" min-width="180" show-overflow-tooltip />
            <el-table-column label="时间" width="160">
              <template #default="{ row }">
                {{ formatTime(row.createdAt) }}
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-wrapper">
            <el-pagination
              v-model:current-page="currentPage"
              v-model:page-size="pageSize"
              :total="total"
              :page-sizes="[10, 20, 50]"
              layout="total, sizes, prev, pager, next"
              @change="loadTransactions"
            />
          </div>
        </el-card>
      </div>
    </div>

    <!-- 充值对话框 -->
    <el-dialog v-model="showRecharge" title="充值积分" width="400px" center>
      <div class="recharge-content">
        <p class="recharge-tip">当前为模拟充值，用于测试 Phase 2 功能</p>
        <el-input-number 
          v-model="rechargeAmount" 
          :min="1" 
          :max="10000"
          :step="100"
          size="large"
          style="width: 100%"
        >
          <template #suffix>积分</template>
        </el-input-number>
        
        <div class="quick-amounts">
          <el-button 
            v-for="amt in [100, 500, 1000, 5000]" 
            :key="amt"
            @click="rechargeAmount = amt"
            size="small"
          >
            {{ amt }}
          </el-button>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="showRecharge = false">取消</el-button>
        <el-button type="primary" @click="handleRecharge" :loading="recharging">
          确认充值
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, ShoppingBag, ArrowLeft } from '@element-plus/icons-vue'
import { getPointBalance, getTransactionList, rechargePoints } from '@/api/point'
import { useUserStore } from '@/store/modules/user'

const router = useRouter()
const userStore = useUserStore()

const balance = ref({
  availableBalance: 0,
  frozenBalance: 0,
  totalEarned: 0,
  totalSpent: 0
})
const transactionList = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(20)
const total = ref(0)
const filterType = ref('')

const showRecharge = ref(false)
const rechargeAmount = ref(100)
const recharging = ref(false)

const loadBalance = async () => {
  try {
    const res = await getPointBalance()
    balance.value = res
    if (res.availableBalance !== undefined) {
      userStore.userInfo.pointBalance = res.availableBalance
    }
  } catch (error) {
    console.error('获取余额失败', error)
  }
}

const loadTransactions = async () => {
  loading.value = true
  try {
    const res = await getTransactionList({
      current: currentPage.value,
      size: pageSize.value,
      type: filterType.value || undefined
    })
    transactionList.value = res.records || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取流水失败', error)
  } finally {
    loading.value = false
  }
}

const getTransactionType = (type) => {
  const map = {
    1: { label: '充值', type: 'success' },
    2: { label: '消费', type: 'danger' },
    3: { label: '收入', type: 'warning' },
    4: { label: '冻结', type: 'info' },
    5: { label: '解冻', type: 'info' }
  }
  return map[type] || { label: '未知', type: 'info' }
}

const formatTime = (time) => {
  if (!time) return '-'
  return new Date(time).toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const handleRecharge = async () => {
  recharging.value = true
  try {
    await rechargePoints(rechargeAmount.value)
    ElMessage.success(`成功充值 ${rechargeAmount.value} 积分`)
    showRecharge.value = false
    await loadBalance()
    await loadTransactions()
  } catch (error) {
    ElMessage.error('充值失败')
  } finally {
    recharging.value = false
  }
}

onMounted(() => {
  loadBalance()
  loadTransactions()
})

watch(filterType, () => {
  currentPage.value = 1
  loadTransactions()
})
</script>

<style scoped>
.point-center {
  padding: 24px;
  max-width: 1200px;
  margin: 0 auto;
}

/* ====================== 统一美化头部 ====================== */
.page-header-bar {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: 28px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f2f3f5;
}

/* 返回按钮：高级质感，不融合背景 */
.back-btn {
  width: 42px;
  height: 42px;
  font-size: 20px;
  background: #f8f9fa;
  border: 1px solid #e4e7ed;
  transition: all 0.3s ease;
}
.back-btn:hover {
  background: #f0f2f5;
  border-color: #d0d3d9;
  transform: scale(1.05);
}

.header-content {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.header-content h1 {
  margin: 0;
  font-size: 26px;
  font-weight: 700;
  color: #1f2329;
}

.header-content p {
  margin: 0;
  color: #6e7583;
  font-size: 15px;
}

/* ====================== 布局 ====================== */
.center-layout {
  display: grid;
  grid-template-columns: 360px 1fr;
  gap: 24px;
}

/* 余额卡片 */
.balance-card {
  background: linear-gradient(135deg, #7c4dff 0%, #5c67ff 100%);
  color: white;
  border: none;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(124, 77, 255, 0.15);
}

.balance-card :deep(.el-card__body) {
  padding: 28px;
}

.balance-header {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 24px;
}

.balance-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.balance-item.main {
  grid-column: 1 / -1;
  margin-bottom: 8px;
}

.balance-item .label {
  font-size: 12px;
  opacity: 0.85;
}

.balance-item .value {
  font-size: 16px;
  font-weight: 600;
}

.balance-item .value.highlight {
  font-size: 36px;
  font-weight: bold;
}

.balance-item .value.income {
  color: #ffd700;
}

.balance-item .value.expense {
  color: #ffb6b6;
}

.balance-actions {
  display: flex;
  gap: 12px;
}

.balance-actions .el-button {
  flex: 1;
  border-radius: 8px;
}

/* 表格区域 */
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.amount-in {
  color: #67c23a;
  font-weight: bold;
}

.amount-out {
  color: #f56c6c;
  font-weight: bold;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: center;
}

/* 充值弹窗 */
.recharge-content {
  padding: 20px 0;
}

.recharge-tip {
  color: #909399;
  font-size: 13px;
  margin-bottom: 20px;
  text-align: center;
}

.quick-amounts {
  margin-top: 16px;
  display: flex;
  gap: 8px;
  justify-content: center;
}

/* 响应式 */
@media (max-width: 768px) {
  .center-layout {
    grid-template-columns: 1fr;
  }
}
</style>