import json
import re
import urllib.request
import sys

# Block type mappings
BLOCK_TYPES = {
    'h1': 3, 'h2': 4, 'h3': 5, 'h4': 6, 'h5': 7, 'h6': 8,
    'text': 2, 'bullet': 12, 'ordered': 13, 'code': 14, 'quote': 15,
    'divider': 22
}

TOKEN = 't-g10462cbXZJNCFMBXDGOK6QB6RTT7HSX5WVW7UU6'
DOC_ID = 'QKv2dFoofoebyjxblvZcFVMOnWf'

def make_text_element(content, bold=False, code=False):
    style = {}
    if bold:
        style['bold'] = True
    if code:
        style['inline_code'] = True
    return {
        "text_run": {
            "content": content,
            "text_element_style": style
        }
    }

def make_block(block_type, elements):
    type_names = {
        3: 'heading1', 4: 'heading2', 5: 'heading3', 6: 'heading4',
        7: 'heading5', 8: 'heading6', 2: 'text', 12: 'bullet',
        13: 'ordered', 14: 'code', 15: 'quote', 22: 'divider'
    }
    tname = type_names.get(block_type, 'text')
    
    result = {"block_type": block_type}
    
    if block_type == 18:  # divider
        result[tname] = {}
    elif block_type == 14:  # code
        result[tname] = {
            "elements": elements,
            "style": {
                "language": 12  # 0=PlainText, 12=Auto
            }
        }
    else:
        result[tname] = {"elements": elements}
    
    return result

def parse_markdown_to_blocks(md_text):
    blocks = []
    lines = md_text.strip().split('\n')
    i = 0
    in_code_block = False
    code_buffer = []
    
    while i < len(lines):
        line = lines[i]
        
        # Handle code blocks
        if line.strip().startswith('```'):
            if in_code_block:
                # End code block
                code_text = '\n'.join(code_buffer)
                blocks.append(make_block(14, [make_text_element(code_text)]))
                code_buffer = []
                in_code_block = False
            else:
                in_code_block = True
            i += 1
            continue
        
        if in_code_block:
            code_buffer.append(line)
            i += 1
            continue
        
        # Headings
        h_match = re.match(r'^(#{1,6})\s+(.+)$', line)
        if h_match:
            level = len(h_match.group(1))
            text = h_match.group(2).strip()
            # Remove bold markers
            text = re.sub(r'\*\*(.+?)\*\*', r'\1', text)
            blocks.append(make_block(BLOCK_TYPES[f'h{level}'], [make_text_element(text)]))
            i += 1
            continue
        
        # Horizontal rule
        if re.match(r'^---+$', line.strip()):
            blocks.append(make_block(18, []))
            i += 1
            continue
        
        # Bullet list
        b_match = re.match(r'^(\s*)[-*+]\s+(.+)$', line)
        if b_match:
            text = b_match.group(2).strip()
            # Handle inline code
            text_parts = re.split(r'`([^`]+)`', text)
            elements = []
            for j, part in enumerate(text_parts):
                if j % 2 == 1:
                    elements.append(make_text_element(part, code=True))
                else:
                    if part:
                        elements.append(make_text_element(part))
            blocks.append(make_block(12, elements if elements else [make_text_element(text)]))
            i += 1
            continue
        
        # Ordered list
        o_match = re.match(r'^\s*\d+\.\s+(.+)$', line)
        if o_match:
            text = o_match.group(1).strip()
            blocks.append(make_block(13, [make_text_element(text)]))
            i += 1
            continue
        
        # Bold heading-like lines (treated as text)
        bold_match = re.match(r'^\*\*(.+?)\*\*', line)
        
        # Empty lines
        if line.strip() == '':
            i += 1
            continue
        
        # Regular paragraph
        if line.strip():
            text = line.strip()
            # Handle bold markers
            text_parts = re.split(r'\*\*(.+?)\*\*', text)
            elements = []
            for j, part in enumerate(text_parts):
                if j % 2 == 1:
                    elements.append(make_text_element(part, bold=True))
                else:
                    if part:
                        elements.append(make_text_element(part))
            if elements:
                blocks.append(make_block(11, elements))
        
        i += 1
    
    return blocks

def batch_create_children(children, index=0):
    url = f"https://open.feishu.cn/open-apis/docx/v1/documents/{DOC_ID}/blocks/{DOC_ID}/children"
    
    # Split children into chunks of 50 (API limit)
    chunk_size = 50
    all_results = []
    
    for start in range(0, len(children), chunk_size):
        chunk = children[start:start+chunk_size]
        body = json.dumps({"children": chunk, "index": index + start}, ensure_ascii=False)
        
        data = body.encode('utf-8')
        req = urllib.request.Request(
            url,
            data=data,
            headers={
                'Authorization': f'Bearer {TOKEN}',
                'Content-Type': 'application/json; charset=utf-8'
            },
            method='PATCH'
        )
        
        try:
            with urllib.request.urlopen(req) as response:
                result = json.loads(response.read().decode('utf-8'))
                all_results.append(result)
                print(f"Chunk {start//chunk_size + 1}: code={result.get('code')}, msg={result.get('msg')}")
        except Exception as e:
            print(f"Error on chunk {start//chunk_size + 1}: {e}", file=sys.stderr)
    
    return all_results

def main():
    # Read the markdown file
    with open('C:\\Users\\13058\\.openclaw\\workspace\\web-coding-essentials.md', 'r', encoding='utf-8') as f:
        md_content = f.read()
    
    blocks = parse_markdown_to_blocks(md_content)
    print(f"Total blocks: {len(blocks)}")
    
    results = batch_create_children(blocks)
    
    success = all(r.get('code') == 0 for r in results)
    if success:
        print("Document content added successfully!")
    else:
        print(f"Some chunks failed: {results}")

if __name__ == '__main__':
    main()
