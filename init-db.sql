-- Database initialization script for URL Shortener
-- This script will be automatically executed when the PostgreSQL container starts

-- Create the shortened_urls table (if not already created by SQLAlchemy)
CREATE TABLE IF NOT EXISTS shortened_urls (
    id SERIAL PRIMARY KEY,
    original_url VARCHAR NOT NULL,
    short_code VARCHAR(8) UNIQUE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    access_count INTEGER DEFAULT 0
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_short_code ON shortened_urls(short_code);
CREATE INDEX IF NOT EXISTS idx_created_at ON shortened_urls(created_at DESC);

-- Optional: Insert some sample data for testing
INSERT INTO shortened_urls (original_url, short_code, access_count)
VALUES
    ('https://github.com/anthropics/claude-code', 'github01', 0),
    ('https://prometheus.io', 'prom001', 0),
    ('https://grafana.com', 'graf001', 0)
ON CONFLICT (short_code) DO NOTHING;

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO urlshortener;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO urlshortener;
