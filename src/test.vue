<script setup>
const artworks = ref([])
const page = ref(1)
const size = ref(20)
const loading = ref(false)
const hasMore = ref(true)

// 核心：滚动触发加载
const handleScroll = () => {
  const scrollHeight = document.documentElement.scrollHeight
  const scrollTop = document.documentElement.scrollTop
  const clientHeight = document.documentElement.clientHeight
  
  // 距离底部100px时触发加载
  if (scrollTop + clientHeight >= scrollHeight - 100) {
    loadArtworks()
  }
}

// 分页加载逻辑
const loadArtworks = async () => {
  if (loading.value || !hasMore.value) return
  
  loading.value = true
  try {
    const res = await getPublicArtworks({ page: page.value, size: size.value })
    if (res.records.length < size.value) {
      hasMore.value = false  // 无更多数据标记
    }
    artworks.value.push(...res.records)  // 追加而非替换，实现瀑布流效果
    page.value++
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadArtworks()
  window.addEventListener('scroll', handleScroll)  // 绑定滚动监听
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)  // 清理监听防止内存泄漏
})
</script>

<script setup>
const artwork = ref(null)
const route = useRoute()

onMounted(async () => {
  const artworkId = route.params.id
  artwork.value = await getArtworkDetail(artworkId)  // 获取ArtworkDetailVo
})

// 解析后端存储的JSON格式生成参数
const parseParams = (paramsJson) => {
  try {
    return JSON.parse(paramsJson)  // 解析generationParams为键值对
  } catch {
    return {}
  }
}

// 一键复制Prompt功能
const copyPrompt = () => {
  const text = `正向: ${artwork.value.promptText}\n负向: ${artwork.value.negativePrompt || '无'}`
  navigator.clipboard.writeText(text).then(() => {
    ElMessage.success('Prompt 已复制')
  })
}
</script>