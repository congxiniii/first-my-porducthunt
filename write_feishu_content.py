#!/usr/bin/env python3
"""Write markdown content to a Feishu docx document via the block API."""
import json
import re
import urllib.request
import sys

TOKEN = 't-g10462cbXZJNCFMBXDGOK6QB6RTT7HSX5WVW7UU6'
DOC_ID = 'QKv2dFoofoebyjxblvZcFVMOnWf'

BLOCK_TYPE = {
    'h1': 3, 'h2': 4, 'h3': 5, 'h4': 6, 'h5': 7, 'h6': 8,
    'text': 2, 'bullet': 12, 'ordered': 13, 'code': 14, 'quote': 15,
    'divider': 22
}

TYPE_NAME = {
    3: 'heading1', 4: 'heading2', 5: 'heading3',
    2: 'text', 12: 'bullet', 13: 'ordered', 14: 'code', 15: 'quote', 22: 'divider'
}

def make_text_element(content, bold=False, code=False):
    style = {}
    if bold:
        style['bold'] = True
    if code:
        style['inline_code'] = True
    return {"text_run": {"content": content, "text_element_style": style}}

def make_block(block_type, elements):
    tname = TYPE_NAME.get(block_type, 'text')
    result = {"block_type": block_type}
    if block_type == 22:  # divider - no elements
        result[tname] = {}
    else:
        result[tname] = {"elements": elements}
    return result

def parse_md_to_blocks(md_text):
    blocks = []
    lines = md_text.strip().split('\n')
    i = 0
    in_code = False
    code_buffer = []
    
    while i < len(lines):
        line = lines[i]
        
        if line.strip().startswith('```'):
            if in_code:
                code_text = '\n'.join(code_buffer)
                blocks.append(make_block(14, [make_text_element(code_text)]))
                code_buffer = []
                in_code = False
            else:
                in_code = True
            i += 1
            continue
        
        if in_code:
            code_buffer.append(line)
            i += 1
            continue
        
        # Headings
        m = re.match(r'^(#{1,6})\s+(.+)$', line)
        if m:
            level = len(m.group(1))
            text = re.sub(r'\*\*(.+?)\*\*', r'\1', m.group(2).strip())
            blocks.append(make_block(BLOCK_TYPE[f'h{level}'], [make_text_element(text)]))
            i += 1
            continue
        
        # HR
        if re.match(r'^---+$', line.strip()):
            blocks.append(make_block(22, []))
            i += 1
            continue
        
        # Bullet
        m = re.match(r'^\s*[-*+]\s+(.+)$', line)
        if m:
            text = m.group(1).strip()
            parts = re.split(r'`([^`]+)`', text)
            elems = []
            for j, p in enumerate(parts):
                if j % 2:
                    elems.append(make_text_element(p, code=True))
                elif p:
                    # Check for bold
                    bold_parts = re.split(r'\*\*(.+?)\*\*', p)
                    for k, bp in enumerate(bold_parts):
                        if k % 2:
                            elems.append(make_text_element(bp, bold=True))
                        elif bp:
                            elems.append(make_text_element(bp))
            blocks.append(make_block(12, elems if elems else [make_text_element(text)]))
            i += 1
            continue
        
        # Ordered
        m = re.match(r'^\s*\d+\.\s+(.+)$', line)
        if m:
            text = m.group(1).strip()
            blocks.append(make_block(13, [make_text_element(text)]))
            i += 1
            continue
        
        # Bold line (like **React** etc.)
        m = re.match(r'^\*\*(.+?)\*\*', line)
        
        # Skip empty
        if line.strip() == '':
            i += 1
            continue
        
        # Text paragraph
        if line.strip():
            text = line.strip()
            parts = re.split(r'\*\*(.+?)\*\*', text)
            elems = []
            for j, p in enumerate(parts):
                if j % 2:
                    elems.append(make_text_element(p, bold=True))
                elif p:
                    elems.append(make_text_element(p))
            if elems:
                blocks.append(make_block(2, elems))
        
        i += 1
    
    return blocks

def post_children(children, start_index=0):
    url = f"https://open.feishu.cn/open-apis/docx/v1/documents/{DOC_ID}/blocks/{DOC_ID}/children"
    
    chunk_size = 50
    all_ok = True
    
    for idx in range(0, len(children), chunk_size):
        chunk = children[idx:idx+chunk_size]
        body = json.dumps({"children": chunk}, ensure_ascii=False).encode('utf-8')
        
        req = urllib.request.Request(
            url, data=body,
            headers={
                'Authorization': f'Bearer {TOKEN}',
                'Content-Type': 'application/json; charset=utf-8'
            },
            method='POST'
        )
        
        try:
            with urllib.request.urlopen(req) as resp:
                result = json.loads(resp.read().decode('utf-8'))
                code = result.get('code', -1)
                print(f"  Chunk {idx//chunk_size + 1}/{(len(children)-1)//chunk_size + 1}: code={code}", flush=True)
                if code != 0:
                    all_ok = False
        except Exception as e:
            print(f"  Chunk {idx//chunk_size + 1} failed: {e}", flush=True)
            all_ok = False
    
    return all_ok

def main():
    print("Reading markdown...", flush=True)
    with open('C:\\Users\\13058\\.openclaw\\workspace\\web-coding-essentials.md', 'r', encoding='utf-8') as f:
        md = f.read()
    
    print("Parsing blocks...", flush=True)
    blocks = parse_md_to_blocks(md)
    print(f"Total blocks: {len(blocks)}", flush=True)
    
    print("Posting children blocks...", flush=True)
    ok = post_children(blocks)
    
    if ok:
        print(f"\nDone! URL: https://yzqwdhqy.feishu.cn/docx/{DOC_ID}", flush=True)
    else:
        print("\nSome blocks failed!", flush=True)

if __name__ == '__main__':
    main()
