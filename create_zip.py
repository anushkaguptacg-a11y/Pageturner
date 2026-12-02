import os
import zipfile
project_dir = r"C:\Users\HP\.gemini\antigravity\scratch\pageturner"
zip_path = r"C:\Users\HP\.gemini\antigravity\scratch\pageturner\pageturner.zip"
def zipdir(path, ziph):
    # ziph is zipfile.ZipFile object
    for root, dirs, files in os.walk(path):
        for file in files:
            if file == 'pageturner.zip' or file == 'create_zip.py':
                continue
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, path)
            ziph.write(file_path, arcname)
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
    zipdir(project_dir, zipf)
print("Project successfully zipped to pageturner.zip!")
