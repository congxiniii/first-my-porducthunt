const https = require('https');
const fs = require('fs');

const TOKEN = 't-g10462fqL5IXT3XSIEZPVKUAPK2HAFPPT3WWGLMM';
const DOC_ID = 'GSqZd1wSco5zl4xIEYtcNkhVn4I';

function feishuRequest(method, path, body) {
  return new Promise((resolve, reject) => {
    const url = new URL(`https://open.feishu.cn${path}`);
    const options = {
      hostname: url.hostname,
      path: url.pathname + url.search,
      method,
      headers: {
        'Authorization': `Bearer ${TOKEN}`,
        'Content-Type': 'application/json',
      },
    };
    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          if (parsed.code !== 0) {
            reject(new Error(`API error ${parsed.code}: ${parsed.msg}\n${JSON.stringify(parsed, null, 2)}`));
          } else {
            resolve(parsed.data);
          }
        } catch (e) {
          reject(new Error(`Parse error: ${e.message}, data: ${data.substring(0, 200)}`));
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function parseMdToBlocks(md) {
  const lines = md.split('\n');
  const blocks = [];
  let inCodeBlock = false;
  let codeContent = '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith('```')) {
      if (inCodeBlock) {
        blocks.push({ type: 'code', content: codeContent });
        codeContent = '';
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent += line + '\n';
      continue;
    }

    if (!trimmed) continue;

    // Skip table lines and separator lines that are just styling
    if (trimmed.match(/^\|[^|]+\|$/) || trimmed.match(/^\|[-:| ]+\|$/)) continue;
    if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      blocks.push({ type: 'hr' });
      continue;
    }

    // Headings
    const hMatch = trimmed.match(/^(#{1,4})\s+(.+)/);
    if (hMatch) {
      blocks.push({ type: `h${hMatch[1].length}`, content: hMatch[2] });
      continue;
    }

    // Blockquote
    const qMatch = trimmed.match(/^>\s*(.*)/);
    if (qMatch) {
      blocks.push({ type: 'quote', content: qMatch[1] });
      continue;
    }

    // Bullet list
    if (trimmed.match(/^[-*]\s+(.+)/)) {
      blocks.push({ type: 'bullet', content: trimmed.replace(/^[-*]\s+/, '') });
      continue;
    }

    // Numbered list
    if (trimmed.match(/^\d+\.\s+(.+)/)) {
      blocks.push({ type: 'ordered', content: trimmed.replace(/^\d+\.\s+/, '') });
      continue;
    }

    // Regular text
    blocks.push({ type: 'text', content: trimmed });
  }

  // Merge consecutive text blocks into paragraphs
  const merged = [];
  for (const b of blocks) {
    if (b.type === 'text' && merged.length > 0 && merged[merged.length - 1].type === 'text') {
      merged[merged.length - 1].content += ' ' + b.content;
    } else {
      merged.push({ ...b });
    }
  }

  return merged;
}

function parseBold(text) {
  const parts = [];
  const regex = /\*\*(.+?)\*\*/g;
  let last = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      parts.push({ content: text.substring(last, match.index), bold: false });
    }
    parts.push({ content: match[1], bold: true });
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    parts.push({ content: text.substring(last), bold: false });
  }
  if (parts.length === 0) {
    parts.push({ content: text, bold: false });
  }
  return parts;
}

function makeElements(text) {
  const boldParts = parseBold(text);
  return boldParts.map(p => {
    const el = { text_run: { content: p.content } };
    if (p.bold) {
      el.text_run.text_element_style = { bold: true };
    }
    return el;
  });
}

function toFeishuBlock(block) {
  const blockTypes = { h1: 3, h2: 4, h3: 5, h4: 6, text: 2, bullet: 12, ordered: 13, quote: 15, hr: 22, code: 16 };
  const typeNames = { h1: 'heading1', h2: 'heading2', h3: 'heading3', h4: 'heading4', text: 'text', bullet: 'bullet', ordered: 'ordered', quote: 'quote', hr: 'hr', code: 'code' };

  const bt = blockTypes[block.type];
  const tn = typeNames[block.type];

  if (block.type === 'hr') {
    return { block_type: 22, hr: {} };
  }

  if (block.type === 'code') {
    return {
      block_type: 16,
      code: {
        style: {
          language: 44, // plaintext
          wrap: true,
        },
        elements: [{
          text_run: {
            content: block.content.replace(/\n+$/, ''),
          }
        }],
      }
    };
  }

  return {
    block_type: bt,
    [tn]: {
      elements: makeElements(block.content),
      style: {},
    },
  };
}

async function main() {
  const md = fs.readFileSync('C:\\Users\\13058\\.openclaw\\workspace\\product-manager\\outputs\\producthunt-mvp-prd.md', 'utf-8');
  
  const blocks = parseMdToBlocks(md);
  console.log(`Parsed ${blocks.length} blocks`);

  // Create in batches of 30
  const BATCH = 30;
  let success = 0;

  for (let i = 0; i < blocks.length; i += BATCH) {
    const batch = blocks.slice(i, i + BATCH);
    const children = batch.map(b => toFeishuBlock(b));
    
    const body = {
      children,
      index: -1,
    };

    console.log(`Batch ${Math.floor(i / BATCH) + 1}/${Math.ceil(blocks.length / BATCH)} (${children.length} blocks)...`);
    
    try {
      const result = await feishuRequest('POST', `/open-apis/docx/v1/documents/${DOC_ID}/blocks/${DOC_ID}/children`, body);
      console.log(`  ✓ Success, revision: ${result.document_revision_id}`);
      success += children.length;
    } catch (err) {
      // Try one by one
      console.log(`  ✗ Batch failed, retrying individually...`);
      for (const child of children) {
        try {
          const r = await feishuRequest('POST', `/open-apis/docx/v1/documents/${DOC_ID}/blocks/${DOC_ID}/children`, { children: [child], index: -1 });
          success++;
        } catch (e2) {
          console.log(`  ✗ Error with block: ${e2.message.substring(0, 100)}`);
        }
      }
    }
  }

  console.log(`\nDone! Created ${success} / ${blocks.length} blocks`);
  console.log(`Document URL: https://bytedance.feishu.cn/docx/${DOC_ID}`);
}

main().catch(console.error);
