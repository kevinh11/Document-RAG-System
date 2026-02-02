from sentence_transformers import SentenceTransformer
import torch
import numpy as np
from app.services.database_capable_service import DatabaseCapableService
import os
class EmbeddingService(DatabaseCapableService):
    def __init__(self, k: int, model: SentenceTransformer, embedding_fp : str):
        super().__init__()
        self.model = model
        self.k = k
        self.embedding_fp = embedding_fp

    def get_model_name(self) -> str:
        pass
    
    def get_topk_embeddings(self, query : str) -> list[dict]:
        topk_entries = []
        embed = self.model.encode(
            [query], convert_to_numpy=True,
            normalize_embeddings=True,
        )
        checkpoint = torch.load(self.embedding_fp, map_location="cpu")
        # all_chunks = checkpoint["chunks"]
        all_embeddings = checkpoint["embeddings"]
        similarities = np.matmul(embed, all_embeddings.cpu().numpy().T)
        top_indices = np.argsort(-similarities[0])[:self.k]  # negative for descending order

        for index in top_indices:
            row = self.get_entry_at_idx("rag_metadata", index)
            if row and len(row) > 0:
                # Extract the text content (assuming it's the first column)
                topk_entries.append(f"{row[1]}. Source : {row[2]} page {row[3]}")

        return topk_entries

     
    def encode_chunks(self, chunks, batch_size, device):
        """
        Encode a list of chunks in batches on GPU and return CPU tensor
        """
        embeddings_batches = []
        for i in range(0, len(chunks), batch_size):
            batch_chunks = chunks[i:i+batch_size]
            batch_embed = self.model.encode(
                batch_chunks,
                convert_to_numpy=False,
                normalize_embeddings=True,
                device=device
            )
            if isinstance(batch_embed, list):
                batch_embed = torch.stack(batch_embed, dim=0)
            embeddings_batches.append(batch_embed.cpu())
            del batch_embed
            torch.cuda.empty_cache()
        return torch.cat(embeddings_batches, dim=0)

    def add_embedding_to_vectorstore(self, chunks: list[str], vector_fp: str, filename: str, filetype: str, batch_size: int = 64, device: str = "cpu") -> any:
        """
        Encode chunks and add them to the vector store checkpoint and database
        """
        # Encode the chunks
        chunks_embed = self.encode_chunks(chunks, batch_size=batch_size, device=device)
        
        # Load existing checkpoint if it exists
        if os.path.exists(vector_fp):
            checkpoint = torch.load(vector_fp, map_location="cpu")
            all_chunks = checkpoint["chunks"]
            all_embeddings = checkpoint["embeddings"]
            start_index = len(all_chunks)
        else:
            # Create new checkpoint if it doesn't exist
            all_chunks = []
            all_embeddings = torch.empty(0, chunks_embed.shape[1])  # Empty tensor with correct embedding size
            start_index = 0
        
        # Combine existing chunks and embeddings with new ones
        all_chunks.extend(chunks)
        all_embeddings = torch.cat([all_embeddings, chunks_embed], dim=0)

        # Save updated checkpoint
        torch.save({
            "chunks": all_chunks,
            "embeddings": all_embeddings
        }, vector_fp)
        
        # Insert chunk metadata into database
        try:
            for i, chunk in enumerate(chunks):
                # Get current chunk index
                chunk_index = start_index + i
                
                # Insert into rag_metadata table
                query = """
                INSERT INTO rag_metadata (chunk_text, doc_source, doctype, chunk_index, page_number)
                VALUES (%s, %s, %s, %s, %s)
                """
                
                # Extract page number from chunk if available (placeholder logic)
                page_number = 1  # Default page, could be extracted from chunk text
                
                self.db_cursor.execute(query, (
                    chunk,
                    filename,
                    filetype,
                    chunk_index,
                    page_number
                ))
            
            # Commit the transaction
            self.db_conn.commit()
            
        except Exception as db_error:
            # Rollback on database error
            self.db_conn.rollback()
            raise Exception(f"Database insertion failed: {str(db_error)}")
        
        return {
            "chunks_count": len(all_chunks),
            "embeddings_shape": all_embeddings.shape,
            "chunks_added": len(chunks),
            "start_index": start_index
        }

