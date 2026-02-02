from pypdf import PdfReader
import os
import re

import constants


INPUT_DIR = os.path.join(os.path.dirname(os.getcwd()), "data", "raw_pdf")
OUTPUT_DIR = os.path.join(os.path.dirname(os.getcwd()), "data", "extracted_text")

os.makedirs(OUTPUT_DIR, exist_ok=True)
def clean_text(text: str) -> str:
    text = text.strip()
    text = re.sub(r"-\n", "", text)          # fix word breaks
    text = re.sub(r"(\r?\n\s*){3,}", "\n\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)   # collapse spaces
    
    return text

def extract_text(input_dir : str, output_dir : str) -> None:
    for pdf_name in os.listdir(input_dir):
        pdf_path = os.path.join(input_dir, pdf_name)
        print(pdf_name)
        reader = PdfReader(pdf_path)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text() 
            print(page_text)
            text += constants.PAGE_SEP
            if page_text:
                text += page_text + "\n"
        out_fp = os.path.join(output_dir, f"{pdf_name}.txt")
        text = clean_text(text)

        with open(out_fp, "w", encoding="utf-8") as f:
            f.write(text)

        print(f"{pdf_name}: {len(text)} characters")


            
