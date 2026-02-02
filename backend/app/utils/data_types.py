from pydantic import BaseModel
from fastapi import UploadFile

class QueryPostRequestBody(BaseModel):
    prompt : str
    model : str
    stream : bool

class FileuploadPostRequestBody(BaseModel):
    file: UploadFile
    filename: str
    filetype: str