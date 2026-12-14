-- ==============================================================================
-- SB Builders AI — Reference Catalog Seed (Materials Metadata Only)
-- Observed supplier prices should be entered by authorized users or imported
-- from verified supplier records rather than fabricated as current market rates.
-- ==============================================================================

USE construction_ai_db;

INSERT INTO materials (name, unit, category, description)
VALUES
  ('Cement', '50 kg Bag', 'Binders', 'Ordinary Portland Cement (OPC 43/53 Grade) for RCC and masonry'),
  ('Steel', 'Metric Ton', 'Reinforcement', 'TMT Fe-500 / Fe-550 structural reinforcement bars'),
  ('Sand', 'Cubic Meter', 'Aggregates', 'Washed river sand / M-sand for concrete and plastering'),
  ('Bricks', '1000 Units', 'Masonry', 'Standard kiln-fired clay bricks or fly-ash blocks'),
  ('Gravel', 'Cubic Meter', 'Aggregates', 'Crushed granite coarse aggregate (12mm / 20mm)'),
  ('Paint', '20 Liter Bucket', 'Finishes', 'Weather-resistant exterior/interior architectural emulsion')
ON DUPLICATE KEY UPDATE
  unit = VALUES(unit),
  category = VALUES(category),
  description = VALUES(description);
