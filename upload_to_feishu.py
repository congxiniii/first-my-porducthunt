#!/usr/bin/env python3
"""Upload the docx file to Feishu Drive and share with user."""
import json
import os
import urllib.request
import urllib.parse

TOKEN = 't-g10462cbXZJNCFMBXDGOK6QB6RTT7HSX5WVW7UU6'
DOCX_PATH = 'C:\\Users\\13058\\.openclaw\\workspace\\web-coding-essentials.docx'
USER_OPEN_ID = 'ou_89fd9397ce55fbe22cde29325c47cbcb'

def make_request(method, url, data=None, headers=None, multipart_boundary=None):
    """Make HTTP request."""
    req_headers = {'Authorization': f'Bearer {TOKEN}'}
    if headers:
        req_headers.update(headers)
    
    if data is not None and not multipart_boundary:
        req_headers['Content-Type'] = 'application/json; charset=utf-8'
        body = json.dumps(data, ensure_ascii=False).encode('utf-8')
    elif multipart_boundary:
        body = data
        req_headers['Content-Type'] = f'multipart/form-data; boundary={multipart_boundary}'
    else:
        body = None
    
    req = urllib.request.Request(url, data=body, headers=req_headers, method=method)
    
    try:
        with urllib.request.urlopen(req) as resp:
            result = json.loads(resp.read().decode('utf-8'))
            print(f"[{method}] {url.split('?')[0][:80]}: code={result.get('code')}")
            return result
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        print(f"[{method}] {url[:80]}: HTTP {e.code} - {body[:200]}")
        return None

# Method 1: Use the create_document_from_file API (media upload)
# POST https://open.feishu.cn/open-apis/drive/v1/medias/upload_all
print("=== Trying media upload ===")
file_size = os.path.getsize(DOCX_PATH)
file_name = 'Web开发必会技能指南.docx'

# Read file content
with open(DOCX_PATH, 'rb') as f:
    file_content = f.read()

# Build multipart form
import uuid
boundary = f'----Boundary{uuid.uuid4().hex}'
body_parts = []

# file_name field
body_parts.append(f'--{boundary}'.encode())
body_parts.append(b'Content-Disposition: form-data; name="file_name"')
body_parts.append(b'')
body_parts.append(file_name.encode('utf-8'))

# parent_type field
body_parts.append(f'--{boundary}'.encode())
body_parts.append(b'Content-Disposition: form-data; name="parent_type"')
body_parts.append(b'')
body_parts.append(b'space')

# parent_node field (empty for root)
body_parts.append(f'--{boundary}'.encode())
body_parts.append(b'Content-Disposition: form-data; name="parent_node"')
body_parts.append(b'')
body_parts.append(b'')

# size field
body_parts.append(f'--{boundary}'.encode())
body_parts.append(b'Content-Disposition: form-data; name="size"')
body_parts.append(b'')
body_parts.append(str(file_size).encode())

# file field
body_parts.append(f'--{boundary}'.encode())
body_parts.append(f'Content-Disposition: form-data; name="file"; filename="{file_name}"'.encode('utf-8'))
body_parts.append(b'Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document')
body_parts.append(b'')
body_parts.append(file_content)

body_parts.append(f'--{boundary}--'.encode())
body = b'\r\n'.join(body_parts)

result = make_request('POST', 'https://open.feishu.cn/open-apis/drive/v1/files/upload_all', 
                       data=body, multipart_boundary=boundary)

if result and result.get('code') == 0:
    file_token = result.get('data', {}).get('file_token')
    print(f"Uploaded! File token: {file_token}")
    
    # Grant permission to user
    print("=== Granting permission ===")
    perm_data = {
        "member_type": "openid",
        "member_id": USER_OPEN_ID,
        "perm": "full_access",
        "type": "user"
    }
    perm_result = make_request(
        'POST',
        f'https://open.feishu.cn/open-apis/drive/v1/permissions/{file_token}/members?type=file',
        data=perm_data
    )
    if perm_result and perm_result.get('code') == 0:
        file_url = f"https://yzqwdhqy.feishu.cn/file/{file_token}"
        print(f"\n=== SUCCESS ===")
        print(f"File URL: {file_url}")
    else:
        print("Failed to grant permission")
else:
    print("Upload failed")

# Method 2: Try to create a docx document with content via the doc API
# Actually, let me try the simpler import API
print("\n=== Trying to create doc via media upload ===")

# Reuse the multipart approach but with the media upload endpoint
# POST https://open.feishu.cn/open-apis/drive/v1/medias/upload_all
body_parts2 = []

# file_name field
body_parts2.append(f'--{boundary}'.encode())
body_parts2.append(b'Content-Disposition: form-data; name="file_name"')
body_parts2.append(b'')
body_parts2.append(file_name.encode('utf-8'))

# parent_type field
body_parts2.append(f'--{boundary}'.encode())
body_parts2.append(b'Content-Disposition: form-data; name="parent_type"')
body_parts2.append(b'')
body_parts2.append(b'docx_document')

# parent_node field (empty for root)
body_parts2.append(f'--{boundary}'.encode())
body_parts2.append(b'Content-Disposition: form-data; name="parent_node"')
body_parts2.append(b'')
body_parts2.append(b'')

# size field
body_parts2.append(f'--{boundary}'.encode())
body_parts2.append(b'Content-Disposition: form-data; name="size"')
body_parts2.append(b'')
body_parts2.append(str(file_size).encode())

# file field
body_parts2.append(f'--{boundary}'.encode())
body_parts2.append(f'Content-Disposition: form-data; name="file"; filename="{file_name}"')
body_parts2.append(b'Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document')
body_parts2.append(b'')
body_parts2.append(file_content)

body_parts2.append(f'--{boundary}--'.encode())
body2 = b'\r\n'.join(body_parts2)

result2 = make_request('POST', 'https://open.feishu.cn/open-apis/drive/v1/medias/upload_all',
                        data=body2, multipart_boundary=boundary)

if result2 and result2.get('code') == 0:
    file_token = result2.get('data', {}).get('file_token')
    print(f"Media uploaded! Token: {file_token}")
    # The file_token for a docx_import would be the doc token
    # Grant permission
    perm_data = {
        "member_type": "openid",
        "member_id": USER_OPEN_ID,
        "perm": "full_access",
        "type": "user"
    }
    perm_result = make_request(
        'POST',
        f'https://open.feishu.cn/open-apis/drive/v1/permissions/{file_token}/members?type=docx',
        data=perm_data
    )
    if perm_result and perm_result.get('code') == 0:
        doc_url = f"https://yzqwdhqy.feishu.cn/docx/{file_token}"
        print(f"\n=== SUCCESS ===")
        print(f"Document URL: {doc_url}")
else:
    print("Media upload failed, trying alternative...")
