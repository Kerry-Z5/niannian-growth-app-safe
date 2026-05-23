// 全局数据管理
const App = {
  events: [],
  compliments: [],
  intentions: [],
  flowers: ['sunflower', 'daisy', 'jasmine', 'tulip', 'mint'],
  flowerNames: ['向日葵', '雏菊', '茉莉', '郁金香', '薄荷'],
  flowerEmojis: {
    sunflower: '🌻',
    daisy: '🌼',
    jasmine: '🌸',
    tulip: '🌷',
    mint: '🌿'
  },
  tags: ['自我提升', '健康自律', '生活秩序', '治愈滋养', '微小习惯'],
  customTags: [],
  complimentTags: ['小事高光', '情绪自洽', '成长突破', '自律完成', '爱己时刻'],
  currentEventId: null,

  // 加载数据
  loadData: function() {
    try {
      const eventsData = localStorage.getItem('events')
      const complimentsData = localStorage.getItem('compliments')
      const customTagsData = localStorage.getItem('customTags')
      const intentionsData = localStorage.getItem('intentions')
      if (eventsData) {
        this.events = JSON.parse(eventsData)
      }
      if (complimentsData) {
        this.compliments = JSON.parse(complimentsData)
      }
      if (customTagsData) {
        this.customTags = JSON.parse(customTagsData)
      }
      if (intentionsData) {
        this.intentions = JSON.parse(intentionsData)
      }
    } catch (e) {
      console.error('加载数据失败:', e)
    }
  },

  // 保存自定义标签
  saveCustomTags: function() {
    try {
      localStorage.setItem('customTags', JSON.stringify(this.customTags))
    } catch (e) {
      console.error('保存自定义标签失败:', e)
    }
  },

  // 添加自定义标签
  addCustomTag: function(tagName) {
    if (!tagName.trim()) return false
    if (this.tags.includes(tagName.trim())) return false
    if (this.customTags.includes(tagName.trim())) return false
    
    this.customTags.push(tagName.trim())
    this.saveCustomTags()
    return true
  },

  // 获取所有标签（内置 + 自定义）
  getAllTags: function() {
    return [...this.tags, ...this.customTags]
  },

  // 保存事件
  saveEvents: function() {
    try {
      localStorage.setItem('events', JSON.stringify(this.events))
    } catch (e) {
      console.error('保存事件失败:', e)
    }
  },

  // 保存夸夸
  saveCompliments: function() {
    try {
      localStorage.setItem('compliments', JSON.stringify(this.compliments))
    } catch (e) {
      console.error('保存夸夸失败:', e)
    }
  },

  // 添加事件
  addEvent: function(event) {
    const existingEvent = this.events.find(e => e.name === event.name)
    if (existingEvent) {
      existingEvent.count++
    } else {
      const flowerIndex = this.events.length % this.flowers.length
      const newEvent = {
        id: Date.now(),
        name: event.name,
        purpose: event.purpose || '',
        tag: event.tag || '自我提升',
        flower: this.flowers[flowerIndex],
        flowerName: this.flowerNames[flowerIndex],
        count: 1,
        nutrients: 0,
        totalMinutes: 0,
        checkins: 0,
        createdAt: new Date().toISOString(),
        records: []
      }
      this.events.push(newEvent)
    }
    this.saveEvents()
    return existingEvent ? existingEvent : this.events[this.events.length - 1]
  },

  // 添加打卡
  addCheckin: function(eventId, minutes, checkins) {
    const event = this.events.find(e => e.id === eventId)
    if (event) {
      const nutrientChange = Math.floor(minutes / 10) + checkins * 2
      event.totalMinutes += minutes
      event.checkins += checkins
      event.nutrients += nutrientChange
      
      const record = {
        id: Date.now(),
        date: new Date().toISOString(),
        minutes: minutes,
        checkins: checkins,
        nutrients: nutrientChange
      }
      event.records.push(record)
      this.saveEvents()
    }
    return event
  },

  // 获取生长阶段
  getGrowthStage: function(nutrients) {
    if (nutrients < 20) return { stage: 0, name: '种子' }
    if (nutrients < 50) return { stage: 1, name: '发芽' }
    if (nutrients < 80) return { stage: 2, name: '长叶' }
    if (nutrients < 100) return { stage: 3, name: '花苞' }
    if (nutrients < 150) return { stage: 4, name: '盛开' }
    return { stage: 5, name: '繁茂' }
  },

  // 获取生长百分比
  getGrowthPercent: function(nutrients) {
    return Math.min((nutrients / 150) * 100, 100)
  },

  // 添加夸夸
  addCompliment: function(compliment) {
    const newCompliment = {
      id: Date.now(),
      content: compliment.content,
      tag: compliment.tag || '小事高光',
      source: compliment.source || 'self',
      likes: compliment.likes || 0,
      createdAt: new Date().toISOString()
    }
    this.compliments.push(newCompliment)
    this.saveCompliments()
    return newCompliment
  },

  // 点赞夸夸
  likeCompliment: function(id) {
    const compliment = this.compliments.find(c => c.id === id)
    if (compliment) {
      compliment.likes++
      this.saveCompliments()
    }
    return compliment
  },

  // 删除夸夸
  deleteCompliment: function(id) {
    const index = this.compliments.findIndex(c => c.id === id)
    if (index !== -1) {
      this.compliments.splice(index, 1)
      this.saveCompliments()
    }
  },

  // 分析天赋（预留功能）
  analyzeTalents: function() {
    const tagCounts = {}
    this.compliments.forEach(c => {
      tagCounts[c.tag] = (tagCounts[c.tag] || 0) + 1
    })

    const sortedTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])
    return {
      topTags: sortedTags.slice(0, 3),
      totalRecords: this.compliments.length,
      message: currentLang === 'zh'
        ? '根据你的夸夸记录，你可能在这些方面有天赋：'
        : 'Based on your compliments, you might have talents in these areas:'
    }
  },

  // 获取今日TOP3
  getTodayTop3: function() {
    const today = new Date().toDateString()
    const todayEvents = this.events.map(e => {
      const todayRecords = e.records.filter(r => new Date(r.date).toDateString() === today)
      const todayCheckins = todayRecords.reduce((sum, r) => sum + r.checkins, 0)
      return { ...e, todayCheckins }
    })
    return todayEvents.sort((a, b) => b.count - a.count).slice(0, 3)
  },

  // 获取今日数据汇总
  getTodayData: function() {
    const today = new Date().toDateString()
    let todayCount = 0
    let todayCheckins = 0
    let todayNutrients = 0

    this.events.forEach(e => {
      todayCount += e.count
      const todayRecords = e.records.filter(r => new Date(r.date).toDateString() === today)
      todayCheckins += todayRecords.reduce((sum, r) => sum + r.checkins, 0)
      todayNutrients += todayRecords.reduce((sum, r) => sum + r.nutrients, 0)
    })

    return { todayCount, todayCheckins, todayNutrients }
  },

  // 获取期待列表
  getIntentions: function() {
    return this.intentions
  },

  // 添加期待
  addIntention: function(text) {
    this.intentions.unshift({
      id: Date.now(),
      text: text,
      done: false,
      createdAt: new Date().toISOString()
    })
    this.saveIntentions()
    return this.intentions[0]
  },

  // 切换期待完成状态
  toggleIntention: function(index) {
    if (this.intentions[index]) {
      this.intentions[index].done = !this.intentions[index].done
      this.saveIntentions()
    }
    return this.intentions[index]
  },

  // 保存期待列表
  saveIntentions: function() {
    try {
      localStorage.setItem('intentions', JSON.stringify(this.intentions))
    } catch (e) {
      console.error('保存期待失败:', e)
    }
  },

  // 获取排行列表
  getRankList: function(period) {
    let filtered = [...this.events]
    const now = new Date()
    let startDate

    switch (period) {
      case 'today':
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
        break
      case 'week':
        const day = now.getDay() || 7
        startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + 1)
        break
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1)
        break
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1)
        break
    }

    if (startDate) {
      filtered = filtered.map(e => {
        const periodRecords = e.records.filter(r => new Date(r.date) >= startDate)
        const periodCount = periodRecords.reduce((sum, r) => sum + r.checkins, 0) + e.count
        return { ...e, periodCount }
      }).filter(e => e.periodCount > 0)
    } else {
      filtered = filtered.map(e => ({ ...e, periodCount: e.count }))
    }

    return filtered.sort((a, b) => b.periodCount - a.periodCount).slice(0, 5)
  },

  // 获取月度高光
  getMonthHighlights: function() {
    const now = new Date()
    const month = now.getMonth()
    const year = now.getFullYear()
    const monthCompliments = this.compliments.filter(c => {
      const date = new Date(c.createdAt)
      return date.getMonth() === month && date.getFullYear() === year
    })
    return monthCompliments.sort((a, b) => (b.likes + b.actionCount) - (a.likes + a.actionCount)).slice(0, 10)
  },

  // 获取最坚持事件
  getMostPersistent: function() {
    return [...this.events].sort((a, b) => b.count - a.count).slice(0, 3)
  }
}

// 页面切换
function switchPage(pageId) {
  // 更新导航状态
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'))
  document.querySelector(`[data-page="${pageId}"]`).classList.add('active')
  
  // 切换页面
  document.querySelectorAll('.page').forEach(page => page.classList.remove('active'))
  document.getElementById(`page-${pageId}`).classList.add('active')

  // 刷新数据
  if (pageId === 'index') renderRecentEvents()
  else if (pageId === 'rank') renderRankList('today')
  else if (pageId === 'garden') renderGarden()
  else if (pageId === 'evening') renderEvening()
  else if (pageId === 'notebook') renderNotebook('today')
  else if (pageId === 'profile') renderProfile()
}

// 显示Toast
function showToast(message) {
  const toast = document.createElement('div')
  toast.className = 'toast'
  toast.textContent = message
  document.body.appendChild(toast)
  setTimeout(() => {
    toast.remove()
  }, 1500)
}

// ========== 首页相关 ==========

function selectTag(tag) {
  document.querySelectorAll('.tags-list .tag-item').forEach(t => t.classList.remove('active'))
  event.target.classList.add('active')
}

function showCustomTagInput() {
  document.getElementById('custom-tag-input').style.display = 'block'
}

function cancelCustomTag() {
  document.getElementById('custom-tag-input').style.display = 'none'
  document.getElementById('new-tag-name').value = ''
}

function addCustomTag() {
  const tagName = document.getElementById('new-tag-name').value.trim()
  if (!tagName) {
    showToast('请输入标签名称')
    return
  }
  
  if (App.addCustomTag(tagName)) {
    showToast('标签添加成功')
    renderTags()
    cancelCustomTag()
  } else {
    showToast('标签已存在')
  }
}

function renderTags() {
  const container = document.getElementById('tags-list')
  const allTags = App.getAllTags()
  
  let html = allTags.map(tag => `
    <button class="tag-item ${tag === '自我提升' ? 'active' : ''}" data-tag="${tag}" onclick="selectTag()">${tag}</button>
  `).join('')
  
  html += '<button class="tag-item custom-tag-btn" onclick="showCustomTagInput()">+ 添加</button>'
  container.innerHTML = html
}

function startVoice() {
  // 检查浏览器是否支持语音识别
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
  
  if (!SpeechRecognition) {
    showToast('您的浏览器不支持语音识别')
    return
  }
  
  const recognition = new SpeechRecognition()
  recognition.lang = 'zh-CN' // 设置为中文
  recognition.continuous = false // 单次识别
  recognition.interimResults = false // 不返回中间结果
  
  // 开始识别
  recognition.start()
  showToast('🎤 正在听...请说话')
  
  // 获取语音结果
  recognition.onresult = function(event) {
    const result = event.results[0][0].transcript
    document.getElementById('event-name').value = result
    showToast('识别成功！')
    
    // 尝试根据语音内容匹配标签
    matchTagByVoice(result)
  }
  
  // 识别结束
  recognition.onend = function() {
    // 可以选择在这里重新启动识别，或者什么都不做
  }
  
  // 识别错误
  recognition.onerror = function(event) {
    switch(event.error) {
      case 'not-allowed':
        showToast('请在浏览器设置中允许麦克风权限')
        break
      case 'no-speech':
        showToast('没有检测到语音，请重试')
        break
      case 'audio-capture':
        showToast('无法访问麦克风，请检查设备')
        break
      default:
        showToast('语音识别失败: ' + event.error)
    }
  }
}

function matchTagByVoice(text) {
  const tagKeywords = {
    '自我提升': ['学习', '读书', '阅读', '课程', '技能', '考试', '培训', '知识', '工作', '项目'],
    '健康自律': ['运动', '健身', '跑步', '瑜伽', '早睡', '早起', '饮食', '减肥', '锻炼'],
    '生活秩序': ['整理', '打扫', '清洁', '收纳', '计划', '日程', '清单', '任务'],
    '治愈滋养': ['冥想', '放松', '休息', '听歌', '看剧', '电影', '旅行', '陪伴', '家人', '朋友'],
    '微小习惯': ['喝水', '刷牙', '护肤', '记账', '复盘', '日记', '感恩']
  }
  
  for (const [tag, keywords] of Object.entries(tagKeywords)) {
    if (keywords.some(keyword => text.includes(keyword))) {
      document.querySelectorAll('.tags-list .tag-item').forEach(t => t.classList.remove('active'))
      const tagBtn = document.querySelector(`[data-tag="${tag}"]`)
      if (tagBtn) {
        tagBtn.classList.add('active')
      }
      break
    }
  }
}

function quickRecord(eventName) {
  document.getElementById('event-name').value = eventName
  
  // 根据快捷短语自动匹配标签
  const tagMap = {
    '早睡早起': '健康自律',
    '阅读30分钟': '自我提升',
    '运动健身': '健康自律',
    '冥想放松': '治愈滋养',
    '学习新技能': '自我提升',
    '陪伴家人': '治愈滋养'
  }
  
  const matchedTag = tagMap[eventName]
  if (matchedTag) {
    document.querySelectorAll('.tags-list .tag-item').forEach(t => t.classList.remove('active'))
    const tagBtn = document.querySelector(`[data-tag="${matchedTag}"]`)
    if (tagBtn) {
      tagBtn.classList.add('active')
    }
  }
  
  // 自动保存
  saveEvent()
}

function saveEvent() {
  const eventName = document.getElementById('event-name').value.trim()
  const purpose = document.getElementById('purpose').value.trim()
  const selectedTag = document.querySelector('.tags-list .tag-item.active').dataset.tag

  if (!eventName) {
    showToast('请输入事件名称')
    return
  }

  App.addEvent({ name: eventName, purpose, tag: selectedTag })
  
  showToast('念叨成功')
  
  // 清空输入
  document.getElementById('event-name').value = ''
  document.getElementById('purpose').value = ''
  document.querySelectorAll('.tags-list .tag-item').forEach(t => t.classList.remove('active'))
  document.querySelector('.tags-list .tag-item[data-tag="自我提升"]').classList.add('active')

  // 刷新列表
  renderRecentEvents()
}

function addCount(id) {
  const event = App.events.find(e => e.id === parseInt(id))
  if (event) {
    event.count++
    App.saveEvents()
    showToast('+1')
    renderRecentEvents()
  }
}

function renderRecentEvents() {
  const container = document.getElementById('recent-events')
  const events = [...App.events]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5)

  if (events.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span>🌱</span>
        <p>开始记录你的第一件正向小事吧</p>
      </div>
    `
    return
  }

  container.innerHTML = events.map(e => `
    <div class="event-card card-hover" onclick="openDetail(${e.id})">
      <div class="event-flower">
        <span class="flower-icon">${App.flowerEmojis[e.flower]}</span>
      </div>
      <div class="event-info">
        <div class="event-name">${e.name}</div>
        <div class="event-meta">
          <span class="event-tag">${e.tag}</span>
          <span class="event-count">念叨 ${e.count} 次</span>
        </div>
        ${e.purpose ? `<div class="event-purpose">${e.purpose}</div>` : ''}
      </div>
      <button class="add-btn" onclick="event.stopPropagation(); addCount(${e.id})">+1</button>
    </div>
  `).join('')
}

// ========== 排行页相关 ==========

function switchRankPeriod(period) {
  document.querySelectorAll('.tabs .tab-item').forEach(t => t.classList.remove('active'))
  event.target.classList.add('active')
  renderRankList(period)
}

function renderRankList(period) {
  const container = document.getElementById('rank-list')
  const rankList = App.getRankList(period)

  if (rankList.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span>🌱</span>
        <p>还没有记录，快去念叨吧</p>
      </div>
    `
    return
  }

  container.innerHTML = rankList.map((e, index) => {
    const growthStage = App.getGrowthStage(e.nutrients)
    const growthPercent = App.getGrowthPercent(e.nutrients)
    return `
      <div class="rank-card card-hover" onclick="openDetail(${e.id})">
        <div class="rank-badge rank-${index + 1}">
          <span class="rank-num">${index + 1}</span>
        </div>
        <div class="card-content">
          <div class="card-header">
            <div class="flower-wrapper">
              <span class="flower-emoji">${App.flowerEmojis[e.flower]}</span>
              <div class="growth-ring" style="width: ${growthPercent}%"></div>
            </div>
            <div class="event-info">
              <span class="event-name">${e.name}</span>
              <span class="event-tag">${e.tag}</span>
            </div>
          </div>
          <div class="stats-row">
            <div class="stat-item">
              <span class="stat-value">${e.periodCount || e.count}</span>
              <span class="stat-label">${t('totalCount')}</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">${e.nutrients}</span>
              <span class="stat-label">${t('nutrients')}</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">${growthStage.name}</span>
              <span class="stat-label">${currentLang === 'zh' ? '状态' : 'Status'}</span>
            </div>
          </div>
          <div class="progress-section">
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${growthPercent}%"></div>
            </div>
            <span class="progress-text">${e.nutrients} / 150 ${t('nutrients')}</span>
          </div>
        </div>
      </div>
    `
  }).join('')
}

// ========== 花园页相关 ==========

function renderGarden() {
  const container = document.getElementById('garden-grid')
  const events = App.events

  // 更新统计数据
  const totalNutrients = events.reduce((sum, e) => sum + e.nutrients, 0)
  const bloomedCount = events.filter(e => e.nutrients >= 100).length
  
  document.getElementById('total-nutrients').textContent = totalNutrients
  document.getElementById('bloomed-count').textContent = bloomedCount
  document.getElementById('growing-count').textContent = events.length

  if (events.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span>🌱</span>
        <p>花园还是一片空地</p>
        <button class="empty-btn" onclick="switchPage('index')">开始记录</button>
      </div>
    `
    return
  }

  container.innerHTML = events.map(e => {
    const growthStage = App.getGrowthStage(e.nutrients)
    const growthPercent = App.getGrowthPercent(e.nutrients)
    return `
      <div class="flower-card card-hover" onclick="openDetail(${e.id})">
        <div class="flower-container">
          <div class="flower-animation">${App.flowerEmojis[e.flower]}</div>
          <div class="growth-indicator">
            <div class="growth-bar">
              <div class="growth-fill" style="width: ${growthPercent}%"></div>
            </div>
          </div>
        </div>
        <div class="flower-info">
          <span class="flower-name">${e.name}</span>
          <span class="flower-stage">${growthStage.name}</span>
        </div>
      </div>
    `
  }).join('')
}

// ========== 花园拖拽功能 ==========

function initGardenDrag() {
  const gardenGrid = document.getElementById('garden-grid')
  if (!gardenGrid) return
  
  let isDragging = false
  let startX, startY, scrollLeft, scrollTop

  gardenGrid.addEventListener('mousedown', (e) => {
    isDragging = true
    startX = e.pageX - gardenGrid.offsetLeft
    startY = e.pageY - gardenGrid.offsetTop
    scrollLeft = gardenGrid.scrollLeft
    scrollTop = gardenGrid.scrollTop
  })

  gardenGrid.addEventListener('mouseleave', () => {
    isDragging = false
  })

  gardenGrid.addEventListener('mouseup', () => {
    isDragging = false
  })

  gardenGrid.addEventListener('mousemove', (e) => {
    if (!isDragging) return
    e.preventDefault()
    const x = e.pageX - gardenGrid.offsetLeft
    const y = e.pageY - gardenGrid.offsetTop
    const walkX = (x - startX) * 1.5
    const walkY = (y - startY) * 1.5
    gardenGrid.scrollLeft = scrollLeft - walkX
    gardenGrid.scrollTop = scrollTop - walkY
  })

  // 移动端触摸支持
  gardenGrid.addEventListener('touchstart', (e) => {
    isDragging = true
    const touch = e.touches[0]
    startX = touch.pageX - gardenGrid.offsetLeft
    startY = touch.pageY - gardenGrid.offsetTop
    scrollLeft = gardenGrid.scrollLeft
    scrollTop = gardenGrid.scrollTop
  })

  gardenGrid.addEventListener('touchend', () => {
    isDragging = false
  })

  gardenGrid.addEventListener('touchmove', (e) => {
    if (!isDragging) return
    const touch = e.touches[0]
    const x = touch.pageX - gardenGrid.offsetLeft
    const y = touch.pageY - gardenGrid.offsetTop
    const walkX = (x - startX) * 1.5
    const walkY = (y - startY) * 1.5
    gardenGrid.scrollLeft = scrollLeft - walkX
    gardenGrid.scrollTop = scrollTop - walkY
  })
}

// ========== 成就系统 ==========

const achievements = [
  { id: 'first', icon: '🌱', nameKey: 'achievement1', descKey: 'achievementDesc1', check: (stats) => stats.totalCount >= 1 },
  { id: 'week', icon: '🌿', nameKey: 'achievement2', descKey: 'achievementDesc2', check: (stats) => stats.growthDays >= 7 },
  { id: 'bloom10', icon: '🌸', nameKey: 'achievement3', descKey: 'achievementDesc3', check: (stats) => stats.bloomedCount >= 10 },
  { id: 'nutrient', icon: '💎', nameKey: 'achievement4', descKey: 'achievementDesc4', check: (stats) => stats.totalNutrients >= 500 },
  { id: 'checkin', icon: '🔥', nameKey: 'achievement5', descKey: 'achievementDesc5', check: (stats) => stats.totalCheckins >= 50 },
  { id: 'year', icon: '🌟', nameKey: 'achievement6', descKey: 'achievementDesc6', check: (stats) => stats.isYearTop }
]

function getStats() {
  const events = App.events
  const totalCount = events.reduce((sum, e) => sum + e.count, 0)
  const totalNutrients = events.reduce((sum, e) => sum + e.nutrients, 0)
  const totalCheckins = events.reduce((sum, e) => sum + e.checkins, 0)
  const bloomedCount = events.filter(e => e.nutrients >= 100).length
  
  let growthDays = 0
  if (events.length > 0) {
    const firstDate = new Date(Math.min(...events.map(e => new Date(e.createdAt))))
    const today = new Date()
    growthDays = Math.floor((today - firstDate) / (1000 * 60 * 60 * 24)) + 1
  }
  
  return {
    totalCount,
    totalNutrients,
    totalCheckins,
    bloomedCount,
    growthDays,
    isYearTop: totalCount >= 365 // 简单判断：一年365天每天记录
  }
}

function renderAchievements() {
  const container = document.getElementById('achievements-grid')
  const stats = getStats()
  
  container.innerHTML = achievements.map(achievement => {
    const unlocked = achievement.check(stats)
    return `
      <div class="achievement-item ${unlocked ? '' : 'locked'}">
        <span class="achievement-icon">${achievement.icon}</span>
        <span class="achievement-name">${t(achievement.nameKey)}</span>
        <span class="achievement-desc">${t(achievement.descKey)}</span>
      </div>
    `
  }).join('')
}

// ========== 日期显示功能 ==========

function updateDateDisplay() {
  const dateElement = document.getElementById('evening-date')
  if (!dateElement) return
  
  const now = new Date()
  if (currentLang === 'zh') {
    const year = now.getFullYear()
    const month = now.getMonth() + 1
    const day = now.getDate()
    const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
    const weekDay = weekDays[now.getDay()]
    dateElement.textContent = `${year}年${month}月${day}日 ${weekDay}`
  } else {
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }
    dateElement.textContent = now.toLocaleDateString('en-US', options)
  }
}

// ========== 用户标识功能 ==========

function getUserNickname() {
  return localStorage.getItem('userNickname') || '小花匠'
}

function setUserNickname(nickname) {
  localStorage.setItem('userNickname', nickname)
}

function editNickname() {
  document.getElementById('nickname-input').value = getUserNickname()
  document.getElementById('nickname-modal').style.display = 'block'
}

function closeNicknameModal() {
  document.getElementById('nickname-modal').style.display = 'none'
}

function saveNickname() {
  const nickname = document.getElementById('nickname-input').value.trim()
  if (!nickname) {
    showToast('请输入昵称')
    return
  }
  setUserNickname(nickname)
  document.getElementById('profile-username').textContent = nickname
  closeNicknameModal()
  showToast('昵称修改成功')
}

// ========== 晚间页相关 ==========

function renderEvening() {
  const container = document.getElementById('top3-list')
  const top3 = App.getTodayTop3()

  updateDateDisplay()
  updateTodaySummary()
  renderIntentionList()

  if (top3.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span>🌱</span>
        <p>${t('eveningEmpty')}</p>
        <button class="empty-btn" onclick="switchPage('index')">${t('eveningGo')}</button>
      </div>
    `
    return
  }

  container.innerHTML = top3.map((e, index) => {
    const growthStage = App.getGrowthStage(e.nutrients)
    return `
      <div class="record-card">
        <div class="card-header">
          <div class="record-rank">
            <span>${index + 1}</span>
          </div>
          <span class="record-name">${e.name}</span>
          <span class="record-tag">${e.tag}</span>
        </div>
        ${e.purpose ? `<div class="record-purpose"><p>${e.purpose}</p></div>` : ''}
        <div class="record-footer">
          <div class="record-growth">
            <span>${growthStage.name}</span>
            <span class="record-nutrient">${e.nutrients}${t('nutrients')}</span>
          </div>
          <button class="record-action" onclick="quickCheckin(${e.id})">
            <span>${t('checkin')}</span>
          </button>
        </div>
      </div>
    `
  }).join('')
}

function updateTodaySummary() {
  const todayRecords = App.getTodayTop3()
  const todayData = App.getTodayData()

  document.getElementById('today-count').textContent = todayData.todayCount || 0
  document.getElementById('today-checkins').textContent = todayData.todayCheckins || 0
  document.getElementById('today-nutrients').textContent = todayData.todayNutrients || 0
}

function renderIntentionList() {
  const container = document.getElementById('intention-list')
  const intentions = App.getIntentions() || []

  if (intentions.length === 0) {
    container.innerHTML = `
      <div class="intention-empty" style="text-align: center; padding: 20px; color: #808080; font-size: 13px;">
        🌱 ${t('intentionEmpty')}
      </div>
    `
    return
  }

  container.innerHTML = intentions.map((intention, index) => `
    <div class="intention-item ${intention.done ? 'done' : ''}" onclick="toggleIntention(${index})">
      <span class="seed-icon">${intention.done ? '✅' : '🌱'}</span>
      <span class="intention-text">${intention.text}</span>
    </div>
  `).join('')
}

function saveIntention() {
  const input = document.getElementById('intention-input')
  const text = input.value.trim()

  if (!text) {
    showToast(t('intentionPlaceholder'))
    return
  }

  App.addIntention(text)
  input.value = ''
  renderIntentionList()
  showToast(currentLang === 'zh' ? '期待已种下🌱' : 'Wish planted🌱')
}

function toggleIntention(index) {
  App.toggleIntention(index)
  renderIntentionList()
}

function quickCheckin(id) {
  App.addCheckin(id, 0, 1)
  showToast(currentLang === 'zh' ? '打卡成功' : 'Check-in success')
  renderEvening()
}

// ========== 夸夸笔记本相关 ==========

let currentSource = 'self'
let currentMood = '小事高光'
let currentNotebookPage = 1
const PAGE_SIZE = 10

function switchNotebookPeriod(period) {
  document.querySelectorAll('.notebook-tab').forEach(t => t.classList.remove('active'))
  document.querySelector(`.notebook-tab[data-period="${period}"]`).classList.add('active')
  currentNotebookPage = 1
  renderNotebook(period)
}

function selectSource(source) {
  currentSource = source
  document.querySelectorAll('.source-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.source === source)
  })
}

function toggleGuide() {
  const content = document.getElementById('guide-content')
  const toggle = document.getElementById('guide-toggle')
  if (content) {
    content.classList.toggle('expanded')
  }
  if (toggle) {
    toggle.classList.toggle('expanded')
  }
}

function selectMood(mood) {
  currentMood = mood
  document.querySelectorAll('.mood-tag').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mood === mood)
  })
}

function submitNotebookCompliment() {
  const content = document.getElementById('new-compliment').value.trim()

  if (!content) {
    showToast(currentLang === 'zh' ? '请输入夸夸内容' : 'Please enter your compliment')
    return
  }

  App.addCompliment({ content, tag: currentMood, source: currentSource, likes: 0 })
  showToast(currentLang === 'zh' ? '✨ 记录成功' : '✨ Saved successfully')
  document.getElementById('new-compliment').value = ''

  currentNotebookPage = 1
  const activePeriod = document.querySelector('.notebook-tab.active').dataset.period
  renderNotebook(activePeriod)
}

function renderNotebook(period) {
  const container = document.getElementById('compliments-list')
  const talentSection = document.getElementById('talent-section')
  const paginationContainer = document.getElementById('notebook-pagination')

  let compliments = [...App.compliments]
  const now = new Date()
  let startDate

  switch (period) {
    case 'today':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      break
    case 'week':
      const day = now.getDay() || 7
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - day + 1)
      break
    case 'month':
      startDate = new Date(now.getFullYear(), now.getMonth(), 1)
      break
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1)
      break
  }

  if (startDate) {
    const startTimestamp = startDate.getTime()
    compliments = compliments.filter(c => new Date(c.createdAt).getTime() >= startTimestamp)
  }

  compliments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

  if (talentSection) {
    talentSection.style.display = App.compliments.length >= 30 ? 'block' : 'none'
  }

  const totalItems = compliments.length
  const totalPages = Math.ceil(totalItems / PAGE_SIZE)
  const startIndex = (currentNotebookPage - 1) * PAGE_SIZE
  const endIndex = startIndex + PAGE_SIZE
  const pageCompliments = compliments.slice(startIndex, endIndex)

  if (totalItems === 0) {
    container.innerHTML = `
      <div class="empty-state empty-compliment">
        <div class="empty-icon">💫</div>
        <p>${currentLang === 'zh' ? '还没有夸夸记录' : 'No compliment records yet'}</p>
        <p class="empty-hint">${currentLang === 'zh' ? '写下今天让你骄傲的小事吧' : 'Write about what made you proud today'}</p>
      </div>
    `
    if (paginationContainer) {
      paginationContainer.style.display = 'none'
    }
  } else {
    container.innerHTML = pageCompliments.map(c => {
      const sourceIcon = c.source === 'self' ? '💪' : c.source === 'others' ? '👋' : '🌟'
      const sourceText = c.source === 'self'
        ? (currentLang === 'zh' ? '自我肯定' : 'Self-praise')
        : c.source === 'others'
          ? (currentLang === 'zh' ? '他人夸奖' : "Others' praise")
          : (currentLang === 'zh' ? '特别时刻' : 'Special moment')
      return `
        <div class="compliment-item">
          <div class="compliment-header">
            <span class="compliment-source">
              <span class="source-icon">${sourceIcon}</span>
              <span class="source-text">${sourceText}</span>
            </span>
            <span class="compliment-date">${formatDate(c.createdAt)}</span>
          </div>
          <p class="compliment-text">${c.content}</p>
          <div class="compliment-footer">
            <span class="mood-badge">${c.tag}</span>
            <div class="item-actions">
              <button class="energy-btn" onclick="giveEnergy(${c.id}, '${period}')">
                <span class="energy-icon">⚡</span>
                <span class="energy-count">${c.likes}</span>
              </button>
              <button class="delete-btn" onclick="deleteCompliment(${c.id}, '${period}')">
                <span>🗑️</span>
              </button>
            </div>
          </div>
        </div>
      `
    }).join('')

    renderPagination(totalPages, currentNotebookPage, period)
  }

  updatePeriodStats(compliments, period)
}

function renderPagination(totalPages, currentPage, period) {
  const paginationContainer = document.getElementById('notebook-pagination')
  
  if (!paginationContainer || totalPages <= 1) {
    if (paginationContainer) {
      paginationContainer.style.display = 'none'
    }
    return
  }

  paginationContainer.style.display = 'flex'

  let paginationHTML = `
    <button class="page-btn ${currentPage === 1 ? 'disabled' : ''}" onclick="changeNotebookPage(${currentPage - 1}, '${period}')">
      <span>←</span>
    </button>
  `

  const maxVisiblePages = 5
  let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2))
  let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1)

  if (endPage - startPage + 1 < maxVisiblePages) {
    startPage = Math.max(1, endPage - maxVisiblePages + 1)
  }

  for (let i = startPage; i <= endPage; i++) {
    paginationHTML += `
      <button class="page-btn ${i === currentPage ? 'active' : ''}" onclick="changeNotebookPage(${i}, '${period}')">
        ${i}
      </button>
    `
  }

  paginationHTML += `
    <button class="page-btn ${currentPage === totalPages ? 'disabled' : ''}" onclick="changeNotebookPage(${currentPage + 1}, '${period}')">
      <span>→</span>
    </button>
  `

  paginationContainer.innerHTML = paginationHTML
}

function changeNotebookPage(page, period) {
  const activePeriod = period || document.querySelector('.notebook-tab.active').dataset.period
  currentNotebookPage = page
  renderNotebook(activePeriod)
}

function updatePeriodStats(compliments, period) {
  const periodIcon = document.getElementById('period-icon')
  const periodName = document.getElementById('period-name')
  const periodRecords = document.getElementById('period-records')
  const periodEnergy = document.getElementById('period-energy')
  const periodTopMood = document.getElementById('period-top-mood')

  const periodNames = {
    today: currentLang === 'zh' ? '今日数据' : "Today's Data",
    week: currentLang === 'zh' ? '本周数据' : "This Week's Data",
    month: currentLang === 'zh' ? '本月数据' : "This Month's Data",
    year: currentLang === 'zh' ? '年度数据' : "This Year's Data"
  }

  const periodIcons = {
    today: '🌞',
    week: '📅',
    month: '🌙',
    year: '⭐'
  }

  if (periodIcon) periodIcon.textContent = periodIcons[period] || '🌞'
  if (periodName) periodName.textContent = periodNames[period] || periodNames.today

  const recordCount = compliments.length
  const totalEnergy = compliments.reduce((sum, c) => sum + c.likes, 0)

  if (periodRecords) periodRecords.textContent = recordCount
  if (periodEnergy) periodEnergy.textContent = totalEnergy

  if (compliments.length > 0) {
    const tagCounts = {}
    compliments.forEach(c => {
      tagCounts[c.tag] = (tagCounts[c.tag] || 0) + 1
    })
    const topTag = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])[0]
    if (periodTopMood && topTag) {
      periodTopMood.textContent = topTag[0]
    }
  } else {
    if (periodTopMood) periodTopMood.textContent = '--'
  }
}

function deleteCompliment(id, period) {
  if (confirm(currentLang === 'zh' ? '确定要删除这条夸夸记录吗？' : 'Delete this compliment?')) {
    App.deleteCompliment(id)
    showToast(currentLang === 'zh' ? '已删除' : 'Deleted')
    currentNotebookPage = 1
    renderNotebook(period)
  }
}

function giveEnergy(id, period) {
  App.likeCompliment(id)
  const activePeriod = period || document.querySelector('.notebook-tab.active').dataset.period
  renderNotebook(activePeriod)
  showToast(currentLang === 'zh' ? '⚡ 能量已送达' : '⚡ Energy sent!')
}

function showTalentAnalysis() {
  if (App.compliments.length < 30) {
    showToast(currentLang === 'zh' ? '继续记录，至少30条后解锁天赋分析' : 'Keep recording, unlock at 30 records')
    return
  }

  analyzeWithDeepSeek()
}

async function analyzeWithDeepSeek() {
  const records = App.compliments.map(c => ({
    content: c.content,
    tag: c.tag,
    source: c.source
  }))

  showTalentLoading()

  try {
    // 调用本地后端服务
    const response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        records: records,
        lang: currentLang
      })
    })

    const data = await response.json()
    
    if (!response.ok || !data.success) {
      throw new Error(data.error || '分析失败')
    }
    
    hideTalentLoading()
    showTalentResult(data.result)
    
  } catch (error) {
    console.error('后端服务调用失败:', error)
    hideTalentLoading()
    showToast(currentLang === 'zh' ? '分析失败，请稍后重试' : 'Analysis failed, try again later')
  }
}

function showTalentLoading() {
  const loading = document.createElement('div')
  loading.id = 'talent-loading'
  loading.className = 'talent-modal'
  loading.innerHTML = `
    <div class="talent-loading-content">
      <div class="talent-loading-icon">
        <div class="loading-orb"></div>
        <div class="loading-orb orb-2"></div>
        <div class="loading-orb orb-3"></div>
        <div class="loading-core">🔮</div>
      </div>
      <div class="talent-loading-text" id="loading-text">${currentLang === 'zh' ? '正在分析你的天赋' : 'Analyzing your talents'}</div>
      <div class="talent-loading-subtext" id="loading-subtext">${currentLang === 'zh' ? '正在阅读你的夸夸记录...' : 'Reading your compliment records...'}</div>
      <div class="talent-loading-dots">
        <span></span><span></span><span></span>
      </div>
    </div>
  `
  document.body.appendChild(loading)
  loading.style.display = 'flex'
  
  let dots = 0
  const dotTexts = currentLang === 'zh' 
    ? ['正在分析你的天赋', '正在解读性格优势...', '正在挖掘潜在天赋...', '正在生成报告...']
    : ['Analyzing your talents', 'Reading your personality...', 'Discovering hidden talents...', 'Generating report...']
  
  const subTexts = currentLang === 'zh'
    ? ['正在阅读你的夸夸记录...', '分析中...', '等待中...', '生成中...']
    : ['Reading your records...', 'Analyzing...', 'Processing...', 'Generating...']
  
  const interval = setInterval(() => {
    dots = (dots + 1) % 4
    const textEl = document.getElementById('loading-text')
    const subtextEl = document.getElementById('loading-subtext')
    if (textEl) textEl.textContent = dotTexts[dots]
    if (subtextEl) subtextEl.textContent = subTexts[dots]
  }, 1500)
  
  loading.dataset.intervalId = interval
}

function hideTalentLoading() {
  const loading = document.getElementById('talent-loading')
  if (loading) {
    clearInterval(parseInt(loading.dataset.intervalId))
    loading.remove()
  }
}

function showTalentResult(analysis) {
  const modal = document.createElement('div')
  modal.className = 'talent-modal'
  modal.innerHTML = `
    <div class="talent-modal-content">
      <div class="talent-modal-header">
        <span class="talent-icon">🌟</span>
        <span class="talent-modal-title">${currentLang === 'zh' ? '你的天赋分析报告' : 'Your Talent Analysis'}</span>
        <button class="talent-modal-close" onclick="this.parentElement.parentElement.parentElement.remove()">✕</button>
      </div>
      <div class="talent-modal-body">
        <div class="talent-analysis">${formatAnalysis(analysis)}</div>
      </div>
      <div class="talent-modal-footer">
        <button class="talent-modal-btn" onclick="this.parentElement.parentElement.parentElement.remove()">
          ${currentLang === 'zh' ? '太棒了！' : 'Awesome!'}
        </button>
      </div>
    </div>
  `
  document.body.appendChild(modal)
  modal.style.display = 'flex'
}

function formatAnalysis(text) {
  let html = text
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^- (.*$)/gim, '<li>$1</li>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/\n/g, '<br>')
  
  html = '<p>' + html + '</p>'
  html = html.replace(/<li>([\s\S]*?)<\/li>/g, '<li>$1</li>')
  html = html.replace(/(<li>[\s\S]*?<\/li>)+/g, '<ul>$&</ul>')
  html = html.replace(/<h2>/g, '</p><h2>')
  html = html.replace(/<h3>/g, '</p><h3>')
  html = html.replace(/<h1>/g, '</p><h1>')
  html = html.replace(/<p><\/p>/g, '')
  
  return html
}

function likeCompliment(id) {
  App.likeCompliment(id)
}

// ========== 我的页面相关 ==========

function renderProfile() {
  const events = App.events
  const compliments = App.compliments
  
  // 更新用户昵称
  document.getElementById('profile-username').textContent = getUserNickname()
  
  // 更新统计数据
  const totalCount = events.reduce((sum, e) => sum + e.count, 0)
  const totalMinutes = events.reduce((sum, e) => sum + e.totalMinutes, 0)
  const totalCheckins = events.reduce((sum, e) => sum + e.checkins, 0)
  const bloomedCount = events.filter(e => e.nutrients >= 100).length

  // 计算成长天数
  let growthDays = 0
  if (events.length > 0) {
    const firstDate = new Date(Math.min(...events.map(e => new Date(e.createdAt))))
    const today = new Date()
    growthDays = Math.floor((today - firstDate) / (1000 * 60 * 60 * 24)) + 1
  }

  document.getElementById('growth-days').textContent = growthDays
  document.getElementById('total-count').textContent = totalCount
  document.getElementById('total-minutes').textContent = totalMinutes
  document.getElementById('total-checkins').textContent = totalCheckins
  document.getElementById('total-bloomed').textContent = bloomedCount

  // 渲染成就徽章
  renderAchievements()

  // 年度高光
  const now = new Date()
  document.getElementById('profile-year').textContent = now.getFullYear()
  const highlights = App.getMonthHighlights()
  const highlightsContainer = document.getElementById('profile-highlights')

  if (highlights.length === 0) {
    highlightsContainer.innerHTML = `<div class="empty-state"><p>${t('noHighlights')}</p></div>`
  } else {
    highlightsContainer.innerHTML = highlights.slice(0, 5).map((h, index) => `
      <div class="highlight-card">
        <span class="highlight-rank">${index + 1}</span>
        <span class="highlight-text">${h.content}</span>
      </div>
    `).join('')
  }

  // 最坚持事件
  const mostPersistent = App.getMostPersistent()
  const persistentContainer = document.getElementById('most-persistent')

  if (mostPersistent.length === 0) {
    persistentContainer.innerHTML = `<div class="empty-state"><p>${t('noPersistent')}</p></div>`
  } else {
    persistentContainer.innerHTML = mostPersistent.map((e, index) => `
      <div class="event-item" onclick="openDetail(${e.id})">
        <div class="event-rank rank-${index + 1}">
          <span class="rank-emoji">${getRankEmoji(index)}</span>
        </div>
        <div class="event-body">
          <span class="event-name">${e.name}</span>
          <span class="event-count">${t('totalCount')} ${e.count} ${currentLang === 'zh' ? '次' : 'times'}</span>
        </div>
        <span class="event-flower">${App.flowerEmojis[e.flower]}</span>
      </div>
    `).join('')
  }
}

function exportData() {
  const data = {
    events: App.events,
    compliments: App.compliments,
    exportTime: new Date().toISOString()
  }
  
  navigator.clipboard.writeText(JSON.stringify(data, null, 2)).then(() => {
    showToast('数据已复制')
  }).catch(() => {
    showToast('复制失败')
  })
}

function privacySetting() {
  alert('所有数据均保存在本地浏览器中，不会上传到服务器。你可以随时清除浏览器数据。')
}

function about() {
  alert('念念生长 - 正向个人成长记录应用\n\n用心记录每一个让自己变好的瞬间，让成长看得见。\n\n版本: 1.0.0')
}

// ========== 详情弹窗相关 ==========

function openDetail(id) {
  App.currentEventId = id
  const event = App.events.find(e => e.id === id)
  
  if (!event) return

  const growthStage = App.getGrowthStage(event.nutrients)
  const growthPercent = App.getGrowthPercent(event.nutrients)

  // 更新详情内容
  document.getElementById('detail-flower').textContent = App.flowerEmojis[event.flower]
  document.getElementById('detail-flower-name').textContent = event.flowerName
  document.getElementById('detail-stage').textContent = growthStage.name
  document.getElementById('detail-nutrients').textContent = `${event.nutrients} 养分`
  document.getElementById('detail-progress').style.width = `${growthPercent}%`
  document.getElementById('detail-name').textContent = event.name
  document.getElementById('detail-tag').textContent = event.tag
  
  if (event.purpose) {
    document.getElementById('detail-purpose').style.display = 'block'
    document.getElementById('detail-purpose').querySelector('.purpose-text').textContent = event.purpose
  } else {
    document.getElementById('detail-purpose').style.display = 'none'
  }

  document.getElementById('detail-count').textContent = event.count
  document.getElementById('detail-minutes').textContent = event.totalMinutes
  document.getElementById('detail-checkins').textContent = event.checkins
  document.getElementById('detail-total-nutrients').textContent = event.nutrients

  // 更新记录列表
  renderRecords(event.records)

  // 显示弹窗
  document.getElementById('detail-modal').style.display = 'flex'
}

function closeDetail() {
  document.getElementById('detail-modal').style.display = 'none'
  document.getElementById('checkin-minutes').value = ''
  document.getElementById('checkin-count').value = ''
  document.getElementById('nutrient-preview').innerHTML = ''
}

function updateNutrientPreview() {
  const minutes = parseInt(document.getElementById('checkin-minutes').value) || 0
  const checkins = parseInt(document.getElementById('checkin-count').value) || 0
  const nutrientGain = Math.floor(minutes / 10) + checkins * 2
  
  if (nutrientGain > 0) {
    document.getElementById('nutrient-preview').innerHTML = 
      `预计获得 <span class="nutrient-value">${nutrientGain}</span> 养分`
  } else {
    document.getElementById('nutrient-preview').innerHTML = ''
  }
}

function submitCheckin() {
  const minutes = parseInt(document.getElementById('checkin-minutes').value) || 0
  const checkins = parseInt(document.getElementById('checkin-count').value) || 0

  if (minutes === 0 && checkins === 0) {
    showToast('请输入行动内容')
    return
  }

  App.addCheckin(App.currentEventId, minutes, checkins)
  showToast('花朵成长了!')
  
  // 刷新详情
  openDetail(App.currentEventId)
  
  // 刷新其他页面数据
  renderRecentEvents()
  renderGarden()
  renderEvening()
  renderProfile()

  // 清空输入
  document.getElementById('checkin-minutes').value = ''
  document.getElementById('checkin-count').value = ''
  document.getElementById('nutrient-preview').innerHTML = ''
}

function renderRecords(records) {
  const container = document.getElementById('records-list')

  if (records.length === 0) {
    container.innerHTML = `<div class="empty-card"><p>${t('noRecords')}</p></div>`
    return
  }

  const sortedRecords = [...records].reverse()
  container.innerHTML = sortedRecords.map(r => `
    <div class="record-item">
      <span class="record-date">${formatDate(r.date)}</span>
      <div class="record-info">
        <span class="record-minutes">${r.minutes}${t('checkinMinutes')}</span>
        <span class="record-checkins">${r.checkins}${t('checkin')}${t('checkinCount')}</span>
      </div>
      <span class="record-nutrients">+${r.nutrients}${t('nutrients')}</span>
    </div>
  `).join('')
}

// ========== 工具函数 ==========

function formatDate(dateString) {
  const date = new Date(dateString)
  const month = date.getMonth() + 1
  const day = date.getDate()
  const hour = date.getHours().toString().padStart(2, '0')
  const minute = date.getMinutes().toString().padStart(2, '0')
  return `${month}/${day} ${hour}:${minute}`
}

function getRankEmoji(index) {
  const emojis = ['🥇', '🥈', '🥉']
  return emojis[index] || '🎖️'
}

// ========== 初始化 ==========

document.addEventListener('DOMContentLoaded', function() {
  // 加载数据
  App.loadData()

  // 渲染自定义标签
  renderTags()

  // 初始化导航事件
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', function() {
      switchPage(this.dataset.page)
    })
  })

  // 排行页标签切换
  document.querySelectorAll('#page-rank .tabs .tab-item').forEach(btn => {
    btn.addEventListener('click', function() {
      switchRankPeriod(this.dataset.period)
    })
  })

  // 夸夸笔记本标签切换
  document.querySelectorAll('.notebook-tab').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.notebook-tab').forEach(b => b.classList.remove('active'))
      this.classList.add('active')
      switchNotebookPeriod(this.dataset.period)
    })
  })

  // 夸夸标签选择事件
  document.querySelectorAll('.compliment-tags-bar .compliment-tag').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.compliment-tags-bar .compliment-tag').forEach(b => b.classList.remove('active'))
      this.classList.add('active')
    })
  })

  // 夸夸标签选择事件
  document.querySelectorAll('.input-footer .tags-row .tag-item').forEach(btn => {
    btn.addEventListener('click', function() {
      selectNotebookTag(this.dataset.tag)
    })
  })

  // 晚间夸夸标签选择
  document.querySelectorAll('.compliment-tags .compliment-tag').forEach(btn => {
    btn.addEventListener('click', function() {
      document.querySelectorAll('.compliment-tags .compliment-tag').forEach(t => t.classList.remove('active'))
      this.classList.add('active')
    })
  })

  // 输入框事件 - 更新养分预览
  document.getElementById('checkin-minutes').addEventListener('input', updateNutrientPreview)
  document.getElementById('checkin-count').addEventListener('input', updateNutrientPreview)

  // 初始化语言设置
  currentLang = getLang()
  updateAllText()

  // 初始化花园拖拽功能
  initGardenDrag()

  // 初始化花瓣飘落效果
  initPetals()

  // 初始化首页
  switchPage('index')
})

// ========== 语言切换功能 ==========

const translations = {
  'zh': {
    'appTitle': '念念生长',
    'appSubtitle': '我想要，我得到',
    'navIndex': '念叨',
    'navRank': '排行',
    'navGarden': '花园',
    'navEvening': '晚间',
    'navNotebook': '夸夸',
    'navProfile': '我的',
    'placeholder': '我想......',
    'purpose': '行动初心（可选）',
    'tags': '选择标签',
    'addTag': '+ 添加',
    'saveEvent': '保存念叨',
    'quickAction': '快速行动',
    'quickHint': '点击一键记录',
    'recentEvents': '最近念叨',
    'noEvents': '还没有念叨记录',
    'today': '今日',
    'week': '本周',
    'month': '本月',
    'year': '年度',
    'rankTitle': '念叨排行榜',
    'rankHint': '按念叨次数降序',
    'rankEmpty': '还没有记录，快去念叨吧',
    'gardenTitle': '我的花园',
    'gardenSubtitle': '每一次坚持，都会让花朵绽放',
    'gardenHint': '拖拽花园查看更多',
    'gardenEmpty': '花园还是一片空地',
    'gardenStart': '开始记录',
    'totalNutrients': '总养分',
    'bloomed': '已开花',
    'growing': '成长中',
    'eveningTitle': '今日念叨',
    'eveningSubtitle': '回顾今天，你做得很棒',
    'eveningGreeting': '晚上好',
    'eveningReview': '回顾今天，你做得很棒',
    'eveningEmpty': '今天还没有念叨记录',
    'eveningGo': '去记录',
    'summaryTitle': '今日小结',
    'summarySubtitle': '今天的成长数据',
    'intentionTitle': '明日期待',
    'intentionSubtitle': '为明天种下一颗期待的种子',
    'intentionPlaceholder': '明天我想要……',
    'intentionSaveBtn': '种下期待',
    'checkin': '打卡',
    'minutes': '分钟',
    'intentionEmpty': '还没有种下期待',
    'notebookTitle': '夸夸笔记本',
    'notebookSubtitle': '记录每一个闪闪发光的瞬间',
    'complimentPlaceholder': '今天我很棒的瞬间是……',
    'saveCompliment': '记录夸夸',
    'complimentTag1': '小事高光',
    'complimentTag2': '情绪自洽',
    'complimentTag3': '成长突破',
    'complimentTag4': '自律完成',
    'complimentTag5': '爱己时刻',
    'complimentsTitle': '我的夸夸记录',
    'sourceLabel': '夸奖来源',
    'sourceSelf': '自我肯定',
    'sourceOthers': '他人夸奖',
    'sourceSpecial': '特别时刻',
    'moodLabel': '选择心情标签',
    'energyLabel': '总能量值',
    'recordsLabel': '夸夸记录',
    'talentTitle': '发现你的天赋',
    'talentDesc': '记录了足够的夸夸，来看看你的天赋在哪里吧！',
    'daily': '日',
    'weekly': '周',
    'yearly': '年',
    'highlights': '月度高光',
    'noHighlights': '还没有月度高光记录',
    'encourageText': '今天也很棒',
    'profileTitle': '我的',
    'editNickname': '编辑昵称',
    'nicknamePlaceholder': '输入昵称',
    'confirm': '确定',
    'cancel': '取消',
    'stats': '数据统计',
    'totalCount': '念叨次数',
    'totalMinutes': '行动时长(分)',
    'totalCheckins': '打卡次数',
    'totalBloomed': '开花数量',
    'achievements': '我的成就',
    'achievement1': '初出茅庐',
    'achievement2': '坚持7天',
    'achievement3': '百花齐放',
    'achievement4': '养分达人',
    'achievement5': '打卡狂人',
    'achievement6': '年度之星',
    'achievementDesc1': '完成第一次念叨',
    'achievementDesc2': '连续记录7天',
    'achievementDesc3': '拥有10朵盛开的花',
    'achievementDesc4': '累计获得500养分',
    'achievementDesc5': '累计打卡50次',
    'achievementDesc6': '年度念叨Top1',
    'exportData': '导出数据',
    'privacy': '隐私设置',
    'clearData': '清空数据',
    'confirmClear': '确定清空所有数据？',
    'tagsSelf': '自我提升',
    'tagsHealth': '健康自律',
    'tagsLife': '生活秩序',
    'tagsHeal': '治愈滋养',
    'tagsHabit': '微小习惯',
    'quick1': '早睡早起',
    'quick2': '阅读30分钟',
    'quick3': '运动健身',
    'quick4': '冥想放松',
    'quick5': '学习新技能',
    'quick6': '陪伴家人',
    'nutrients': '养分',
    'growth': '生长进度',
    'stageSeed': '种子',
    'stageSprout': '发芽',
    'stageLeaf': '长叶',
    'stageBud': '花苞',
    'stageBloom': '盛开',
    'stageFlourish': '繁茂',
    'voiceListening': '🎤 正在听...请说话',
    'voiceSuccess': '识别成功！',
    'voiceNotSupported': '您的浏览器不支持语音识别',
    'voicePermission': '请在浏览器设置中允许麦克风权限',
    'voiceNoSpeech': '没有检测到语音，请重试',
    'voiceError': '语音识别失败',
    'viewRank': '查看排行',
    'emptyEvent': '开始记录你的第一件正向小事吧',
    'persistentTitle': '最坚持事件',
    'noPersistent': '还没有坚持记录',
    'persistentTop3': '最坚持事件 TOP3',
    'noCompliment': '还没有夸夸记录',
    'complimentHint': '写下今天让你骄傲的小事吧',
    'yearHighlights': '月度高光 TOP10',
    'noHighlights': '还没有年度高光记录',
    'checkinMinutes': '分钟',
    'checkinCount': '打卡次数',
    'todayAction': '今日行动',
    'actionDuration': '行动时长（分钟）',
    'submitAction': '提交行动',
    'historyRecords': '历史记录',
    'noRecords': '还没有行动记录'
  },
  'en': {
    'appTitle': 'Mindful Growth',
    'appSubtitle': 'I want, I get',
    'navIndex': 'Record',
    'navRank': 'Ranking',
    'navGarden': 'Garden',
    'navEvening': 'Evening',
    'navNotebook': 'Compliment',
    'navProfile': 'Profile',
    'placeholder': 'I want to...',
    'purpose': 'Purpose (optional)',
    'tags': 'Select Tag',
    'addTag': '+ Add',
    'saveEvent': 'Save Record',
    'quickAction': 'Quick Actions',
    'quickHint': 'Click to record',
    'recentEvents': 'Recent Records',
    'noEvents': 'No records yet',
    'today': 'Today',
    'week': 'Week',
    'month': 'Month',
    'year': 'Year',
    'rankTitle': 'Ranking',
    'rankHint': 'Sorted by count',
    'rankEmpty': 'No records yet, start recording!',
    'gardenTitle': 'My Garden',
    'gardenSubtitle': 'Every effort makes flowers bloom',
    'gardenHint': 'Drag to explore',
    'gardenEmpty': 'Garden is empty',
    'gardenStart': 'Start Recording',
    'totalNutrients': 'Total Nutrients',
    'bloomed': 'Bloomed',
    'growing': 'Growing',
    'eveningTitle': "Today's Records",
    'eveningSubtitle': 'You did great today',
    'eveningGreeting': 'Good Evening',
    'eveningReview': 'You did great today',
    'eveningEmpty': 'No records today',
    'eveningGo': 'Go Record',
    'summaryTitle': "Today's Summary",
    'summarySubtitle': "Today's growth data",
    'intentionTitle': "Tomorrow's Wish",
    'intentionSubtitle': 'Plant a seed of hope for tomorrow',
    'intentionPlaceholder': 'Tomorrow I want to...',
    'intentionSaveBtn': 'Plant Wish',
    'checkin': 'Check-in',
    'minutes': 'mins',
    'intentionEmpty': 'No wishes planted yet',
    'notebookTitle': 'Compliment Notebook',
    'notebookSubtitle': 'Record every shining moment',
    'complimentPlaceholder': 'Today I want to praise myself...',
    'saveCompliment': 'Record',
    'complimentTag1': 'Small Wins',
    'complimentTag2': 'Emotional Balance',
    'complimentTag3': 'Growth Breakthrough',
    'complimentTag4': 'Self-discipline',
    'complimentTag5': 'Self-love',
    'complimentsTitle': 'My Compliments',
    'sourceLabel': 'Source',
    'sourceSelf': 'Self-praise',
    'sourceOthers': "Others' praise",
    'sourceSpecial': 'Special moment',
    'moodLabel': 'Select mood',
    'energyLabel': 'Total Energy',
    'recordsLabel': 'Records',
    'talentTitle': 'Discover Your Talent',
    'talentDesc': 'You have enough records, discover your talents!',
    'daily': 'Day',
    'weekly': 'Week',
    'yearly': 'Year',
    'highlights': 'Year Highlights',
    'noHighlights': 'No highlights yet',
    'encourageText': 'You are amazing',
    'profileTitle': 'Profile',
    'editNickname': 'Edit Nickname',
    'nicknamePlaceholder': 'Enter nickname',
    'confirm': 'Confirm',
    'cancel': 'Cancel',
    'stats': 'Statistics',
    'totalCount': 'Records',
    'totalMinutes': 'Duration(mins)',
    'totalCheckins': 'Check-ins',
    'totalBloomed': 'Bloomed',
    'achievements': 'My Achievements',
    'achievement1': 'First Step',
    'achievement2': '7 Days',
    'achievement3': 'Bloom Garden',
    'achievement4': 'Nutrient Master',
    'achievement5': 'Check-in King',
    'achievement6': 'Year Star',
    'achievementDesc1': 'First record completed',
    'achievementDesc2': '7 days consecutive',
    'achievementDesc3': '10 bloomed flowers',
    'achievementDesc4': '500 nutrients earned',
    'achievementDesc5': '50 check-ins total',
    'achievementDesc6': 'Year top record',
    'exportData': 'Export Data',
    'privacy': 'Privacy',
    'clearData': 'Clear Data',
    'confirmClear': 'Confirm to clear all data?',
    'tagsSelf': 'Self Improvement',
    'tagsHealth': 'Health',
    'tagsLife': 'Life Order',
    'tagsHeal': 'Healing',
    'tagsHabit': 'Small Habits',
    'quick1': 'Early Sleep',
    'quick2': 'Read 30 mins',
    'quick3': 'Exercise',
    'quick4': 'Meditation',
    'quick5': 'Learn Skill',
    'quick6': 'Family Time',
    'nutrients': 'Nutrients',
    'growth': 'Growth',
    'stageSeed': 'Seed',
    'stageSprout': 'Sprout',
    'stageLeaf': 'Leaf',
    'stageBud': 'Bud',
    'stageBloom': 'Bloom',
    'stageFlourish': 'Flourish',
    'voiceListening': '🎤 Listening...',
    'voiceSuccess': 'Recognized!',
    'voiceNotSupported': 'Your browser does not support speech recognition',
    'voicePermission': 'Please allow microphone access',
    'voiceNoSpeech': 'No speech detected',
    'voiceError': 'Recognition failed',
    'viewRank': 'View Rank',
    'emptyEvent': 'Start recording your first positive moment',
    'persistentTitle': 'Most Persistent',
    'noPersistent': 'No persistent records yet',
    'persistentTop3': 'Most Persistent TOP3',
    'noCompliment': 'No compliments yet',
    'complimentHint': 'Write down something you\'re proud of today',
    'yearHighlights': 'Monthly Highlights TOP10',
    'noHighlights': 'No highlights yet',
    'checkinMinutes': 'minutes',
    'checkinCount': 'check-ins',
    'todayAction': 'Today\'s Action',
    'actionDuration': 'Duration (minutes)',
    'submitAction': 'Submit Action',
    'historyRecords': 'History',
    'noRecords': 'No records yet'
  }
}

let currentLang = 'zh'

function getLang() {
  const saved = localStorage.getItem('appLang')
  return saved || 'zh'
}

function setLang(lang) {
  currentLang = lang
  localStorage.setItem('appLang', lang)
}

function t(key) {
  return translations[currentLang][key] || key
}

function toggleLanguage() {
  const newLang = currentLang === 'zh' ? 'en' : 'zh'
  setLang(newLang)
  updateAllText()
  showToast(currentLang === 'zh' ? 'English' : '中文')
}

function updateAllText() {
  // 更新导航
  document.querySelector('[data-page="index"]').textContent = t('navIndex')
  document.querySelector('[data-page="rank"]').textContent = t('navRank')
  document.querySelector('[data-page="garden"]').textContent = t('navGarden')
  document.querySelector('[data-page="evening"]').textContent = t('navEvening')
  document.querySelector('[data-page="notebook"]').textContent = t('navNotebook')
  document.querySelector('[data-page="profile"]').textContent = t('navProfile')
  
  // 更新语言切换按钮
  document.getElementById('current-lang').textContent = currentLang === 'zh' ? 'EN' : 'CN'
  
  // ========== 更新首页 ==========
  const mainHeader = document.querySelector('#page-index .header')
  if (mainHeader) {
    mainHeader.querySelector('h1').textContent = t('appTitle')
    mainHeader.querySelector('p').textContent = t('appSubtitle')
  }
  const eventNameInput = document.getElementById('event-name')
  if (eventNameInput) eventNameInput.placeholder = t('placeholder')
  const purposeInput = document.getElementById('purpose')
  if (purposeInput) purposeInput.placeholder = t('purpose')
  
  const tagsLabel = document.querySelector('#page-index .tags-label')
  if (tagsLabel) tagsLabel.textContent = t('tags')
  const customTagBtn = document.querySelector('#page-index .custom-tag-btn')
  if (customTagBtn) customTagBtn.textContent = t('addTag')
  const submitBtn = document.querySelector('#page-index .submit-btn')
  if (submitBtn) submitBtn.textContent = t('saveEvent')
  
  // 更新快捷卡片
  const quickTitle = document.querySelector('.quick-title')
  if (quickTitle) quickTitle.textContent = t('quickAction')
  const quickHint = document.querySelector('.quick-hint')
  if (quickHint) quickHint.textContent = t('quickHint')
  
  // 更新快捷短语
  document.querySelectorAll('.quick-item').forEach((item, index) => {
    const quickTexts = ['quick1', 'quick2', 'quick3', 'quick4', 'quick5', 'quick6']
    if (quickTexts[index]) {
      const textEl = item.querySelector('.quick-text')
      if (textEl) textEl.textContent = t(quickTexts[index])
    }
  })
  
  // 更新首页标签
  const indexTags = document.querySelectorAll('#page-index .tag-item')
  const tagMap = {
    '自我提升': 'tagsSelf',
    '健康自律': 'tagsHealth',
    '生活秩序': 'tagsLife',
    '治愈滋养': 'tagsHeal',
    '微小习惯': 'tagsHabit',
    'Self Improvement': 'tagsSelf',
    'Health': 'tagsHealth',
    'Life Order': 'tagsLife',
    'Healing': 'tagsHeal',
    'Small Habits': 'tagsHabit'
  }
  indexTags.forEach(tag => {
    if (tagMap[tag.textContent]) {
      tag.textContent = t(tagMap[tag.textContent])
    }
  })
  
  // 更新最近念叨标题
  const recentTitle = document.querySelector('#page-index .section-title')
  if (recentTitle) recentTitle.textContent = t('recentEvents')
  
  // 更新查看排行按钮
  const viewRankBtn = document.querySelector('.view-all')
  if (viewRankBtn) viewRankBtn.textContent = t('viewRank')
  
  // 更新首页空状态
  const emptyEvent = document.querySelector('#page-index .empty-state p')
  if (emptyEvent) emptyEvent.textContent = t('emptyEvent')
  
  // ========== 更新排行页 ==========
  const rankTitle = document.getElementById('rank-title')
  if (rankTitle) rankTitle.textContent = t('rankTitle')
  const rankHint = document.getElementById('rank-hint')
  if (rankHint) rankHint.textContent = t('rankHint')
  
  // 更新排行页时间标签
  const rankTabs = document.querySelectorAll('#page-rank .tab-item')
  rankTabs.forEach((tab, index) => {
    const timeLabels = ['today', 'week', 'month', 'year']
    if (timeLabels[index]) tab.textContent = t(timeLabels[index])
  })
  
  // 更新排行页空状态
  const rankEmpty = document.querySelector('#page-rank .empty-state p')
  if (rankEmpty) rankEmpty.textContent = t('rankEmpty')
  
  // ========== 更新花园页 ==========
  const gardenHeader = document.querySelector('#page-garden .header')
  if (gardenHeader) {
    const h1 = gardenHeader.querySelector('h1')
    const p = gardenHeader.querySelector('p')
    if (h1) h1.textContent = t('gardenTitle')
    if (p) p.textContent = t('gardenSubtitle')
  }
  
  // 更新花园页统计标签
  const gardenStatLabels = document.querySelectorAll('#page-garden .stat-label')
  if (gardenStatLabels.length >= 3) {
    gardenStatLabels[0].textContent = t('totalNutrients')
    gardenStatLabels[1].textContent = t('bloomed')
    gardenStatLabels[2].textContent = t('growing')
  }
  
  // 更新花园页提示
  const gardenTip = document.querySelector('.garden-tip span:last-child')
  if (gardenTip) gardenTip.textContent = t('gardenHint')
  
  // 更新花园页空状态
  const gardenEmpty = document.querySelector('#page-garden .empty-state p')
  const gardenEmptyBtn = document.querySelector('#page-garden .empty-btn')
  if (gardenEmpty) gardenEmpty.textContent = t('gardenEmpty')
  if (gardenEmptyBtn) gardenEmptyBtn.textContent = t('gardenStart')
  
  // ========== 更新晚间页 ==========
  const eveningGreeting = document.getElementById('evening-greeting')
  if (eveningGreeting) {
    eveningGreeting.textContent = t('eveningGreeting')
  }
  
  const eveningTitle = document.getElementById('evening-title')
  const eveningSubtitle = document.getElementById('evening-subtitle')
  if (eveningTitle) eveningTitle.textContent = t('eveningTitle')
  if (eveningSubtitle) eveningSubtitle.textContent = t('eveningReview')
  
  // 更新晚间页空状态
  const eveningEmpty = document.querySelector('#top3-list .empty-state p')
  const eveningEmptyBtn = document.querySelector('#top3-list .empty-btn')
  if (eveningEmpty) eveningEmpty.textContent = t('eveningEmpty')
  if (eveningEmptyBtn) eveningEmptyBtn.textContent = t('eveningGo')

  // 更新晚间页今日小结
  const summaryTitle = document.getElementById('summary-title')
  const summarySubtitle = document.getElementById('summary-subtitle')
  if (summaryTitle) summaryTitle.textContent = t('summaryTitle')
  if (summarySubtitle) summarySubtitle.textContent = t('summarySubtitle')

  // 更新晚间页明日期待
  const intentionTitle = document.getElementById('intention-title')
  const intentionSubtitle = document.getElementById('intention-subtitle')
  const intentionInput = document.getElementById('intention-input')
  const intentionBtnText = document.getElementById('intention-btn-text')
  if (intentionTitle) intentionTitle.textContent = t('intentionTitle')
  if (intentionSubtitle) intentionSubtitle.textContent = t('intentionSubtitle')
  if (intentionInput) intentionInput.placeholder = t('intentionPlaceholder')
  if (intentionBtnText) intentionBtnText.textContent = t('intentionSaveBtn')

  // 更新晚间页打卡部分
  const checkinCard = document.querySelector('.checkin-card')
  if (checkinCard) {
    const checkinTitle = checkinCard.querySelector('h3')
    const durationLabel = checkinCard.querySelector('.input-item:first-child span')
    const countLabel = checkinCard.querySelector('.input-item:last-child span')
    const submitBtn = checkinCard.querySelector('.submit-btn')
    if (checkinTitle) checkinTitle.textContent = t('todayAction')
    if (durationLabel) durationLabel.textContent = t('actionDuration')
    if (countLabel) countLabel.textContent = t('checkinCount')
    if (submitBtn) submitBtn.textContent = t('submitAction')
  }
  
  // 更新历史记录部分
  const historyCard = document.querySelector('.history-card')
  if (historyCard) {
    const historyTitle = historyCard.querySelector('h3')
    const historyEmpty = historyCard.querySelector('.empty-card p')
    if (historyTitle) historyTitle.textContent = t('historyRecords')
    if (historyEmpty) historyEmpty.textContent = t('noRecords')
  }
  
  // 更新日期显示
  updateDateDisplay()

  // ========== 更新夸夸笔记本页 ==========
  const notebookTitle = document.getElementById('notebook-title')
  const notebookSubtitle = document.getElementById('notebook-subtitle')
  if (notebookTitle) notebookTitle.textContent = t('notebookTitle')
  if (notebookSubtitle) notebookSubtitle.textContent = t('notebookSubtitle')

  const encourageText = document.getElementById('encourage-text')
  if (encourageText) encourageText.textContent = '💪 ' + t('encourageText')

  // 更新时间标签
  const tabToday = document.getElementById('tab-today')
  const tabWeek = document.getElementById('tab-week')
  const tabMonth = document.getElementById('tab-month')
  const tabYear = document.getElementById('tab-year')
  if (tabToday) tabToday.textContent = t('today')
  if (tabWeek) tabWeek.textContent = t('week')
  if (tabMonth) tabMonth.textContent = t('month')
  if (tabYear) tabYear.textContent = t('year')

  // 更新来源标签
  const sourceLabel = document.getElementById('source-label')
  const sourceSelf = document.getElementById('source-self')
  const sourceOthers = document.getElementById('source-others')
  const sourceSpecial = document.getElementById('source-special')
  if (sourceLabel) sourceLabel.textContent = t('sourceLabel')
  if (sourceSelf) sourceSelf.textContent = t('sourceSelf')
  if (sourceOthers) sourceOthers.textContent = t('sourceOthers')
  if (sourceSpecial) sourceSpecial.textContent = t('sourceSpecial')

  // 更新心情标签
  const moodLabel = document.getElementById('mood-label')
  const mood1 = document.getElementById('mood-1')
  const mood2 = document.getElementById('mood-2')
  const mood3 = document.getElementById('mood-3')
  const mood4 = document.getElementById('mood-4')
  const mood5 = document.getElementById('mood-5')
  if (moodLabel) moodLabel.textContent = t('moodLabel')
  if (mood1) mood1.textContent = t('complimentTag1')
  if (mood2) mood2.textContent = t('complimentTag2')
  if (mood3) mood3.textContent = t('complimentTag3')
  if (mood4) mood4.textContent = t('complimentTag4')
  if (mood5) mood5.textContent = t('complimentTag5')

  // 更新能量展示
  const energyLabel = document.getElementById('energy-label')
  const recordsLabel = document.getElementById('records-label')
  if (energyLabel) energyLabel.textContent = t('energyLabel')
  if (recordsLabel) recordsLabel.textContent = t('recordsLabel')

  // 更新天赋入口
  const talentTitle = document.getElementById('talent-title')
  const talentDesc = document.getElementById('talent-desc')
  if (talentTitle) talentTitle.textContent = t('talentTitle')
  if (talentDesc) talentDesc.textContent = t('talentDesc')

  // 更新输入框
  const complimentInput = document.getElementById('new-compliment')
  if (complimentInput) complimentInput.placeholder = t('complimentPlaceholder')

  // 更新保存按钮
  const complimentSubmitBtn = document.getElementById('submit-btn-text')
  if (complimentSubmitBtn) complimentSubmitBtn.textContent = t('saveCompliment')

  // 更新夸夸列表标题
  const complimentsTitle = document.getElementById('compliments-title')
  if (complimentsTitle) complimentsTitle.textContent = t('complimentsTitle')

  // 更新使用指南
  const guideTitle = document.getElementById('guide-title')
  const guideStep1 = document.getElementById('guide-step1')
  const guideStep2 = document.getElementById('guide-step2')
  const guideStep3 = document.getElementById('guide-step3')
  const guideTip = document.getElementById('guide-tip')
  if (guideTitle) guideTitle.textContent = currentLang === 'zh' ? '使用指南' : 'Guide'
  if (guideStep1) guideStep1.textContent = currentLang === 'zh' ? '选择夸奖来源和心情标签' : 'Select compliment source and mood tag'
  if (guideStep2) guideStep2.textContent = currentLang === 'zh' ? '写下让你骄傲的事情' : 'Write what makes you proud'
  if (guideStep3) guideStep3.textContent = currentLang === 'zh' ? '点击记录夸夸保存' : 'Click to save your compliment'
  if (guideTip) guideTip.textContent = currentLang === 'zh' ? '💫 记录30条以上可解锁天赋分析' : '💫 Unlock talent analysis at 30+ records'

  // 更新夸夸笔记本空状态
  const emptyMain = document.getElementById('empty-main')
  const emptyHint = document.getElementById('empty-hint')
  if (emptyMain) emptyMain.textContent = currentLang === 'zh' ? '还没有夸夸记录' : 'No compliment records yet'
  if (emptyHint) emptyHint.textContent = currentLang === 'zh' ? '写下今天让你骄傲的小事吧' : 'Write about what made you proud today'

  // 更新profile年度高光标题
  const profileHighlightsTitle = document.getElementById('profile-highlights-title')
  if (profileHighlightsTitle) profileHighlightsTitle.textContent = t('yearHighlights')

  // 更新profile年度高光空状态
  const profileHighlightsEmpty = document.getElementById('profile-highlights-empty')
  if (profileHighlightsEmpty) profileHighlightsEmpty.textContent = t('noHighlights')
  
  // 更新最坚持事件标题
  const persistentTitleEl = document.getElementById('persistent-title')
  if (persistentTitleEl) persistentTitleEl.textContent = t('persistentTop3')
  
  // 更新最坚持事件空状态
  const persistentEmptyEl = document.getElementById('persistent-empty')
  if (persistentEmptyEl) persistentEmptyEl.textContent = t('noPersistent')
  
  // ========== 更新我的页 ==========
  // 更新弹窗标题和按钮
  const nicknameModalTitle = document.querySelector('#nickname-modal h3')
  const nicknameInput = document.getElementById('nickname-input')
  const modalCancel = document.querySelector('#nickname-modal .btn-secondary')
  const modalConfirm = document.querySelector('#nickname-modal .btn-primary')
  if (nicknameModalTitle) nicknameModalTitle.textContent = t('editNickname')
  if (nicknameInput) nicknameInput.placeholder = t('nicknamePlaceholder')
  if (modalCancel) modalCancel.textContent = t('cancel')
  if (modalConfirm) modalConfirm.textContent = t('confirm')
  
  // 更新统计标签
  const profileStatLabels = document.querySelectorAll('#page-profile .stats-grid .stat-label')
  if (profileStatLabels.length >= 4) {
    profileStatLabels[0].textContent = t('totalCount')
    profileStatLabels[1].textContent = t('totalMinutes')
    profileStatLabels[2].textContent = t('totalCheckins')
    profileStatLabels[3].textContent = t('totalBloomed')
  }
  
  // 更新成就区域标题
  const achievementsTitle = document.querySelector('.section-card .section-title')
  if (achievementsTitle) achievementsTitle.textContent = '🏆 ' + t('achievements')
  
  // 更新成就名称和描述
  const achievementItems = document.querySelectorAll('.achievement-item')
  achievementItems.forEach((item, index) => {
    const names = ['achievement1', 'achievement2', 'achievement3', 'achievement4', 'achievement5', 'achievement6']
    const descs = ['achievementDesc1', 'achievementDesc2', 'achievementDesc3', 'achievementDesc4', 'achievementDesc5', 'achievementDesc6']
    if (names[index]) {
      const nameEl = item.querySelector('.achievement-name')
      const descEl = item.querySelector('.achievement-desc')
      if (nameEl) nameEl.textContent = t(names[index])
      if (descEl) descEl.textContent = t(descs[index])
    }
  })
  
  // 更新排行页标题和副标题
  const rankHeader = document.querySelector('#page-rank .header')
  if (rankHeader) {
    const h1 = rankHeader.querySelector('h1')
    const p = rankHeader.querySelector('p')
    if (h1) h1.textContent = t('rankTitle')
    if (p) p.textContent = t('rankHint')
  }
}

// ========== 花瓣飘落效果 ==========

function initPetals() {
  const petals = ['🌸', '🌼', '🌷', '🌺', '🌹', '🌻']
  const container = document.getElementById('petals-container')
  
  // 创建多个花瓣
  for (let i = 0; i < 6; i++) {
    createPetal(petals, container)
  }
}

function createPetal(petals, container) {
  const petal = document.createElement('span')
  petal.className = 'petal'
  petal.textContent = petals[Math.floor(Math.random() * petals.length)]
  
  // 随机位置和动画时长
  petal.style.left = Math.random() * 100 + '%'
  petal.style.animationDuration = (8 + Math.random() * 10) + 's'
  petal.style.animationDelay = Math.random() * 5 + 's'
  petal.style.fontSize = (12 + Math.random() * 8) + 'px'
  
  container.appendChild(petal)
}

// 点击模态框外部关闭
document.getElementById('detail-modal').addEventListener('click', function(e) {
  if (e.target === this) {
    closeDetail()
  }
})
