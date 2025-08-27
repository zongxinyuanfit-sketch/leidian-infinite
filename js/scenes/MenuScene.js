// 菜单场景
export default class MenuScene {
  constructor(main) {
    this.main = main
    this.selectedPlaneType = 0
    this.planeOptions = [
      { name: '⚡ 闪电战机 ⚡', desc: '高速机动，精准打击', color: '#00ffff' },
      { name: '🌪️ 暴风战机 🌪️', desc: '火力强大，横扫千军', color: '#ff6600' },
      { name: '✨ 幻影战机 ✨', desc: '隐形突袭，致命一击', color: '#9900ff' }
    ]
    
    // UI元素位置
    this.titleY = 100
    this.highScoreY = 150
    this.planeSelectionY = 450
    this.buttonY = 450
    this.controlsY = 550
    
    // 触摸反馈状态
    this.touchFeedback = {
      active: false,
      planeIndex: -1,
      startTime: 0
    }
  }
  
  onEnter() {
    // 播放背景音乐
    this.main.audioManager.playBGM()
  }
  
  onExit() {
    // 停止背景音乐
    this.main.audioManager.stopBGM()
  }
  
  onTouchStart(e) {
    const touch = e.touches[0]
    const x = touch.clientX
    const y = touch.clientY
    
    // 检查飞机选择
    const planeSelectionY = this.planeSelectionY
    const planeWidth = 240
    const planeHeight = 50
    const planeSpacing = 70
    
    // 计算所有战机的总高度
    const totalHeight = planeHeight * 3 + planeSpacing * 2
    const startY = (planeSelectionY - totalHeight / 2) + planeHeight / 2
    
    for (let i = 0; i < 3; i++) {
      const planeX = this.main.getScreenWidth() / 2 - planeWidth / 2
      const planeY = startY + i * (planeHeight + planeSpacing)
      
      // 扩大触摸检测区域，提高触摸响应性
      const touchMargin = 10
      if (x >= planeX - touchMargin && x <= planeX + planeWidth + touchMargin &&
          y >= planeY - touchMargin && y <= planeY + planeHeight + touchMargin) {
        
        // 立即选中战机
        this.selectedPlaneType = i
        this.main.gameManager.setSelectedPlaneType(i)
        
        // 设置触摸反馈
        this.touchFeedback.active = true
        this.touchFeedback.planeIndex = i
        this.touchFeedback.startTime = Date.now()
        
        // 播放选择音效（如果有的话）
        if (this.main.audioManager) {
          try {
            this.main.audioManager.playSound('powerup')
          } catch (e) {
            // 忽略音效播放错误
          }
        }
        
        return
      }
    }
    
    // 检查按钮点击
    const buttonY = this.buttonY+200
    const buttonHeight = 60
    const buttonWidth = 240 // 匹配新的按钮宽度
    
    // 单人游戏按钮居中
    const singlePlayerX = (this.main.getScreenWidth() - buttonWidth) / 2
    
    if (x >= singlePlayerX && x <= singlePlayerX + buttonWidth &&
        y >= buttonY && y <= buttonY + buttonHeight) {
      this.startSinglePlayerGame()
      return
    }
  }
  
  onTouchMove(e) {
    // 触摸移动时更新反馈状态
    if (this.touchFeedback.active) {
      const touch = e.touches[0]
      const x = touch.clientX
      const y = touch.clientY
      
      // 检查触摸是否仍在战机选择区域内
      const planeSelectionY = this.planeSelectionY
      const planeWidth = 240
      const planeHeight = 50
      const planeSpacing = 70
      const totalHeight = planeHeight * 3 + planeSpacing * 2
      const startY = (planeSelectionY - totalHeight / 2) + planeHeight / 2
      
      let stillInPlaneArea = false
      for (let i = 0; i < 3; i++) {
        const planeX = this.main.getScreenWidth() / 2 - planeWidth / 2
        const planeY = startY + i * (planeHeight + planeSpacing)
        const touchMargin = 20
        
        if (x >= planeX - touchMargin && x <= planeX + planeWidth + touchMargin &&
            y >= planeY - touchMargin && y <= planeY + planeHeight + touchMargin) {
          stillInPlaneArea = true
          break
        }
      }
      
      if (!stillInPlaneArea) {
        this.touchFeedback.active = false
      }
    }
  }
  
  onTouchEnd(e) {
    // 触摸结束时清除反馈状态
    this.touchFeedback.active = false
  }
  
  startSinglePlayerGame() {
    this.main.gameManager.startGame(1)
    this.main.switchScene('game')
  }
  
  render(ctx) {
    const screenWidth = this.main.getScreenWidth()
    const screenHeight = this.main.getScreenHeight()
    
    // 绘制背景
    const gradient = ctx.createLinearGradient(0, 0, 0, screenHeight)
    gradient.addColorStop(0, '#0a0e27')
    gradient.addColorStop(1, '#1a1f3a')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, screenWidth, screenHeight)
    
    // 绘制星空背景
    this.drawStars(ctx)
    
    // 绘制标题
    this.drawTitle(ctx, screenWidth)
    
    // 绘制最高分
    this.drawHighScore(ctx, screenWidth)
    
    // 绘制飞机选择
    this.drawPlaneSelection(ctx, screenWidth)
    
    // 绘制按钮
    this.drawButtons(ctx, screenWidth)
    
    // 绘制控制说明
    this.drawControls(ctx, screenWidth)
  }
  
  drawTitle(ctx, screenWidth) {
    // 主标题
    ctx.fillStyle = '#00ffff'
    ctx.font = 'bold 42px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.shadowBlur = 15
    ctx.shadowColor = '#00ffff'
    ctx.fillText('⚡ 雷电-无限 ⚡', screenWidth / 2, this.titleY)
    
    // 副标题
    ctx.fillStyle = '#ffffff'
    ctx.font = '18px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.shadowBlur = 5
    ctx.shadowColor = '#ffffff'
    ctx.fillText('Thunder Fighter', screenWidth / 2, this.titleY + 30)
    ctx.shadowBlur = 0
  }
  
  drawHighScore(ctx, screenWidth) {
    // 背景圆角矩形
    this.drawRoundedRect(ctx, screenWidth / 2 - 150, this.highScoreY, 300, 50, 25, 'rgba(255, 215, 0, 0.2)')
    
    // 边框
    ctx.strokeStyle = '#ffd700'
    ctx.lineWidth = 2
    this.strokeRoundedRect(ctx, screenWidth / 2 - 150, this.highScoreY, 300, 50, 25)
    
    // 文字
    ctx.fillStyle = '#ffd700'
    ctx.font = 'bold 20px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.shadowBlur = 3
    ctx.shadowColor = '#ffd700'
    ctx.fillText(`🏆 最高分数: ${this.main.gameManager.getHighScore()} 🏆`, screenWidth / 2, this.highScoreY+35)
    ctx.shadowBlur = 0
  }
  
  drawStars(ctx) {
    const stars = this.main.gameManager.getStars()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    stars.forEach(star => {
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
      ctx.fill()
    })
  }
  
  drawPlaneSelection(ctx, screenWidth) {
    // 绘制战机选择标题
    ctx.fillStyle = '#00ffff'
    ctx.font = 'bold 24px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.shadowBlur = 5
    ctx.shadowColor = '#00ffff'
    ctx.fillText('🚀 选择你的战机 🚀', screenWidth / 2, 250)
    ctx.shadowBlur = 0
    
    const planeWidth = 240
    const planeHeight = 50
    const planeSpacing = 70 // 垂直间距
    
    // 计算所有战机的总高度
    const totalHeight = planeHeight * 3 + planeSpacing * 2
    const startY = (this.planeSelectionY - totalHeight / 2) + planeHeight / 2
    
    for (let i = 0; i < 3; i++) {
      const planeX = screenWidth / 2 - planeWidth / 2 // 水平居中
      const planeY = startY + i * (planeHeight + planeSpacing)
      
      // 添加轻微的浮动动画
      const floatTime = Date.now() / 1000 + i * 0.5
      const floatOffset = Math.sin(floatTime * 2) * 3
      
      // 触摸反馈效果
      let feedbackScale = 1
      let feedbackAlpha = 1
      if (this.touchFeedback.active && this.touchFeedback.planeIndex === i) {
        const feedbackTime = Date.now() - this.touchFeedback.startTime
        feedbackScale = 1 + Math.sin(feedbackTime * 0.02) * 0.05
        feedbackAlpha = 0.8 + Math.sin(feedbackTime * 0.03) * 0.2
      }
      
      // 绘制选择框背景
      if (i === this.selectedPlaneType) {
        // 选中状态
        ctx.globalAlpha = feedbackAlpha
        this.drawRoundedRect(ctx, planeX - 20, planeY - 50 + floatOffset, planeWidth + 40, planeHeight + 40, 25, 'rgba(0, 255, 0, 0.3)')
        ctx.strokeStyle = '#00ff00'
        ctx.lineWidth = 3
        this.strokeRoundedRect(ctx, planeX - 20, planeY - 50 + floatOffset, planeWidth + 40, planeHeight + 40, 25)
        
        // 选中状态的光晕效果
        ctx.shadowBlur = 15
        ctx.shadowColor = '#00ff00'
        this.strokeRoundedRect(ctx, planeX - 20, planeY - 50 + floatOffset, planeWidth + 40, planeHeight + 40, 25)
        ctx.shadowBlur = 0
      } else {
        // 未选中状态
        ctx.globalAlpha = feedbackAlpha
        this.drawRoundedRect(ctx, planeX - 20, planeY - 50 + floatOffset, planeWidth + 40, planeHeight + 40, 25, 'rgba(255, 255, 255, 0.08)')
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'
        ctx.lineWidth = 2
        this.strokeRoundedRect(ctx, planeX - 20, planeY - 50 + floatOffset, planeWidth + 40, planeHeight + 40, 25)
      }
      
      // 重置透明度
      ctx.globalAlpha = 1
      
      // 应用触摸反馈缩放
      ctx.save()
      if (this.touchFeedback.active && this.touchFeedback.planeIndex === i) {
        const centerX = planeX + planeWidth / 2
        const centerY = planeY + floatOffset
        ctx.translate(centerX, centerY)
        ctx.scale(feedbackScale, feedbackScale)
        ctx.translate(-centerX, -centerY)
      }
      
      // 绘制飞机
      this.drawPlane(ctx, planeX+20, planeY + floatOffset, i)
      
      // 绘制飞机名称
      ctx.fillStyle = '#ffffff'
      ctx.font = 'bold 18px "Microsoft YaHei", "微软雅黑", Arial'
      ctx.textAlign = 'center'
      ctx.shadowBlur = 3
      ctx.shadowColor = '#000000'
      ctx.fillText(this.planeOptions[i].name, planeX + planeWidth / 2, planeY-20 + floatOffset)
      ctx.shadowBlur = 0
      
      // 绘制飞机描述
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      ctx.font = '14px "Microsoft YaHei", "微软雅黑", Arial'
      ctx.fillText(this.planeOptions[i].desc, planeX + planeWidth / 2, planeY+ floatOffset)
      
      // 绘制选择提示
      if (i === this.selectedPlaneType) {
        ctx.fillStyle = '#00ff00'
        ctx.font = 'bold 16px "Microsoft YaHei", "微软雅黑", Arial'
        ctx.fillText('✓ 已选择', planeX + planeWidth / 2, planeY + 25 + floatOffset)
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
        ctx.font = 'bold 16px "Microsoft YaHei", "微软雅黑", Arial'
        ctx.fillText('点击选择', planeX + planeWidth / 2, planeY + 25 + floatOffset)
      }
      
      ctx.restore()
    }
  }
  
  drawPlane(ctx, x, y, planeType) {
    ctx.save()
    ctx.translate(x, y)
    
    if (planeType === 0) {
      // 闪电号
      ctx.fillStyle = '#00ffff'
      ctx.beginPath()
      ctx.moveTo(0, -15)
      ctx.lineTo(-10, 15)
      ctx.lineTo(-3, 8)
      ctx.lineTo(0, 10)
      ctx.lineTo(3, 8)
      ctx.lineTo(10, 15)
      ctx.closePath()
      ctx.fill()
      
      ctx.fillStyle = '#0099ff'
      ctx.fillRect(-2, -8, 4, 15)
    } else if (planeType === 1) {
      // 暴风号
      ctx.fillStyle = '#ff6600'
      ctx.beginPath()
      ctx.moveTo(0, -15)
      ctx.lineTo(-15, 15)
      ctx.lineTo(0, 8)
      ctx.lineTo(15, 15)
      ctx.closePath()
      ctx.fill()
      
      ctx.fillStyle = '#ff0000'
      ctx.fillRect(-6, -4, 12, 12)
    } else {
      // 幻影号
      ctx.fillStyle = '#9900ff'
      ctx.beginPath()
      ctx.arc(0, 0, 12, 0, Math.PI * 2)
      ctx.fill()
      
      ctx.fillStyle = '#ff00ff'
      ctx.beginPath()
      ctx.moveTo(0, -15)
      ctx.lineTo(-8, 0)
      ctx.lineTo(0, -4)
      ctx.lineTo(8, 0)
      ctx.closePath()
      ctx.fill()
    }
    
    ctx.restore()
  }
  
  drawButtons(ctx, screenWidth) {
    const buttonHeight = 60
    const buttonWidth = 240 // 稍微增加按钮宽度，让单个按钮更突出
    
    // 单人游戏按钮居中
    const singlePlayerX = (screenWidth - buttonWidth) / 2
    
    // 绘制按钮组背景
    const groupPadding = 25
    const groupWidth = buttonWidth + groupPadding * 2
    const groupHeight = buttonHeight + groupPadding * 2
    const groupX = (screenWidth - groupWidth) / 2
    const groupY = this.buttonY - groupPadding
    
    // 按钮组背景
    this.drawRoundedRect(ctx, groupX, groupY+200, groupWidth, groupHeight, 25, 'rgba(0, 0, 0, 0.3)')
    
    // 按钮组边框
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
    ctx.lineWidth = 1
    this.strokeRoundedRect(ctx, groupX, groupY+200, groupWidth, groupHeight, 25)
    
    // 脉冲动画效果
    const pulseTime = Date.now() / 1000
    const pulseScale = 1 + Math.sin(pulseTime * 2) * 0.02
    
    // 保存当前状态
    ctx.save()
    
    // 应用脉冲缩放
    const centerX = singlePlayerX + buttonWidth / 2
    const centerY = this.buttonY + buttonHeight / 2
    ctx.translate(centerX, centerY)
    ctx.scale(pulseScale, pulseScale)
    ctx.translate(-centerX, -centerY)
    
    // 单人游戏按钮
    this.drawButton(ctx, singlePlayerX, this.buttonY+200, buttonWidth, buttonHeight, '🎮 开始游戏', '#0066cc', '挑战自我，突破极限')
    
    // 恢复状态
    ctx.restore()
  }
  
  drawButton(ctx, x, y, width, height, text, color, subtitle) {
    // 按钮阴影
    ctx.shadowBlur = 12
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)'
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 4
    
    // 按钮背景
    const gradient = ctx.createLinearGradient(x, y, x, y + height)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, this.darkenColor(color, 0.3))
    
    this.drawRoundedRect(ctx, x, y, width, height, 30, gradient)
    
    // 重置阴影
    ctx.shadowBlur = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
    
    // 按钮边框
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 3
    this.strokeRoundedRect(ctx, x, y, width, height, 30)
    
    // 按钮高光效果
    const highlightGradient = ctx.createLinearGradient(x, y, x, y + height / 2)
    highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)')
    highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
    
    this.drawRoundedRect(ctx, x, y, width, height / 2, 30, highlightGradient)
    
    // 按钮主文字
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 22px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.shadowBlur = 3
    ctx.shadowColor = '#000000'
    ctx.fillText(text, x + width / 2, y + height / 2 - 5)
    ctx.shadowBlur = 0
    
    // 按钮副标题
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.font = 'bold 13px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.fillText(subtitle, x + width / 2, y + height / 2 + 18)
  }
  
  drawControls(ctx, screenWidth) {
    // 控制说明背景
    this.drawRoundedRect(ctx, screenWidth / 2 - 200, this.controlsY+200, 400, 80, 20, 'rgba(0, 0, 0, 0.3)')
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.font = 'bold 16px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.fillText('🎯 操作说明', screenWidth / 2, this.controlsY+220)
    ctx.fillText('📱 触摸屏幕移动战机，自动射击', screenWidth / 2, this.controlsY + 245)
    ctx.fillText('💎 收集道具提升能力，击败Boss获得高分', screenWidth / 2, this.controlsY + 265)
  }
  
  // 绘制圆角矩形
  drawRoundedRect(ctx, x, y, width, height, radius, fillStyle) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
    
    if (typeof fillStyle === 'string') {
      ctx.fillStyle = fillStyle
      ctx.fill()
    } else {
      ctx.fillStyle = fillStyle
      ctx.fill()
    }
    ctx.restore()
  }
  
  // 绘制圆角矩形边框
  strokeRoundedRect(ctx, x, y, width, height, radius) {
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.lineTo(x + width - radius, y)
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius)
    ctx.lineTo(x + width, y + height - radius)
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height)
    ctx.lineTo(x + radius, y + height)
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius)
    ctx.lineTo(x, y + radius)
    ctx.quadraticCurveTo(x, y, x + radius, y)
    ctx.closePath()
    ctx.stroke()
    ctx.restore()
  }
  
  darkenColor(color, factor) {
    const r = parseInt(color.substr(1, 2), 16)
    const g = parseInt(color.substr(3, 2), 16)
    const b = parseInt(color.substr(5, 2), 16)
    
    const newR = Math.floor(r * factor)
    const newG = Math.floor(g * factor)
    const newB = Math.floor(b * factor)
    
    return `#${newR.toString(16).padStart(2, '0')}${newG.toString(16).padStart(2, '0')}${newB.toString(16).padStart(2, '0')}`
  }
}
