import os
import shutil
src_dir = r"C:\Users\HP\.gemini\antigravity\brain\5d641d52-8c00-4a64-94d9-34140b05be12"
dest_dir = r"C:\Users\HP\.gemini\antigravity\scratch\pageturner\assets"
os.makedirs(dest_dir, exist_ok=True)
mappings = {
    "author_matt_1781948440847.png": "author_matt.png",
    "book_alchemist_1781949174123.png": "book_alchemist.png",
    "book_atomic_habits_1781949103822.png": "book_atomic_habits.png",
    "book_circe_1781949258435.png": "book_circe.png",
    "book_evelyn_hugo_1781949290359.png": "book_evelyn_hugo.png",
    "book_ikigai_1781949121215.png": "book_ikigai.png",
    "book_kafka_shore_1781949210728.png": "book_kafka_shore.png",
    "book_little_life_1781949228293.png": "book_little_life.png",
    "book_midnight_library_1781948457958.png": "book_midnight_library.png",
    "book_normal_people_1781949274699.png": "book_normal_people.png",
    "book_secret_history_1781949190983.png": "book_secret_history.png",
    "book_silent_patient_1781949138873.png": "book_silent_patient.png",
    "book_verity_1781949154962.png": "book_verity.png",
    "hero_books_1781948227810.png": "hero_books.png",
    "indie_bg_1781948405878.png": "indie_bg.png",
    "thrifted_bg_1781948423891.png": "thrifted_bg.png"
}
for src_name, dest_name in mappings.items():
    src_path = os.path.join(src_dir, src_name)
    dest_path = os.path.join(dest_dir, dest_name)
    if os.path.exists(src_path):
        print(f"Copying {src_name} -> {dest_name}")
        shutil.copy2(src_path, dest_path)
    else:
        print(f"Source not found: {src_path}")
print("Done copying existing assets!")
