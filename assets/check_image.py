from PIL import Image
import os

folder = r'C:\Users\mima0\.doubao\chats\2026-06-23\new-chat-1'
files = ['square-head-full-frame.png', 'rounded-vertical-eyes.png']

for f in files:
    path = os.path.join(folder, f)
    img = Image.open(path)
    print(f'{f}:')
    print(f'  尺寸: {img.size}')
    print(f'  模式: {img.mode}')
    print(f'  文件大小: {os.path.getsize(path)} bytes')
    
    # 获取主要颜色
    if img.mode in ('RGBA', 'RGB'):
        small = img.resize((50, 50))
        colors = small.getcolors(50*50)
        if colors:
            colors.sort(reverse=True)
            top_colors = colors[:5]
            print(f'  主要颜色:')
            for count, color in top_colors:
                print(f'    {color}: {count}像素')
    print()
