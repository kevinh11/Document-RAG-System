import pymysql

from app.utils.db_funcs import extract_from_query_tuple
from app.services.database_capable_service import DatabaseCapableService

class DocumentService(DatabaseCapableService):
    def __init__(self):
        super().__init__()

    def detect_document_type(doc : any) -> str:
        pass

    def get_all_document_names(self) -> list[str]:
        names = []
        query = "SELECT DISTINCT doc_source FROM rag_metadata;"
        self.db_cursor.execute(query)
        rows = self.db_cursor.fetchall()
        names = extract_from_query_tuple(extracted_type=list, rows = rows)
        return names
    
    
    






