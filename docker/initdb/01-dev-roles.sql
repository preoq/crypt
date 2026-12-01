-- LOCAL DEVELOPMENT AND CI ONLY. Creates the three login roles with throwaway passwords.
-- Production roles are provisioned out of band with real secrets; the migration only
-- creates a role if it is missing and never sets a password.
CREATE ROLE crypt_migrator LOGIN PASSWORD 'crypt_migrator';
CREATE ROLE crypt_app LOGIN PASSWORD 'crypt_app';
CREATE ROLE crypt_ai LOGIN PASSWORD 'crypt_ai';
