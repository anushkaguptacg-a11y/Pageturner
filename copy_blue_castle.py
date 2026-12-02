import shutil
import os
src = r"C:\Users\HP\.gemini\antigravity\brain\5d641d52-8c00-4a64-94d9-34140b05be12\book_blue_castle_1781961948423.png"
dest = r"C:\Users\HP\.gemini\antigravity\scratch\pageturner\assets\book_blue_castle.png"
if os.path.exists(src):
    shutil.copy2(src, dest)
    print("Copied Blue Castle cover!")
else:
    print("Source not found")