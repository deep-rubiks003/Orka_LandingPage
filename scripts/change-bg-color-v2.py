import os

def replace_color_in_file(file_path):
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            content = f.read()
        
        # Check both lower and upper case references
        new_content = content.replace("#131f2d", "#1d2e42").replace("#131F2D", "#1D2E42").replace("131f2d", "1d2e42")
        
        if new_content != content:
            with open(file_path, "w", encoding="utf-8") as f:
                f.write(new_content)
            print(f"Updated background color in: {file_path}")
    except Exception as e:
        print(f"Error processing {file_path}: {e}")

def walk_and_replace():
    target_dirs = ["app", "components", "lib"]
    target_extensions = [".tsx", ".ts", ".css"]
    
    for d in target_dirs:
        if not os.path.exists(d):
            continue
        for root, dirs, files in os.walk(d):
            for file in files:
                if any(file.endswith(ext) for ext in target_extensions):
                    replace_color_in_file(os.path.join(root, file))

if __name__ == "__main__":
    walk_and_replace()
