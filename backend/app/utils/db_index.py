import pymysql

conn = pymysql.connect(
    host='host.docker.internal',
    user='root',
    password='banana',
    database='rag_app',
    port=3308
)

cursor = conn.cursor()