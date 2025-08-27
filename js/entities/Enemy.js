// 敌机类
export default class Enemy {
  constructor(x, y, type = 'normal') {
    this.x = x
    this.y = y
    this.type = type
    this.width = type === 'normal' ? 30 : type === 'elite' ? 40 : 35
    this.height = type === 'normal' ? 30 : type === 'elite' ? 40 : 35
    this.speed = type === 'normal' ? 2 : type === 'elite' ? 1.5 : 4
    this.maxHealth = type === 'normal' ? 30 : type === 'elite' ? 60 : 25
    this.health = this.maxHealth
    this.lastShot = Date.now()
    this.fireRate = type === 'normal' ? 2000 : type === 'elite' ? 1500 : 1000
    this.scoreValue = type === 'normal' ? 100 : type === 'elite' ? 200 : 150
    this.movePattern = Math.random() < 0.4 ? 'straight' : Math.random() < 0.3 ? 'zigzag' : 'teleport'
    this.zigzagPhase = Math.random() * Math.PI * 2
    this.teleportTimer = 0
    this.teleportInterval = type === 'teleport' ? 2000 : 0
    this.originalX = x
    
    // 性能优化：缓存绘制路径
    this.cachedPaths = {}
    this.initPaths()
  }
  
  initPaths() {
    // 预计算并缓存绘制路径
    try {
      // 普通敌机路径
      const normalPath = new Path2D()
      normalPath.moveTo(0, 15)
      normalPath.lineTo(-15, -15)
      normalPath.lineTo(0, -5)
      normalPath.lineTo(15, -15)
      normalPath.closePath()
      this.cachedPaths.normal = normalPath
      
      // 闪现敌机路径
      const teleportPath = new Path2D()
      teleportPath.moveTo(0, 15)
      teleportPath.lineTo(-15, -15)
      teleportPath.lineTo(0, -5)
      teleportPath.lineTo(15, -15)
      teleportPath.closePath()
      this.cachedPaths.teleport = teleportPath
    } catch (e) {
      // 如果不支持Path2D，使用传统方式
      this.cachedPaths = null
    }
  }
  
  update(gameManager) {
    if (this.movePattern === 'straight') {
      this.y += this.speed
    } else if (this.movePattern === 'zigzag') {
      this.y += this.speed
      this.x += Math.sin(this.zigzagPhase) * 2
      this.zigzagPhase += 0.1
    } else if (this.movePattern === 'teleport') {
      this.y += this.speed
      this.teleportTimer += 16 // 假设60fps
      if (this.teleportTimer >= this.teleportInterval) {
        this.x = Math.random() * (gameManager.main.getScreenWidth() - this.width)
        this.teleportTimer = 0
      }
    }
    
    // 边界检测
    this.x = Math.max(0, Math.min(gameManager.main.getScreenWidth() - this.width, this.x))
    
    // 射击
    if (Date.now() - this.lastShot > this.fireRate && Math.random() < 0.3) {
      this.shoot(gameManager)
      this.lastShot = Date.now()
    }
  }
  
  shoot(gameManager) {
    const angle = Math.random() * 0.5 - 0.25 // 随机偏移角度
    const Bullet = require('./Bullet').default
    gameManager.bullets.push(new Bullet(
      this.x + this.width / 2 - 2,
      this.y + this.height,
      Math.sin(angle) * 3,
      Math.cos(angle) * 5,
      'enemy',
      5
    ))
  }
  
  takeDamage(damage, gameManager) {
    this.health -= damage
    if (this.health <= 0) {
      gameManager.addScore(this.scoreValue)
      gameManager.createExplosion(this.x + this.width / 2, this.y + this.height / 2, 15)
      
      // 掉落道具
      if (Math.random() < 0.2) {
        const PowerUp = require('./PowerUp').default
        gameManager.powerUps.push(new PowerUp(this.x + this.width / 2, this.y + this.height / 2))
      }
      
      return true
    }
    return false
  }
  
  draw(ctx) {
    ctx.save()
    ctx.translate(this.x + this.width / 2, this.y + this.height / 2)
    
    if (this.type === 'normal') {
      // 普通敌机 - 红色系，添加发光效果
      if (this.cachedPaths && this.cachedPaths.normal) {
        // 发光效果
        ctx.shadowBlur = 8
        ctx.shadowColor = '#ff0000'
        ctx.fillStyle = '#ff4444'
        ctx.fill(this.cachedPaths.normal)
        
        // 边框
        ctx.shadowBlur = 0
        ctx.strokeStyle = '#ff6666'
        ctx.lineWidth = 2
        ctx.stroke(this.cachedPaths.normal)
        
        // 高光效果
        ctx.fillStyle = '#ff8888'
        ctx.fill(this.cachedPaths.normal)
      } else {
        // 传统绘制方式作为后备
        ctx.shadowBlur = 8
        ctx.shadowColor = '#ff0000'
        ctx.fillStyle = '#ff4444'
        ctx.beginPath()
        ctx.moveTo(0, 15)
        ctx.lineTo(-15, -15)
        ctx.lineTo(0, -5)
        ctx.lineTo(15, -15)
        ctx.closePath()
        ctx.fill()
        
        // 边框
        ctx.shadowBlur = 0
        ctx.strokeStyle = '#ff6666'
        ctx.lineWidth = 2
        ctx.stroke()
        
        // 高光效果
        ctx.fillStyle = '#ff8888'
        ctx.beginPath()
        ctx.moveTo(0, 15)
        ctx.lineTo(-15, -15)
        ctx.lineTo(0, -5)
        ctx.lineTo(15, -15)
        ctx.closePath()
        ctx.fill()
      }
    } else if (this.type === 'elite') {
      // 精英敌机 - 紫色系，添加渐变和发光效果
      // 外发光
      ctx.shadowBlur = 12
      ctx.shadowColor = '#ff00ff'
      
      // 渐变背景
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 25)
      gradient.addColorStop(0, '#ff44ff')
      gradient.addColorStop(0.7, '#ff00ff')
      gradient.addColorStop(1, '#cc00cc')
      
      ctx.fillStyle = gradient
      ctx.fillRect(-20, -20, 40, 40)
      
      // 内层
      ctx.shadowBlur = 0
      ctx.fillStyle = '#ff0099'
      ctx.fillRect(-15, -15, 30, 30)
      
      // 高光效果
      ctx.fillStyle = '#ff44ff'
      ctx.fillRect(-12, -12, 24, 24)
      
      // 边框
      ctx.strokeStyle = '#ffffff'
      ctx.lineWidth = 2
      ctx.strokeRect(-20, -20, 40, 40)
    } else if (this.type === 'teleport') {
      // 闪现敌机 - 青色系，添加闪烁发光效果
      const flashIntensity = Math.sin(Date.now() * 0.01) * 0.3 + 0.7
      
      if (this.cachedPaths && this.cachedPaths.teleport) {
        // 发光效果
        ctx.shadowBlur = 15 * flashIntensity
        ctx.shadowColor = '#00ffff'
        ctx.fillStyle = `rgba(0, ${Math.floor(255 * flashIntensity)}, ${Math.floor(255 * flashIntensity)}, 0.9)`
        ctx.fill(this.cachedPaths.teleport)
        
        // 边框
        ctx.shadowBlur = 0
        ctx.strokeStyle = '#00ffff'
        ctx.lineWidth = 3
        ctx.stroke(this.cachedPaths.teleport)
        
        // 闪现效果
        if (Math.floor(Date.now() / 100) % 2 === 0) {
          ctx.strokeStyle = '#ffffff'
          ctx.lineWidth = 4
          ctx.stroke(this.cachedPaths.teleport)
          
          // 额外发光
          ctx.shadowBlur = 20
          ctx.shadowColor = '#ffffff'
          ctx.stroke(this.cachedPaths.teleport)
        }
      } else {
        // 传统绘制方式作为后备
        ctx.shadowBlur = 15 * flashIntensity
        ctx.shadowColor = '#00ffff'
        ctx.fillStyle = `rgba(0, ${Math.floor(255 * flashIntensity)}, ${Math.floor(255 * flashIntensity)}, 0.9)`
        ctx.beginPath()
        ctx.moveTo(0, 15)
        ctx.lineTo(-15, -15)
        ctx.lineTo(0, -5)
        ctx.lineTo(15, -15)
        ctx.closePath()
        ctx.fill()
        
        // 边框
        ctx.shadowBlur = 0
        ctx.strokeStyle = '#00ffff'
        ctx.lineWidth = 3
        ctx.stroke()
        
        // 闪现效果
        if (Math.floor(Date.now() / 100) % 2 === 0) {
          ctx.strokeStyle = '#ffffff'
          ctx.lineWidth = 4
          ctx.stroke()
          
          // 额外发光
          ctx.shadowBlur = 20
          ctx.shadowColor = '#ffffff'
          ctx.stroke()
        }
      }
    }
    
    ctx.restore()
    
    // 血条
    if (this.health < this.maxHealth) {
      this.drawHealthBar(ctx)
    }
  }
  
  drawHealthBar(ctx) {
    const barWidth = this.width
    const barHeight = 4
    const barX = this.x
    const barY = this.y - 12
    
    // 使用简化的矩形绘制，提高性能
    const healthPercent = this.health / this.maxHealth
    const fillWidth = barWidth * healthPercent
    
    // 血条背景 - 增强对比度
    ctx.fillStyle = 'rgba(255, 0, 0, 0.5)'
    ctx.fillRect(barX, barY, barWidth, barHeight)
    
    // 血条填充 - 使用更鲜艳的颜色
    if (healthPercent > 0.6) {
      ctx.fillStyle = '#00ff00' // 纯绿色
    } else if (healthPercent > 0.3) {
      ctx.fillStyle = '#ffff00' // 纯黄色
    } else {
      ctx.fillStyle = '#ff0000' // 纯红色
    }
    ctx.fillRect(barX, barY, fillWidth, barHeight)
    
    // 增强边框对比度
    ctx.strokeStyle = '#ffffff'
    ctx.lineWidth = 2
    ctx.strokeRect(barX, barY, barWidth, barHeight)
    
    // 添加内发光效果
    ctx.shadowBlur = 3
    ctx.shadowColor = healthPercent > 0.6 ? '#00ff00' : healthPercent > 0.3 ? '#ffff00' : '#ff0000'
    ctx.strokeRect(barX, barY, barWidth, barHeight)
    ctx.shadowBlur = 0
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
  
  isOutOfBounds(screenHeight) {
    return this.y > screenHeight
  }
}
