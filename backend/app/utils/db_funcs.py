from typing import Union

def create_response(response_item : any = None , status_code : int = 200 , response_msg : str = "") -> dict[str]:

    response = {
        "response_code" : status_code, 
        "response_items" : response_item,
        "response_msg" : response_msg
    }

    return response

def extract_from_query_tuple(extracted_type = list, rows = list[tuple]) -> Union[list | tuple | dict]:
    result = None
    if extracted_type == list:
        result = []
        for item in rows:
            result.append(item[0])

    elif extracted_type == tuple:
        pass

    elif extracted_type == dict:
        pass

    else:
        return []
    
    return result