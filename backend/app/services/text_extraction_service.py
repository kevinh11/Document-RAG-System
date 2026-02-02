from app.services import embedding_service
import pytesseract
from PIL import Image
import io
import re
import os
import tempfile
from pdf2image import convert_from_bytes
from pypdf import PdfReader


class TextExtractionService:
    def __init__(self):
        self.ocr_engine = pytesseract
        self.temp_dir = "temp_files"
        # Create temp directory if it doesn't exist
        os.makedirs(self.temp_dir, exist_ok=True)

    def clean_text(self, text: str) -> str:
        text = text.strip()
        text = re.sub(r"-\n", "", text)
        text = re.sub(r"(\r?\n\s*){3,}", "\n\n", text)
        text = re.sub(r"[ \t]{2,}", " ", text)
        return text

    def save_to_temp_file(self, text: str, filename: str) -> str:
        """
        Save extracted text to a temporary file
        
        Args:
            text: Extracted text content
            filename: Original filename (used to create temp filename)
            
        Returns:
            Path to the temporary file
        """
        # Create temp filename based on original filename
        base_name = os.path.splitext(filename)[0]
        temp_filename = f"{base_name}_extracted.txt"
        temp_filepath = os.path.join(self.temp_dir, temp_filename)
        
        # Save text to temp file
        with open(temp_filepath, 'w', encoding='utf-8') as f:
            f.write(text)
            
        return temp_filepath

    async def extract_text_from_file(self, file, filename: str) -> list[str]:
        """
        Extract text from file and save to temp file before chunking
        
        Args:
            file: UploadFile object
            filename: Original filename
            
        Returns:
            List of text chunks
        """
        # Read file bytes
        file_bytes = await file.read()
        reader = PdfReader(io.BytesIO(file_bytes))
        pages_text: list[str] = []
        
        for i, page in enumerate(reader.pages):
            page_text = page.extract_text()

            if page_text and len(page_text.strip()) > 20:
                text = self.clean_text(page_text)
            else:
                # Use OCR for pages with little or no text
                images = convert_from_bytes(
                    file_bytes,
                    first_page=i + 1,
                    last_page=i + 1,
                    dpi=200
                )
                # OCR the page image
                text = self.ocr_engine.image_to_string(images[0])
                text = self.clean_text(text)

            if text:
                pages_text.append(text)

        if not pages_text:
            return []

        # Join all pages text
        full_text = "\n\n".join(pages_text)
        
        # Save to temporary file
        temp_filepath = self.save_to_temp_file(full_text, filename)
        print(f"Extracted text saved to: {temp_filepath}")
        
        # Chunk the text by lines (3 lines per chunk)
        lines = full_text.split('\n')
        chunks: list[str] = []
        chunk_size = 3
        
        for i in range(0, len(lines), chunk_size):
            chunk_lines = lines[i:i+3]
            chunk = '\n'.join(line.strip() for line in chunk_lines if line.strip())
            if chunk:
                chunks.append(chunk)

        return chunks
        
    def extract_text_from_pdf(self, pdf_data: bytes) -> str:
        """
        Extract text from PDF using OCR (placeholder for PDF processing)
        
        Args:
            pdf_data: PDF file as bytes
            
        Returns:
            Extracted text as string
        """
        # This would require additional libraries like PyMuPDF or pdf2image
        # For now, return placeholder
        return "PDF OCR processing not implemented yet"

