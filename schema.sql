CREATE TABLE IF NOT EXISTS leads_directory (
    id INT AUTO_INCREMENT PRIMARY KEY,
    instagram_account_id VARCHAR(255) NOT NULL,
    instagram_user_id VARCHAR(255) NOT NULL,
    email VARCHAR(255) DEFAULT NULL,
    phone VARCHAR(50) DEFAULT NULL,
    collected_data JSON DEFAULT NULL, -- Holds all extra variables captured dynamically
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (instagram_account_id) REFERENCES instagram_channels(instagram_account_id),
    UNIQUE KEY ux_lead_channel (instagram_user_id, instagram_account_id)
);

INSERT INTO automation_flows (flow_id, instagram_account_id, flow_name, flow_data)
VALUES (
    'onboarding_flow_2026',
    'your_stored_instagram_account_id', -- Replace with your test Instagram Account ID
    'Onboarding Flow',
    '{
      "flowId": "onboarding_flow_2026",
      "startNodeId": "welcome_node",
      "nodes": {
        "welcome_node": {
          "id": "welcome_node",
          "type": "question",
          "text": "Hey! Thanks for reaching out to DMwise. Are you a 1) Developer or 2) Creator? Reply with 1 or 2.",
          "storeVariable": "user_type",
          "transitions": [
            { "pattern": "1", "nextNodeId": "dev_node" },
            { "pattern": "2", "nextNodeId": "creator_node" }
          ],
          "fallbackNodeId": "welcome_node"
        },
        "dev_node": {
          "id": "dev_node",
          "type": "question",
          "text": "Awesome, a fellow dev! What is your business email so we can send over the API docs?",
          "storeVariable": "email",
          "transitions": [],
          "defaultNextNodeId": "final_thanks_node"
        },
        "creator_node": {
          "id": "creator_node",
          "type": "question",
          "text": "Love that! What is your email so we can send over our monetization guide?",
          "storeVariable": "email",
          "transitions": [],
          "defaultNextNodeId": "final_thanks_node"
        },
        "final_thanks_node": {
          "id": "final_thanks_node",
          "type": "statement",
          "text": "Got it! Check your inbox shortly. Let us know if you need anything else! 🚀",
          "storeVariable": null,
          "transitions": [],
          "defaultNextNodeId": null
        }
      }
    }'
);

CREATE TABLE event_logs (
    id UUID,
    instagram_account_id String,
    event_type Enum8('webhook_received' = 1, 'message_sent' = 2, 'flow_completed' = 3, 'error' = 4),
    metadata String, -- ClickHouse handles JSON strings efficiently
    created_at DateTime DEFAULT now()
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(created_at)
ORDER BY (instagram_account_id, created_at, event_type);

SELECT email, billing_tier, stripe_customer_id 
FROM users 
WHERE stripe_customer_id IS NOT NULL;