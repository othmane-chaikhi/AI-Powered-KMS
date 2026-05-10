import zipfile
import os

source_dir = r"D:\PFE"
zip_path = r"D:\PFE_Project_Clean.zip"

excludes = {
    ".venv", "node_modules", "__pycache__", "data_storage", 
    ".qdrant_storage", ".git", ".idea", ".vscode"
}
exclude_exts = {".db", ".log", ".zip"}

with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(source_dir):
        # Modify dirs in-place to exclude unwanted directories
        dirs[:] = [d for d in dirs if d not in excludes]
        
        for file in files:
            # Exclude specific files and extensions
            if file == ".env" or any(file.endswith(ext) for ext in exclude_exts):
                continue
            
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, source_dir)
            zipf.write(file_path, arcname)

print(f"Successfully created clean zip at {zip_path}")
