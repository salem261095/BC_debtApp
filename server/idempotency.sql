-- Provisioning api_ledger_requests table (operational, legacy tables unchanged)
CREATE TABLE IF NOT EXISTS api_ledger_requests (
    actor_id      INT UNSIGNED NOT NULL,
    request_key   VARBINARY(128) NOT NULL,
    payload_hash  BINARY(32) NOT NULL,
    transaction_id INT UNSIGNED NULL,
    PRIMARY KEY (actor_id, request_key)
) ENGINE=InnoDB;
