import io
from pypdf import PdfReader
from docx import Document

def extract_text_from_file(file_content: bytes, filename: str) -> str:
    text = ""
    try:
        if filename.lower().endswith(".pdf"):
            pdf_reader = PdfReader(io.BytesIO(file_content))
            for page in pdf_reader.pages:
                text += page.extract_text() + "\n"
        elif filename.lower().endswith(".docx"):
            doc = Document(io.BytesIO(file_content))
            for para in doc.paragraphs:
                text += para.text + "\n"
        elif filename.lower().endswith(".txt"):
            text = file_content.decode("utf-8")
    except Exception as e:
        print(f"Error extracting text from {filename}: {e}")
    return text

import sys
import io
import contextlib

def run_python_code(code: str) -> str:
    f = io.StringIO()
    with contextlib.redirect_stdout(f):
        try:
            exec(code, {"__name__": "__main__"})
        except Exception as e:
            print(f"Error: {e}")
    return f.getvalue()
