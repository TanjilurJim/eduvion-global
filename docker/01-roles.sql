-- Executed by the PostgreSQL image on first initialization of an empty volume.
\set ON_ERROR_STOP on
\getenv app_password APP_DB_PASSWORD
\getenv migration_password MIGRATION_DB_PASSWORD
BEGIN;
CREATE ROLE eduvion_app LOGIN PASSWORD :'app_password';
CREATE ROLE eduvion_migrator LOGIN PASSWORD :'migration_password';
REVOKE ALL ON DATABASE :"DBNAME" FROM PUBLIC;
GRANT CONNECT ON DATABASE :"DBNAME" TO eduvion_app, eduvion_migrator;
GRANT CREATE ON DATABASE :"DBNAME" TO eduvion_migrator;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO eduvion_migrator;
GRANT USAGE ON SCHEMA public TO eduvion_app;
ALTER DEFAULT PRIVILEGES FOR ROLE eduvion_migrator IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO eduvion_app;
ALTER DEFAULT PRIVILEGES FOR ROLE eduvion_migrator IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO eduvion_app;
COMMIT;
