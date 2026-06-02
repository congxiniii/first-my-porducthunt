-- ============================================================
-- LaunchPad MVP — Atomic Vote RPC Function
-- ============================================================
-- This function handles voting in a single atomic transaction:
--   1. Attempt INSERT into votes (ON CONFLICT DO NOTHING)
--   2. If insert succeeded, increment products.votes_count
--   3. Return { success: true/false, new_count }
--
-- Usage:
--   SELECT vote_for_product(42, 'hashed_visitor_id_here');
-- ============================================================

CREATE OR REPLACE FUNCTION vote_for_product(
  p_product_id BIGINT,
  p_visitor_id VARCHAR(64)
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  inserted_id BIGINT;
  new_count INTEGER;
BEGIN
  -- Attempt insert — ON CONFLICT DO NOTHING means duplicate vote silently returns NULL
  INSERT INTO votes (product_id, visitor_id)
  VALUES (p_product_id, p_visitor_id)
  ON CONFLICT (product_id, visitor_id) DO NOTHING
  RETURNING id INTO inserted_id;

  -- If insert succeeded, increment
  IF inserted_id IS NOT NULL THEN
    UPDATE products
    SET votes_count = votes_count + 1
    WHERE id = p_product_id
    RETURNING votes_count INTO new_count;

    RETURN jsonb_build_object(
      'success', TRUE,
      'new_count', new_count
    );
  ELSE
    -- Already voted
    SELECT votes_count INTO new_count FROM products WHERE id = p_product_id;

    RETURN jsonb_build_object(
      'success', FALSE,
      'new_count', new_count,
      'reason', 'already_voted'
    );
  END IF;
END;
$$;
