import urllib.request
from PIL import Image
import io
from collections import deque

# 下载图片
url = "https://aka.doubaocdn.com/s/e0T91wnAOb"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
response = urllib.request.urlopen(req, timeout=15)
img_data = response.read()

# 打开图片并转换为RGBA
img = Image.open(io.BytesIO(img_data)).convert('RGBA')
print(f"原始尺寸: {img.size}, 模式: {img.mode}")

pixels = img.load()
width, height = img.size

# 使用泛洪填充（flood fill）从四个角开始，把背景变成透明
# 这样不会影响到白色握把（因为握把和背景之间有蓝色轮廓隔开）

def flood_fill_transparent(start_x, start_y, tolerance=30):
    """从指定点开始泛洪填充，将相似颜色的背景设为透明"""
    if pixels[start_x, start_y][3] == 0:
        return  # 已经是透明的了
    
    # 获取起始点颜色
    start_r, start_g, start_b, start_a = pixels[start_x, start_y]
    
    queue = deque()
    queue.append((start_x, start_y))
    visited = set()
    
    while queue:
        x, y = queue.popleft()
        
        if (x, y) in visited:
            continue
        if x < 0 or x >= width or y < 0 or y >= height:
            continue
            
        visited.add((x, y))
        
        r, g, b, a = pixels[x, y]
        
        # 检查颜色是否接近背景色（浅色）
        # 计算颜色距离
        color_diff = abs(r - start_r) + abs(g - start_g) + abs(b - start_b)
        
        if color_diff <= tolerance and a > 0:
            # 设为透明
            pixels[x, y] = (r, g, b, 0)
            
            # 添加相邻像素
            queue.append((x + 1, y))
            queue.append((x - 1, y))
            queue.append((x, y + 1))
            queue.append((x, y - 1))

# 从四个角开始泛洪填充
flood_fill_transparent(0, 0)
flood_fill_transparent(width - 1, 0)
flood_fill_transparent(0, height - 1)
flood_fill_transparent(width - 1, height - 1)

# 再从边缘中间点填充，确保所有背景都被处理
flood_fill_transparent(width // 2, 0)
flood_fill_transparent(width // 2, height - 1)
flood_fill_transparent(0, height // 2)
flood_fill_transparent(width - 1, height // 2)

# 统计透明像素
transparent = 0
for x in range(width):
    for y in range(height):
        if pixels[x, y][3] == 0:
            transparent += 1

print(f"透明像素: {transparent}/{width * height}")

# 保存
output_path = r"C:\Users\mima0\.doubao\chats\2026-06-23\new-chat-1\像素手枪.png"
img.save(output_path, "PNG")
print(f"已保存到: {output_path}")
