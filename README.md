# Document RAG System

A lightweight **Retrieval-Augmented Generation (RAG) web platform** that allows users to upload documents and query them through a chat interface.
The system extracts text (including scanned documents via OCR), retrieves relevant passages, and generates answers grounded in the retrieved content using a locally hosted language model. The documents uploaded to the corpus are sourced from hundreds of text-based pdf and image-based pdfs of research papers in various academic fields.



---  

# Features

### Document Question Answering

Users can ask questions about uploaded documents through a chat interface.
The system retrieves relevant document segments before generating answers.


<img width="1883" height="845" alt="image" src="https://github.com/user-attachments/assets/74f9b088-616c-4335-b518-e1ada8df8026" />

### OCR-Based Document Ingestion

Scanned or image-based documents are processed using OCR to extract text before indexing.


<img width="1384" height="809" alt="image" src="https://github.com/user-attachments/assets/f865e5a7-60fc-4b6f-8b74-47605e560da1" />


### Hallucination Guardrails

Responses are constrained to retrieved document context to reduce hallucinated answers.
<img width="1068" height="615" alt="Screenshot 2026-03-12 171611" src="https://github.com/user-attachments/assets/5d5c7906-675a-45a4-be79-0fa50b4e13f6" />

<img width="1098" height="435" alt="image" src="https://github.com/user-attachments/assets/2734d4bf-ccf1-492e-bf34-6b3d2fc1e8b5" />

### View Uploaded Documents

<img width="1811" height="838" alt="image" src="https://github.com/user-attachments/assets/7e6dc77c-84cd-41d4-8171-560c30ab95c7" />

### Local LLM Inference

Language models are executed locally using Ollama instead of external APIs to maintain infrastructure bill and prevent security risks.

# Tech Stack

## Backend

* Python
* FastAPI — API layer for document ingestion and querying
* HuggingFace Tokenizers — text preprocessing and chunking
* Ollama — local LLM inference

## Frontend

* React.js
* ShadCN UI


## Database

* MySQL 
---


This project demonstrates how retrieval-augmented generation can be used to build practical document question-answering systems using open-source tools and locally hosted language models. 
