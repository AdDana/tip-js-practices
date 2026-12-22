-- tip_pr11_test создаётся entrypoint образа PostgreSQL через POSTGRES_DB.
-- Вторую базу отделяем: исходные DB-тесты ПР12 восстанавливают свои seed-данные.
CREATE DATABASE tip_pr12_test OWNER tip_app;
