<template>
  <div class="point-badge" :class="{ 'point-change': isAnimating }" @click="navigateToCenter">
    <el-icon class="coin-icon"><Coin /></el-icon>
    <span class="point-value">{{ formattedValue }}</span>
    <span v-if="showLabel" class="point-label">积分</span>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Coin } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/modules/user'

const props = defineProps({
  showLabel: {
    type: Boolean,
    default: false
  },
  size: {
    type: String,
    default: 'default' // small / default / large
  }
})

const router = useRouter()
const userStore = useUserStore()
const isAnimating = ref(false)
const prevBalance = ref(userStore.userInfo.pointBalance || 0)

// 格式化显示（如 1200 -> 1.2k）
const formattedValue = computed(() => {
  const balance = userStore.formattedPointBalance
  return balance
})

// 监听积分变化，触发动画
watch(() => userStore.userInfo.pointBalance, (newVal, oldVal) => {
  if (newVal !== oldVal && oldVal !== undefined) {
    isAnimating.value = true
    setTimeout(() => {
      isAnimating.value = false
    }, 600)
  }
})

const navigateToCenter = () => {
  router.push('/point-center')
}
</script>

<style scoped>
.point-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px 12px;
  background: linear-gradient(135deg, #ffd700 0%, #ffed4e 100%);
  border-radius: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  color: #8b4513;
  font-weight: 600;
  user-select: none;
}

.point-badge:hover {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(255, 215, 0, 0.4);
}

.coin-icon {
  font-size: 16px;
}

.point-value {
  font-size: 14px;
  min-width: 30px;
  text-align: center;
}

.point-label {
  font-size: 12px;
  margin-left: 2px;
}

/* 积分变动动画 */
.point-change {
  animation: pointPulse 0.6s ease;
}

@keyframes pointPulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); background: #ff6b6b; color: white; }
  100% { transform: scale(1); }
}

/* 尺寸变体 */
.point-badge.small {
  padding: 2px 8px;
  border-radius: 12px;
}
.point-badge.small .point-value {
  font-size: 12px;
}
.point-badge.large {
  padding: 6px 16px;
  border-radius: 20px;
}
.point-badge.large .point-value {
  font-size: 16px;
}
</style>