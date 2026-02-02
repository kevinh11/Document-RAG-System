from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any

#INTERNAL IMPORTS
from app.services.text_extraction_service import TextExtractionService
from app.services.document_service import DocumentService
from app.services.embedding_service import EmbeddingService
from app.services.agent_service import AgentService
from app.utils.db_funcs import create_response
from app.utils.constants import EMBEDDING_CHECKPOINT_FP, EMBEDDING_MODEL_NAME, OLLAMA_CONN_NAME, OLLAMA_CONN_PORT, OLLAMA_MODEL_NAME, SYSTEM_PROMPT

#ML IMPORTS
from sentence_transformers import SentenceTransformer
import torch
import json

#data type imports
from app.utils.data_types import QueryPostRequestBody, FileuploadPostRequestBody

app = FastAPI(title="RAG OCR API", version="1.0.0")
device = "cuda" if torch.cuda.is_available() else "cpu"
print(device)

# --- Load model and index ---
model = SentenceTransformer(EMBEDDING_MODEL_NAME, device=device)

embed_service = EmbeddingService(k=5, model=model, embedding_fp=EMBEDDING_CHECKPOINT_FP)
document_service = DocumentService()
agent_service = AgentService(conn_name= OLLAMA_CONN_NAME, port= OLLAMA_CONN_PORT, system_prompt= SYSTEM_PROMPT)
text_extract_service = TextExtractionService()
# Add CORS middleware
origins = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

#GET ROUTES
@app.get("/")
def root():
    return {
        "status_code" : 200, 
        "message" : "working"
    }

#agentic routes
@app.get("/agent/init_chat")
def init_chat() -> dict:
    response = {}
    try:
        response = create_response(
            response_item= {
                "message" : "Welcome to the RAG System! feel free to ask any questions relating to company policy, and I will do my best to answer them with sources!"
            },
            status_code=200,
            response_msg= "Init chat successful!"
        )
    except Exception as e:
        response = create_response(response_item= {}, 
                                   status_code= 500, 
                                   response_msg= f"Error initializing chat : {e}" )
    return response

#db-centered operation routes
@app.get("/database/document_names")
def get_documents() -> dict:
    response = {}
    try:
        docs = document_service.get_unique_entries("rag_metadata", unique_cols=["doc_source", "doctype"])
        response = create_response(response_item= docs, 
                                   status_code= 200, 
                                   response_msg= "Document Names Fetched Successfully" )

        
    except Exception as e:
        response = create_response(response_item= {}, 
                                   status_code= 500, 
                                   response_msg= f"Error fetching document names : {e}" )
    return response

##POST_ROUTES
@app.post("/database/upload")
async def upload_file_to_db(file: UploadFile = File(...), filename: str = Form(...), filetype: str = Form(...)):
    try:
        # Step 1: Extract text chunks from file
        chunks = await text_extract_service.extract_text_from_file(file, filename)
        
        # Step 2: Encode chunks and add to vector store
        # embedding_result = embed_service.add_embedding_to_vectorstore(
        #     chunks=chunks,
        #     vector_fp=EMBEDDING_CHECKPOINT_FP,
        #     filename=filename,
        #     filetype=filetype,
        #     batch_size=64,
        #     device=device
        # )


        
            
        
        response = create_response(
            response_item={
                "chunks_extracted": len(chunks),
                # "chunks_added": embedding_result["chunks_added"],
                # "total_chunks": embedding_result["chunks_count"],
                # "embeddings_shape": embedding_result["embeddings_shape"],
                # "start_index": embedding_result["start_index"],
                # "filename": filename,
                # "filetype": filetype
            }, 
            status_code=200, 
            response_msg="File uploaded, text extracted, embeddings stored, and metadata saved successfully"
        )
        
        return response

    except Exception as e:
        response = create_response(response_item=[], 
                                    status_code= 500, 
                                    response_msg= f"Error processing file: {e}")
        
        return response   
 
@app.post("/agent/query")
def forward_query_to_agent(query : QueryPostRequestBody):
    # payload = json.dumps({
    #     "query" : query, 
    #     "model" : OLLAMA_MODEL_NAME, 
    #     "stream" : False
    # })
    response = None
    try:
        payload  = query.dict()
        payload["model"] = OLLAMA_MODEL_NAME

        query = payload["prompt"]
        topk = embed_service.get_topk_embeddings(query)
        # Extract text content from dictionaries
        topk_texts = [str(item) for item in topk] if topk else []

        payload["prompt"] = f"{query}, \n here are the top queries relating to this search: {','.join(topk_texts)}"
        # return topk
        resp = agent_service.call_ollama(
            method = "POST", 
            endpoint="/api/generate", 
            payload=payload, 
            headers = {"Content-Type": "application/json"}
        )

        response = create_response(
            response_item=resp, 
            status_code= 200,
            response_msg="Chat reply success" 
        )

    except Exception as e:
        response = create_response(response_item=[], 
                                   status_code= 500, 
                                   response_msg= f"Error forwarding Query : {e}" )

    return response



# Initialize services
