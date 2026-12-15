CREATE TABLE IF NOT EXISTS rd_teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_pin TEXT UNIQUE NOT NULL,
  mission_id TEXT NOT NULL,
  total_score INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS rd_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  team_pin TEXT REFERENCES rd_teams(team_pin) ON DELETE CASCADE,
  player_name TEXT NOT NULL,
  stage_index INT NOT NULL,
  answer_payload JSONB NOT NULL,
  submitted_at TIMESTAMPTZ DEFAULT now()
);
