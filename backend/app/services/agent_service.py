from sentence_transformers import SentenceTransformer
import http
import json
from app.services.database_capable_service import DatabaseCapableService

class AgentService(DatabaseCapableService):
    def __init__(self, conn_name, port, system_prompt):
        super().__init__()
        self.conn_name = conn_name
        self.port = port
        self.system_prompt = system_prompt

    def inject_system_prompt(self, payload : dict) -> dict : 
        prompt_temp =  payload["prompt"] 
        payload["prompt"] = f"{self.system_prompt}, \n {prompt_temp}"
        return payload
       
    def call_ollama(self, method : str, endpoint : str, payload : dict, headers : dict) -> any:
        conn = http.client.HTTPConnection(self.conn_name, self.port)
        payload = self.inject_system_prompt(payload)
        payload = json.dumps(payload)
        try:
            conn.request(method.upper(), endpoint, body=payload, headers=headers)
            resp = conn.getresponse()
            raw = resp.read()                 # bytes
            text = raw.decode("utf-8")        # str
            data = json.loads(text)           # dict
            return data

        finally:
            conn.close()


    
 


        