from sentence_transformers import SentenceTransformer
import json
import os
import faiss
import constants

def update_metadata_file(meta_fp: str, entry: dict) -> None:
    # Make sure the file exists; if not, start with empty list
    if os.path.exists(meta_fp):
        with open(meta_fp, "r", encoding="utf-8") as f:
            try:
                file_data = json.load(f)
                if not isinstance(file_data, list):
                    file_data = []
            except Exception:
                file_data = []
    else:
        file_data = []
    # Append the new entry
    file_data.append(entry)

    # Write back to file
    with open(meta_fp, "w", encoding="utf-8") as f:
        json.dump(file_data, f, ensure_ascii=False, indent=2)


def chunk_text(text_fp : str, meta_fp : str,  sentence_limit : int = 3) -> list[str]:
    chunks = []
    sentences = []
    curr_page = 0
    with open(text_fp, "r") as f:
        while line := f.readline():
            if line.strip() == constants.PAGE_SEP:
                curr_page += 1
                continue

            sentences.append(line)
            if len(sentences) > sentence_limit:
                chunks.append("".join(sentences))
                entry = {
                    "text" : "".join(sentences), 
                    "doc_source" : text_fp.split("\\")[-1], 
                    "page" : curr_page
                }

                update_metadata_file(meta_fp , entry)
                sentences = []


    return chunks

def add_and_normalize_embeddings(chunks : list[str]):

    model = SentenceTransformer("paraphrase-multilingual-MiniLM-L12-v2")
    embeddings = model.encode(chunks, convert_to_numpy=True)
  
    return embeddings

def export_vector_db(embeddings : any, rag_output_fp : str) -> None:
    faiss.normalize_L2(embeddings)
    dim = embeddings.shape[1]

    index = faiss.IndexFlatIP(dim)
    index.add(embeddings)
    faiss.write_index(index, "faiss_rag.bin")