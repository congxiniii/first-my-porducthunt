-- ============================================================
-- LaunchPad MVP — Seed Data
-- ============================================================
-- Generates 8 creative products for today's date.
-- Votes are randomized in a 10–99 range.
-- ============================================================

DO $$
DECLARE
  today DATE := CURRENT_DATE;
  product_ids BIGINT[];
  pid BIGINT;
BEGIN
  -- Insert products
  INSERT INTO products (name, tagline, description, website_url, icon_url, launch_date, votes_count) VALUES
    (
      'CodeWeaver',
      'AI-powered code review that catches what humans miss',
      'CodeWeaver integrates with your GitHub workflow to provide intelligent, context-aware code reviews. It learns your team''s coding patterns, detects security vulnerabilities, and suggests optimal refactors — all without false alarms.',
      'https://codeweaver.dev',
      'https://api.dicebear.com/9.x/icons/svg?seed=codeweaver',
      today,
      62
    ),
    (
      'TaskForge',
      'Visual project management for distributed teams',
      'TaskForge reimagines project management with a real-time collaborative canvas. Drag-and-drop sprints, auto-scheduling, and built-in async video updates keep remote teams aligned without endless meetings.',
      'https://taskforge.io',
      'https://api.dicebear.com/9.x/icons/svg?seed=taskforge',
      today,
      47
    ),
    (
      'PromptLab',
      'Test, version, and deploy LLM prompts with confidence',
      'PromptLab is the first CI/CD pipeline for prompt engineering. Track prompt versions, run A/B tests on model outputs, and ship to production with one click. Supports OpenAI, Anthropic, and open-source models.',
      'https://promptlab.dev',
      'https://api.dicebear.com/9.x/icons/svg?seed=promptlab',
      today,
      83
    ),
    (
      'DataMesh',
      'Turn messy CSVs into interactive dashboards in seconds',
      'DataMesh ingests spreadsheets, databases, and APIs to auto-generate beautiful, interactive dashboards. No code required. Share live reports with your team or embed them anywhere.',
      'https://datamesh.io',
      'https://api.dicebear.com/9.x/icons/svg?seed=datamesh',
      today,
      35
    ),
    (
      'SnippetVault',
      'Your team''s shared code snippet library, supercharged',
      'SnippetVault goes beyond gist clones — it offers syntax-highlighted snippets with runnable sandboxes, version history, and AI-powered search. Perfect for developer documentation and knowledge sharing.',
      'https://snippetvault.dev',
      'https://api.dicebear.com/9.x/icons/svg?seed=snippetvault',
      today,
      91
    ),
    (
      'FlowBoard',
      'Whiteboard meetings that actually produce outputs',
      'FlowBoard turns free-form brainstorming into structured deliverables. Sketch ideas, auto-generate mind maps, and export PRDs, user stories, and architecture diagrams directly from your board.',
      'https://flowboard.app',
      'https://api.dicebear.com/9.x/icons/svg?seed=flowboard',
      today,
      28
    ),
    (
      'CloudPilot',
      'One dashboard to manage all your cloud costs',
      'CloudPilot aggregates billing from AWS, GCP, and Azure into a single view. It automatically detects cost anomalies, recommends Reserved Instances, and provides per-team budget tracking.',
      'https://cloudpilot.io',
      'https://api.dicebear.com/9.x/icons/svg?seed=cloudpilot',
      today,
      74
    ),
    (
      'DocuForge',
      'Write once, publish everywhere — docs, wikis, and help centers',
      'DocuForge is a modern documentation platform with markdown editing, real-time collaboration, and multi-format publishing. Push changes to your website, knowledge base, and PDF docs simultaneously.',
      'https://docuforge.dev',
      'https://api.dicebear.com/9.x/icons/svg?seed=docuforge',
      today,
      56
    );

  -- Collect inserted IDs
  SELECT ARRAY_AGG(id) INTO product_ids FROM products WHERE launch_date = today;

  -- Insert cross-visitor votes to simulate activity
  -- Visitor: reader-abc
  FOREACH pid IN ARRAY product_ids[1:5] LOOP
    INSERT INTO votes (product_id, visitor_id) VALUES (pid, 'v_reader_abc') ON CONFLICT DO NOTHING;
  END LOOP;

  -- Visitor: dev-xzy
  FOREACH pid IN ARRAY product_ids[3:7] LOOP
    INSERT INTO votes (product_id, visitor_id) VALUES (pid, 'v_dev_xyz') ON CONFLICT DO NOTHING;
  END LOOP;

END $$;
