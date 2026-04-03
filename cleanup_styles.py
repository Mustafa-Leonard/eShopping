import os

dir_path = r'C:\Users\leon\OneDrive\Desktop\E-Shopping\frontend\src'

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        return

    new_content = content
    
    new_content = new_content.replace('bg-glass]', 'bg-glass')
    new_content = new_content.replace('border-glass]', 'border-glass')
    new_content = new_content.replace('text-button]', 'text-button')
    new_content = new_content.replace('text-color]', 'text-color')
    new_content = new_content.replace('text-muted]', 'text-muted')
    
    # Fix empty class names
    new_content = new_content.replace('className=\" ', 'className=\"')

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)

for root, _, files in os.walk(dir_path):
    for file in files:
        if file.endswith(('.tsx', '.ts', '.jsx')):
            process_file(os.path.join(root, file))

print('Cleanup successful')
