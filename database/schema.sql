-- ==========================================
-- PROJET : MINI CHAT DAYAL ENTERPRISES
-- BASE DE DONNEES : mini_chat_db
-- ==========================================

CREATE DATABASE IF NOT EXISTS mini_chat_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE mini_chat_db;


-- ==========================================
-- TABLE 1 : USERS
-- ==========================================

CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,

    name VARCHAR(100) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY unique_user_name (name)
);


-- ==========================================
-- TABLE 2 : CONVERSATIONS
-- ==========================================

CREATE TABLE IF NOT EXISTS conversations (
    id INT AUTO_INCREMENT PRIMARY KEY,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- ==========================================
-- TABLE 3 : CONVERSATION PARTICIPANTS
-- ==========================================

CREATE TABLE IF NOT EXISTS conversation_participants (
    id INT AUTO_INCREMENT PRIMARY KEY,

    conversation_id INT NOT NULL,

    user_id INT NOT NULL,

    UNIQUE KEY unique_participant (
        conversation_id,
        user_id
    ),

    FOREIGN KEY (conversation_id)
        REFERENCES conversations(id)
        ON DELETE CASCADE,

    FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE
);


-- ==========================================
-- TABLE 4 : MESSAGES
-- ==========================================

CREATE TABLE IF NOT EXISTS messages (
    id INT AUTO_INCREMENT PRIMARY KEY,

    conversation_id INT NOT NULL,

    sender_id INT NOT NULL,

    content TEXT NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (conversation_id)
        REFERENCES conversations(id)
        ON DELETE CASCADE,

    FOREIGN KEY (sender_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    INDEX idx_conversation_created (
        conversation_id,
        created_at,
        id
    )
);
