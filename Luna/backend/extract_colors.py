from PIL import Image
import sys, os

image_path = os.path.abspath(os.path.join(os.path.expanduser('~'), '.gemini', 'antigravity', 'brain', 'c4bfdd5a-d9ab-4c28-80db-7911f94b086f', 'land_book_ipad_air_1776503854896.webp'))

if not os.path.exists(image_path):
    print('Image not found:', image_path)
    sys.exit(1)

# Open image and resize to speed up processing
img = Image.open(image_path).convert('RGB')
img = img.resize((200, 200))  # reduce size

# Get colors
colors = img.getcolors(200*200)  # maxcolors
if not colors:
    print('No colors found')
    sys.exit(1)

# Sort by frequency
colors.sort(reverse=True, key=lambda x: x[0])
# Take top 10
top = colors[:10]

# Convert to hex
hex_colors = ['#%02x%02x%02x' % c[1] for c in top]
print('Top colors:', ', '.join(hex_colors))
