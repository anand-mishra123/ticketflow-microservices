-- =============================================================
-- DATABASE INITIALIZATION
-- =============================================================

CREATE DATABASE auth_db;
CREATE DATABASE user_db;
CREATE DATABASE ticket_db;

GRANT ALL PRIVILEGES ON DATABASE auth_db TO admin;
GRANT ALL PRIVILEGES ON DATABASE user_db TO admin;
GRANT ALL PRIVILEGES ON DATABASE ticket_db TO admin;

\connect auth_db
GRANT ALL ON SCHEMA public TO admin;

\connect user_db
GRANT ALL ON SCHEMA public TO admin;

\connect ticket_db
GRANT ALL ON SCHEMA public TO admin;
