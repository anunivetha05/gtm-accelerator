import sqlite3
from pathlib import Path

# Database file location
DB_PATH = Path(__file__).resolve().parent.parent / "agents.db"

def get_connection():
    """
    Returns a SQLite DB connection.
    """
    return sqlite3.connect(DB_PATH)

def init_db():
    """
    Creates the agents table if it doesn't exist.
    """
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS agents (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            overview TEXT NOT NULL,
            readme TEXT NOT NULL,
            product_spec TEXT,
            research TEXT
        )
    """)

    conn.commit()
    conn.close()