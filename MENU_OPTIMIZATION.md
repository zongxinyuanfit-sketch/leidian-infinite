# 菜单场景战机选择优化说明

## 问题描述
原来的战机按钮选择事件需要点按多次才能选中，用户体验不佳。

## 优化方案

### 1. 触摸检测区域优化
- **扩大触摸区域**: 在原有区域基础上增加10px边距
- **提高触摸响应性**: 减少触摸检测的精确度要求

### 2. 触摸反馈系统
- **视觉反馈**: 触摸时战机会有缩放和透明度变化
- **状态跟踪**: 实时跟踪触摸状态和位置
- **动画效果**: 添加脉冲动画，增强交互感

### 3. 事件处理优化
- **onTouchStart**: 立即选中战机，设置触摸反馈
- **onTouchMove**: 跟踪触摸移动，更新反馈状态
- **onTouchEnd**: 清除触摸反馈状态

### 4. 用户体验改进
- **音效反馈**: 选择时播放音效（如果支持）
- **视觉提示**: 未选中战机显示"点击选择"提示
- **选中确认**: 已选中战机显示"✓ 已选择"确认

## 技术实现

### 触摸检测逻辑
```javascript
// 扩大触摸检测区域
const touchMargin = 10
if (x >= planeX - touchMargin && x <= planeX + planeWidth + touchMargin &&
    y >= planeY - touchMargin && y <= planeY + planeHeight + touchMargin) {
  // 立即选中战机
  this.selectedPlaneType = i
  // 设置触摸反馈
  this.touchFeedback.active = true
}
```

### 触摸反馈效果
```javascript
// 触摸反馈动画
if (this.touchFeedback.active && this.touchFeedback.planeIndex === i) {
  const feedbackTime = Date.now() - this.touchFeedback.startTime
  feedbackScale = 1 + Math.sin(feedbackTime * 0.02) * 0.05
  feedbackAlpha = 0.8 + Math.sin(feedbackTime * 0.03) * 0.2
}
```

## 优化效果

- ✅ **一次点击即选中**: 解决了多次点击的问题
- ✅ **触摸响应更快**: 扩大检测区域，提高触摸成功率
- ✅ **视觉反馈丰富**: 触摸时有明显的视觉变化
- ✅ **用户体验提升**: 操作更加直观和流畅

## 兼容性
- 支持所有触摸设备
- 自动处理触摸事件
- 优雅降级，不影响原有功能

## 使用方法
无需额外配置，优化自动生效。触摸战机选择区域即可立即选中对应战机。
