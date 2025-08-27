// 游戏结束场景
export default class GameOverScene {
  constructor(main) {
    this.main = main
    this.gameManager = main.gameManager
  }
  
  onEnter() {
    // 游戏结束时的处理
  }
  
  onTouchStart(e) {
    const touch = e.touches[0]
    const x = touch.clientX
    const y = touch.clientY
    
    const screenWidth = this.main.getScreenWidth()
    const screenHeight = this.main.getScreenHeight()
    
    // 重新开始按钮
    const restartButtonY = screenHeight / 2 + 80
    const buttonHeight = 60
    const buttonWidth = 220
    
    const restartButtonX = screenWidth / 2 - buttonWidth - 20
    if (x >= restartButtonX && x <= restartButtonX + buttonWidth &&
        y >= restartButtonY && y <= restartButtonY + buttonHeight) {
      this.restartGame()
      return
    }
    
    // 返回菜单按钮
    const menuButtonX = screenWidth / 2 + 20
    if (x >= menuButtonX && x <= menuButtonX + buttonWidth &&
        y >= restartButtonY && y <= restartButtonY + buttonHeight) {
      this.returnToMenu()
      return
    }
  }
  
  restartGame() {
    this.gameManager.restart()
    this.main.switchScene('game')
  }
  
  returnToMenu() {
    this.main.switchScene('menu')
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
    
    // 绘制游戏结束面板
    this.drawGameOverPanel(ctx, screenWidth, screenHeight)
    
    // 绘制按钮
    this.drawButtons(ctx, screenWidth, screenHeight)
    
    // 绘制鼓励文字
    this.drawEncouragement(ctx, screenWidth, screenHeight)
  }
  
  drawGameOverPanel(ctx, screenWidth, screenHeight) {
    const panelWidth = 250
    const panelHeight = 140
    const panelX = (screenWidth - panelWidth) / 2
    const panelY = screenHeight / 2 - 150
    
    // 面板背景
    this.drawRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 25, 'rgba(0, 0, 0, 0.8)')
    
    // 面板边框
    ctx.strokeStyle = '#ff0000'
    ctx.lineWidth = 3
    this.strokeRoundedRect(ctx, panelX, panelY, panelWidth, panelHeight, 25)
    
    // 游戏结束标题
    ctx.fillStyle = '#ff0000'
    ctx.font = 'bold 36px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.shadowBlur = 15
    ctx.shadowColor = '#ff0000'
    ctx.fillText('🎮 游戏结束 🎮', screenWidth / 2, panelY + 50)
    ctx.shadowBlur = 0
    
    // 得分
    ctx.fillStyle = '#ffff00'
    ctx.font = 'bold 24px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.shadowBlur = 5
    ctx.shadowColor = '#ffff00'
    ctx.fillText(`🏆 最终得分: ${this.gameManager.getScore()} 🏆`, screenWidth / 2, panelY + 90)
    ctx.shadowBlur = 0
    
    // 最高分
    ctx.fillStyle = '#00ffff'
    ctx.font = 'bold 20px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.shadowBlur = 3
    ctx.shadowColor = '#00ffff'
    ctx.fillText(`🌟 最高分数: ${this.gameManager.getHighScore()} 🌟`, screenWidth / 2, panelY + 120)
    ctx.shadowBlur = 0
    
    // 是否破纪录
    if (this.gameManager.getScore() >= this.gameManager.getHighScore() && this.gameManager.getScore() > 0) {
      ctx.fillStyle = '#ff6b6b'
      ctx.font = 'bold 18px "Microsoft YaHei", "微软雅黑", Arial'
      ctx.fillText('🎉 恭喜！新纪录！🎉', screenWidth / 2, panelY + 150)
    }
  }
  
  drawStars(ctx) {
    const stars = this.gameManager.getStars()
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    stars.forEach(star => {
      ctx.beginPath()
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2)
      ctx.fill()
    })
  }
  
  drawButtons(ctx, screenWidth, screenHeight) {
    const buttonHeight = 60
    const buttonWidth = 220
    const buttonY = screenHeight / 2 + 80
    
    // 重新开始按钮
    const restartButtonX = screenWidth / 2 - buttonWidth - 20
    this.drawButton(ctx, restartButtonX, buttonY, buttonWidth, buttonHeight, '🔄 重新开始', '#0066cc', '再次挑战')
    
    // 返回菜单按钮
    const menuButtonX = screenWidth / 2 + 20
    this.drawButton(ctx, menuButtonX, buttonY, buttonWidth, buttonHeight, '🏠 返回菜单', '#00cc66', '选择战机')
  }
  
  drawButton(ctx, x, y, width, height, text, color, subtitle) {
    // 按钮背景
    const gradient = ctx.createLinearGradient(x, y, x, y + height)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, this.darkenColor(color, 0.3))
    
    this.drawRoundedRect(ctx, x, y, width, height, 30, gradient)
    
    // 按钮边框
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    this.strokeRoundedRect(ctx, x, y, width, height, 30)
    
    // 按钮主文字
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 20px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.fillText(text, x + width / 2, y + height / 2 - 5)
    
    // 按钮副标题
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    ctx.font = '12px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.fillText(subtitle, x + width / 2, y + height / 2 + 15)
  }
  
  drawEncouragement(ctx, screenWidth, screenHeight) {
    const encouragementY = screenHeight - 100
    
    // 鼓励文字背景
    this.drawRoundedRect(ctx, screenWidth / 2 - 200, encouragementY - 20, 400, 40, 20, 'rgba(0, 0, 0, 0.5)')
    
    // 根据分数显示不同的鼓励文字
    let encouragementText = ''
    let textColor = '#ffffff'
    
    if (this.gameManager.getScore() >= this.gameManager.getHighScore() && this.gameManager.getScore() > 0) {
      encouragementText = '🎉 太棒了！你创造了新纪录！继续加油！'
      textColor = '#ffd700'
    } else if (this.gameManager.getScore() > 1000) {
      encouragementText = '🌟 表现不错！再试一次，挑战更高分！'
      textColor = '#00ffff'
    } else if (this.gameManager.getScore() > 500) {
      encouragementText = '💪 继续努力！收集更多道具提升能力！'
      textColor = '#ff6b6b'
    } else {
      encouragementText = '🚀 新手飞行员！多练习，你会越来越强！'
      textColor = '#4ecdc4'
    }
    
    ctx.fillStyle = textColor
    ctx.font = 'bold 16px "Microsoft YaHei", "微软雅黑", Arial'
    ctx.textAlign = 'center'
    ctx.fillText(encouragementText, screenWidth / 2, encouragementY + 5)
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
