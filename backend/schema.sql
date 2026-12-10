CREATE DATABASE IF NOT EXISTS sqs_game_intelligence CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE sqs_game_intelligence;

CREATE TABLE IF NOT EXISTS game_sources (
  id VARCHAR(120) PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  url TEXT NOT NULL,
  source_type VARCHAR(80) NOT NULL,
  publication_date DATE NULL,
  accessed_at DATE NULL,
  game_version VARCHAR(80) NULL,
  status VARCHAR(40) NOT NULL,
  verified_fields JSON NOT NULL,
  notes TEXT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS game_entities (
  id VARCHAR(160) PRIMARY KEY,
  entity_type VARCHAR(60) NOT NULL,
  name VARCHAR(255) NOT NULL,
  status VARCHAR(40) NOT NULL,
  game_version VARCHAR(80) NULL,
  checked_at DATE NULL,
  payload JSON NOT NULL,
  revision INT NOT NULL DEFAULT 1,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX entity_type_name (entity_type, name)
);
CREATE TABLE IF NOT EXISTS game_entity_sources (
  entity_id VARCHAR(160) NOT NULL,
  source_id VARCHAR(120) NOT NULL,
  PRIMARY KEY (entity_id, source_id),
  FOREIGN KEY (entity_id) REFERENCES game_entities(id) ON DELETE CASCADE,
  FOREIGN KEY (source_id) REFERENCES game_sources(id) ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS game_upgrade_transitions (
  id VARCHAR(180) PRIMARY KEY,
  entity_type VARCHAR(40) NOT NULL,
  item_id VARCHAR(160) NOT NULL,
  energy_capacity DECIMAL(8,2) NULL,
  from_rank INT NULL,
  from_level INT NULL,
  to_rank INT NULL,
  to_level INT NULL,
  costs JSON NOT NULL,
  other_resources JSON NULL,
  status VARCHAR(40) NOT NULL,
  source_ids JSON NOT NULL,
  checked_at DATE NULL,
  INDEX upgrade_item_path (entity_type, item_id, energy_capacity, from_rank, from_level)
);
CREATE TABLE IF NOT EXISTS game_admins (
  firebase_uid VARCHAR(128) PRIMARY KEY,
  email VARCHAR(320) NOT NULL UNIQUE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS game_audit_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  firebase_uid VARCHAR(128) NOT NULL,
  email VARCHAR(320) NOT NULL,
  action VARCHAR(60) NOT NULL,
  entity_id VARCHAR(160) NULL,
  before_payload JSON NULL,
  after_payload JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX audit_entity_time (entity_id, created_at)
);
