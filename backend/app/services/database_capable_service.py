import pymysql
from app.utils.db_index import conn, cursor

class DatabaseCapableService:
    def __init__(self):
        self.db_conn = conn
        self.db_cursor = cursor

    def get_entry_at_idx(self, table : str, idx : int)->dict  :
        query = f"SELECT * FROM {table} WHERE id = {idx}"
        self.db_cursor.execute(query)
        row = self.db_cursor.fetchone()
        return row

    def get_all_entries(self, table : str) -> list[dict] : 
        query = f"SELECT * FROM {table}"
        self.db_cursor.execute(query)
        rows = self.db_cursor.fetchall()
        return rows

    def get_unique_entries(self, table : str, unique_cols : list[str]) -> list[dict]:
        query = f"SELECT DISTINCT {', '.join(unique_cols)} FROM {table}"
        self.db_cursor.execute(query)
        rows = self.db_cursor.fetchall()
        return rows



