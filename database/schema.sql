-- ==============================================================================
-- SB Builders AI — MySQL Database Schema
-- AI-Based Construction Cost Estimation & Project Management System
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS construction_ai_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE construction_ai_db;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(30) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('user', 'manager', 'admin') NOT NULL DEFAULT 'user',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Token Revocation Blocklist for JWT Logout
CREATE TABLE IF NOT EXISTS token_blocklist (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  jti VARCHAR(64) NOT NULL UNIQUE,
  user_id BIGINT UNSIGNED NULL,
  revoked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_blocklist_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Password Reset Tokens for Forgot Password Flow
CREATE TABLE IF NOT EXISTS password_reset_tokens (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reset_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 2. Projects
CREATE TABLE IF NOT EXISTS projects (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  project_name VARCHAR(160) NOT NULL,
  project_type VARCHAR(80) NOT NULL,
  construction_location VARCHAR(160) NOT NULL,
  land_area DECIMAL(12, 2) NOT NULL,
  built_up_area DECIMAL(12, 2) NOT NULL,
  num_floors INT UNSIGNED NOT NULL,
  start_date DATE NOT NULL,
  expected_completion_date DATE NOT NULL,
  construction_quality ENUM('Economy', 'Standard', 'Premium', 'Grade-A Industrial') NOT NULL DEFAULT 'Standard',
  material_requirements TEXT NULL,
  estimated_labour_count INT UNSIGNED NOT NULL,
  planned_budget DECIMAL(14, 2) NOT NULL,
  status ENUM('Planned', 'In Progress', 'Delayed', 'Completed', 'On Hold') NOT NULL DEFAULT 'Planned',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_projects_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT chk_projects_areas CHECK (land_area > 0 AND built_up_area > 0),
  CONSTRAINT chk_projects_budget CHECK (planned_budget > 0)
) ENGINE=InnoDB;

-- 3. Project Tasks
CREATE TABLE IF NOT EXISTS project_tasks (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(180) NOT NULL,
  assigned_to VARCHAR(120) NULL,
  start_date DATE NULL,
  due_date DATE NULL,
  status ENUM('Pending', 'In Progress', 'Completed', 'Delayed') NOT NULL DEFAULT 'Pending',
  planned_progress DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  actual_progress DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
  is_critical TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_tasks_project
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Materials Catalog
CREATE TABLE IF NOT EXISTS materials (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  unit VARCHAR(40) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- 5. Material Prices (Actual Observed vs. Modeled Forecast)
CREATE TABLE IF NOT EXISTS material_prices (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  material_id BIGINT UNSIGNED NOT NULL,
  unit_price DECIMAL(12, 2) NOT NULL,
  supplier VARCHAR(150) NOT NULL,
  recorded_date DATE NOT NULL,
  is_forecast TINYINT(1) NOT NULL DEFAULT 0,
  updated_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_prices_material
    FOREIGN KEY (material_id) REFERENCES materials(id) ON DELETE CASCADE,
  CONSTRAINT fk_prices_user
    FOREIGN KEY (updated_by) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT chk_unit_price CHECK (unit_price >= 0)
) ENGINE=InnoDB;

-- 6. Project Expenses
CREATE TABLE IF NOT EXISTS project_expenses (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  category ENUM('Materials', 'Labour', 'Equipment', 'Permits', 'Other') NOT NULL,
  description VARCHAR(255) NULL,
  amount DECIMAL(14, 2) NOT NULL,
  expense_date DATE NOT NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_expenses_project
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_expenses_user
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT chk_expense_amount CHECK (amount >= 0)
) ENGINE=InnoDB;

-- 7. Progress Updates
CREATE TABLE IF NOT EXISTS progress_updates (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  update_date DATE NOT NULL,
  planned_progress DECIMAL(5, 2) NOT NULL,
  actual_progress DECIMAL(5, 2) NOT NULL,
  notes TEXT NULL,
  logged_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_progress_project
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_progress_user
    FOREIGN KEY (logged_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 8. Cost Predictions
CREATE TABLE IF NOT EXISTS cost_predictions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  model_name VARCHAR(80) NOT NULL,
  planned_budget DECIMAL(14, 2) NOT NULL,
  predicted_cost DECIMAL(14, 2) NOT NULL,
  budget_difference DECIMAL(14, 2) NOT NULL,
  overrun_risk ENUM('Low', 'Medium', 'High') NOT NULL,
  input_snapshot_json JSON NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cost_pred_project
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_cost_pred_user
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 9. Delay Predictions
CREATE TABLE IF NOT EXISTS delay_predictions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  model_name VARCHAR(80) NOT NULL,
  delay_risk_level ENUM('Low', 'Medium', 'High') NOT NULL,
  delay_probability DECIMAL(5, 4) NOT NULL,
  estimated_delay_days DECIMAL(6, 1) NULL,
  input_snapshot_json JSON NULL,
  created_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_delay_pred_project
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
  CONSTRAINT fk_delay_pred_user
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 10. SHAP Risk Factors
CREATE TABLE IF NOT EXISTS risk_factors (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  prediction_type ENUM('cost', 'delay') NOT NULL,
  prediction_id BIGINT UNSIGNED NOT NULL,
  feature_name VARCHAR(120) NOT NULL,
  feature_value VARCHAR(120) NULL,
  shap_value DECIMAL(18, 4) NOT NULL,
  impact_direction ENUM('positive', 'negative') NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_risk_factors_project
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 11. Recommendations (Distinguishing Rule-Based vs. Model Insights)
CREATE TABLE IF NOT EXISTS recommendations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  project_id BIGINT UNSIGNED NOT NULL,
  source_type ENUM('rule_based', 'model_insight') NOT NULL DEFAULT 'rule_based',
  category VARCHAR(80) NOT NULL,
  severity ENUM('Info', 'Warning', 'Critical') NOT NULL DEFAULT 'Info',
  recommendation_text TEXT NOT NULL,
  is_resolved TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_rec_project
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 12. Notifications
CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  project_id BIGINT UNSIGNED NULL,
  title VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  severity ENUM('info', 'warning', 'danger') NOT NULL DEFAULT 'info',
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_notif_project
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_projects_user ON projects(user_id);
CREATE INDEX idx_tasks_project ON project_tasks(project_id);
CREATE INDEX idx_prices_material_date ON material_prices(material_id, recorded_date);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
