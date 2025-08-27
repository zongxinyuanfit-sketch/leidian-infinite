// 子弹类
export default class Bullet {
  constructor(x, y, vx, vy, owner, damage) {
    this.x = x
    this.y = y
    this.vx = vx
    this.vy = vy
    this.owner = owner
    this.damage = damage
    this.width = 4
    this.height = owner === 'boss' ? 8 : 10
  }
  
  update() {
    this.x += this.vx
    this.y += this.vy
  }
  
  draw(ctx) {
    if (this.owner === 'player') {
      // 玩家子弹 - 更炫酷的效果
      ctx.fillStyle = '#00ffff'
      ctx.shadowBlur = 15
      ctx.shadowColor = '#00ffff'
      
      // 绘制发光子弹
      ctx.beginPath()
      ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2)
      ctx.fill()
      
      // 内层光晕
      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/4, 0, Math.PI * 2)
      ctx.fill()
      
    } else if (this.owner === 'boss') {
      // Boss子弹
      ctx.fillStyle = '#ff00ff'
      ctx.shadowBlur = 12
      ctx.shadowColor = '#ff00ff'
      ctx.fillRect(this.x, this.y, this.width, this.height)
      
    } else {
      // 敌机子弹
      ctx.fillStyle = '#ffff00'
      ctx.shadowBlur = 8
      ctx.shadowColor = '#ffff00'
      ctx.fillRect(this.x, this.y, this.width, this.height)
    }
    
    ctx.shadowBlur = 0
  }
  
  isOutOfBounds(screenWidth, screenHeight) {
    return this.y < -10 || this.y > screenHeight + 10 ||
           this.x < -10 || this.x > screenWidth + 10
  }
}
