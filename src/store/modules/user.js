import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { getUserInfo } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  // State（合并后：保留原有 + 新增积分、昵称、头像）
  const token = ref(localStorage.getItem('token') || '')
  const userInfo = ref({
    id: null,
    username: '',
    nickname: '',
    avatarUrl: '',
    pointBalance: 0  // Phase 2 新增：积分余额
  })
  
  // Getters（合并后：保留原有 + 新增显示名称、格式化积分）
  const isLoggedIn = computed(() => !!token.value)
  const username = computed(() => userInfo.value?.username || '')
  const displayName = computed(() => userInfo.value.nickname || userInfo.value.username)
  
  // 新增：格式化积分显示（超过1000显示为 1.2k）
  const formattedPointBalance = computed(() => {
    const balance = userInfo.value.pointBalance || 0
    if (balance >= 10000) {
      return (balance / 10000).toFixed(1) + 'w'
    } else if (balance >= 1000) {
      return (balance / 1000).toFixed(1) + 'k'
    }
    return balance.toString()
  })
  
  // Actions（合并后：保留原有 + 新增更新积分）
  const setToken = (newToken) => {
    token.value = newToken
    localStorage.setItem('token', newToken)
  }
  
  const clearToken = () => {
    token.value = ''
    userInfo.value = { id: null, username: '', nickname: '', avatarUrl: '', pointBalance: 0 }
    localStorage.removeItem('token')
  }
  
  const fetchUserInfo = async () => {
    if (!token.value) return
    try {
      const res = await getUserInfo()
      // 自动合并后端返回数据，兼容驼峰/下划线字段
      userInfo.value = {
        ...userInfo.value,
        ...res,
        pointBalance: res.pointBalance || res.point_balance || 0
      }
      return res
    } catch (error) {
      clearToken()
      console.error('获取用户信息失败', error)
      throw error
    }
  }

  // 新增：本地更新积分
  const updatePointBalance = (delta) => {
    userInfo.value.pointBalance = (userInfo.value.pointBalance || 0) + delta
  }
  
  return {
    // 全部导出，旧代码不影响
    token,
    userInfo,
    isLoggedIn,
    username,
    displayName,
    formattedPointBalance,
    setToken,
    clearToken,
    fetchUserInfo,
    updatePointBalance
  }
})