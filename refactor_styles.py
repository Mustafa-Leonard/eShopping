import os
import re

dir_path = r'C:\Users\leon\OneDrive\Desktop\E-Shopping\frontend\src'

def process_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        return

    new_content = content
    
    # Text transforms and weights
    new_content = re.sub(r'\buppercase\b', '', new_content)
    new_content = re.sub(r'\bfont-black\b', 'font-semibold', new_content)
    new_content = re.sub(r'\bfont-extrabold\b', 'font-medium', new_content)
    new_content = re.sub(r'\btracking-[\w\[\]\.]+\b', '', new_content) 
    
    # Resize texts
    new_content = re.sub(r'\btext-7xl\b', 'text-5xl', new_content)
    new_content = re.sub(r'\btext-8xl\b', 'text-6xl', new_content)
    new_content = re.sub(r'\btext-\[10vw\]\b', 'text-6xl', new_content)
    
    # Backgrounds
    new_content = re.sub(r'\bbg-\[#(?:0b0e14|151921|0b0c10|121826)\]\b', 'bg-background', new_content)
    new_content = re.sub(r'\bbg-black\b', 'bg-surface', new_content)
    
    # Borders
    new_content = re.sub(r'\bborder-white(?:/\[?[0-9.]+\]?)?\b', 'border-glass', new_content)
    
    # Transparent BGs & Glasses
    new_content = re.sub(r'\bbg-white(?:/\[?[0-9.]+\]?)?\b', 'bg-glass', new_content)
    
    # Text colors
    new_content = re.sub(r'\btext-white\b', 'text-color', new_content)
    new_content = re.sub(r'\btext-slate-[123]00\b', 'text-color', new_content)
    new_content = re.sub(r'\btext-slate-[456]00\b', 'text-muted', new_content)
    new_content = re.sub(r'\btext-gray-[456]00\b', 'text-muted', new_content)
    
    # Fix the text-black problem
    new_content = re.sub(r'\btext-black\b', 'text-button', new_content)
    
    # Change specific color components to use primary/accent
    new_content = re.sub(r'\btext-indigo-400\b', 'text-primary', new_content)
    new_content = re.sub(r'\btext-indigo-500\b', 'text-primary', new_content)

    # Clean double spaces in strings
    new_content = re.sub(r' +', ' ', new_content)
    new_content = new_content.replace('className=" ', 'className="')

    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)

for root, _, files in os.walk(dir_path):
    for file in files:
        if file.endswith(('.tsx', '.ts', '.jsx')):
            process_file(os.path.join(root, file))

print('Refactor successful')
