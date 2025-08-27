// 道具类
export default class PowerUp {
  constructor(x, y) {
    this.x = x
    this.y = y
    this.width = 20
    this.height = 20
    this.type = ['bulletLevel', 'health', 'fireRate', 'speed'][Math.floor(Math.random() * 4)]
    this.speed = 2
    this.rotation = 0
  }
  
  update() {
    this.y += this.speed
    this.rotation += 0.1
  }
  
  draw(ctx) {
    ctx.save()
    ctx.translate(this.x, this.y)
    ctx.rotate(this.rotation)
    
    switch(this.type) {
      case 'bulletLevel':
        ctx.fillStyle = '#ffff00'
        ctx.fillRect(-10, -10, 20, 20)
        ctx.fillStyle = '#000'
        ctx.font = '16px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('P', 0, 5)
        break
      case 'health':
        ctx.fillStyle = '#00ff00'
        ctx.fillRect(-10, -10, 20, 20)
        ctx.fillStyle = '#fff'
        ctx.fillRect(-8, -2, 16, 4)
        ctx.fillRect(-2, -8, 4, 16)
        break
      case 'fireRate':
        ctx.fillStyle = '#ff00ff'
        ctx.beginPath()
        ctx.arc(0, 0, 10, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#fff'
        ctx.font = '16px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('F', 0, 5)
        break
      case 'speed':
        ctx.fillStyle = '#00ffff'
        ctx.beginPath()
        ctx.moveTo(0, -10)
        ctx.lineTo(-10, 10)
        ctx.lineTo(10, 10)
        ctx.closePath()
        ctx.fill()
        break
    }
    
    ctx.restore()
  }
  
  applyEffect(player, gameManager) {
    switch(this.type) {
      case 'bulletLevel':
        player.bulletLevel = Math.min(player.bulletLevel + 1, 5)
        break
      case 'health':
        player.health = Math.min(player.health + 50, player.maxHealth)
        if (player.health === player.maxHealth) {
          player.lives = Math.min(player.lives + 1, 10)
        }
        break
      case 'fireRate':
        player.fireRate = Math.max(player.fireRate - 50, 100)
        break
      case 'speed':
        player.speed = Math.min(player.speed + 1, 10)
        break
    }
    
    gameManager.addScore(50)
    
    // 播放道具音效
    if (gameManager.main.audioManager) {
      gameManager.main.audioManager.playSound('powerUp')
    }
  }
  
  isOutOfBounds(screenHeight) {
    return this.y > screenHeight
  }
}
