from PIL import Image

# 创建32x32的透明背景图片
img = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
pixels = img.load()

# 颜色定义
DARK_BLUE = (20, 50, 120, 255)    # 深蓝色（轮廓/阴影）
MID_BLUE = (40, 90, 180, 255)     # 中蓝色（枪身主体）
LIGHT_BLUE = (70, 130, 220, 255)  # 浅蓝色（高光）
WHITE = (240, 240, 245, 255)      # 白色（握把）
OFF_WHITE = (210, 210, 220, 255)  # 灰白色（握把阴影）
BLACK = (10, 10, 20, 255)         # 黑色（细节）

# 画手枪（枪口朝右，握把在左下）
# 枪管部分（上半部分）
# 滑套顶部
for x in range(8, 28):
    pixels[x, 7] = DARK_BLUE
for x in range(9, 27):
    pixels[x, 8] = MID_BLUE
    pixels[x, 9] = MID_BLUE
    pixels[x, 10] = LIGHT_BLUE

# 枪口
pixels[27, 8] = DARK_BLUE
pixels[27, 9] = BLACK
pixels[27, 10] = DARK_BLUE
pixels[28, 9] = DARK_BLUE

# 枪管中部
for x in range(6, 26):
    pixels[x, 11] = DARK_BLUE
for x in range(7, 25):
    pixels[x, 12] = MID_BLUE
    pixels[x, 13] = MID_BLUE

# 抛壳口/细节
pixels[16, 8] = LIGHT_BLUE
pixels[17, 8] = LIGHT_BLUE
pixels[18, 8] = WHITE
pixels[19, 8] = WHITE
pixels[20, 8] = LIGHT_BLUE

# 瞄准具
pixels[10, 6] = DARK_BLUE
pixels[11, 6] = DARK_BLUE
pixels[24, 6] = DARK_BLUE
pixels[25, 6] = DARK_BLUE

# 扳机护圈
pixels[12, 14] = DARK_BLUE
pixels[13, 15] = DARK_BLUE
pixels[14, 16] = DARK_BLUE
pixels[15, 16] = DARK_BLUE
pixels[16, 15] = DARK_BLUE
pixels[17, 14] = DARK_BLUE

# 扳机
pixels[14, 14] = BLACK
pixels[15, 14] = BLACK
pixels[14, 15] = BLACK
pixels[15, 15] = BLACK

# 握把（白色）
# 握把左侧轮廓
pixels[7, 14] = DARK_BLUE
pixels[6, 15] = DARK_BLUE
pixels[5, 16] = DARK_BLUE
pixels[5, 17] = DARK_BLUE
pixels[5, 18] = DARK_BLUE
pixels[5, 19] = DARK_BLUE
pixels[5, 20] = DARK_BLUE
pixels[6, 21] = DARK_BLUE
pixels[7, 22] = DARK_BLUE
pixels[8, 23] = DARK_BLUE
pixels[9, 24] = DARK_BLUE
pixels[10, 24] = DARK_BLUE

# 握把右侧轮廓
pixels[14, 14] = DARK_BLUE
pixels[14, 15] = DARK_BLUE
pixels[14, 16] = DARK_BLUE
pixels[14, 17] = DARK_BLUE
pixels[14, 18] = DARK_BLUE
pixels[14, 19] = DARK_BLUE
pixels[14, 20] = DARK_BLUE
pixels[14, 21] = DARK_BLUE
pixels[14, 22] = DARK_BLUE
pixels[14, 23] = DARK_BLUE
pixels[13, 24] = DARK_BLUE
pixels[12, 24] = DARK_BLUE
pixels[11, 24] = DARK_BLUE

# 握把填充（白色）
for y in range(15, 24):
    for x in range(6, 14):
        if pixels[x, y][3] == 0:  # 如果还没画过
            pixels[x, y] = WHITE

# 握把底部
for x in range(6, 14):
    pixels[x, 24] = DARK_BLUE

# 握把高光
for y in range(16, 23):
    pixels[7, y] = WHITE
    pixels[8, y] = WHITE

# 握把阴影
for y in range(16, 23):
    pixels[12, y] = OFF_WHITE
    pixels[13, y] = OFF_WHITE

# 握把螺丝/细节
pixels[9, 18] = DARK_BLUE
pixels[10, 18] = DARK_BLUE
pixels[9, 22] = DARK_BLUE
pixels[10, 22] = DARK_BLUE

# 枪身底部
for x in range(14, 22):
    pixels[x, 14] = DARK_BLUE

# 弹匣释放
pixels[15, 13] = DARK_BLUE
pixels[16, 13] = LIGHT_BLUE

# 滑套纹路
for i in range(5):
    x = 20 + i * 2
    pixels[x, 8] = DARK_BLUE
    pixels[x, 9] = DARK_BLUE
    pixels[x, 10] = DARK_BLUE

# 保存
output_path = r"C:\Users\mima0\.doubao\chats\2026-06-23\new-chat-1\像素手枪.png"
img.save(output_path, "PNG")

print(f"已保存到: {output_path}")
print(f"尺寸: {img.size}")
print(f"模式: {img.mode}")
