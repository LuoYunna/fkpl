import urllib.request
from PIL import Image
import io

# 下载图片
url = "https://aka.doubaocdn.com/s/s07w1wn9R6"
req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
response = urllib.request.urlopen(req, timeout=15)
img_data = response.read()

# 打开图片
img = Image.open(io.BytesIO(img_data))
print(f"原始尺寸: {img.size}, 模式: {img.mode}")

# 转换为RGBA确保有透明通道
if img.mode != 'RGBA':
    img = img.convert('RGBA')

# 调整到32x32，使用最近邻插值保持像素风格
img_32 = img.resize((32, 32), Image.NEAREST)

# 处理背景：将白色/浅色背景变为透明
# 先获取像素数据
pixels = img_32.load()
width, height = img_32.size

# 将接近白色的背景像素设为透明
for x in range(width):
    for y in range(height):
        r, g, b, a = pixels[x, y]
        # 如果像素很亮（接近白色/浅灰），设为透明
        if r > 200 and g > 200 and b > 200:
            pixels[x, y] = (r, g, b, 0)

# 保存为PNG，保持透明背景
output_path = r"C:\Users\mima0\.doubao\chats\2026-06-23\new-chat-1\像素手枪.png"
img_32.save(output_path, "PNG")

print(f"已保存到: {output_path}")
print(f"尺寸: {img_32.size}")
print(f"模式: {img_32.mode}")
