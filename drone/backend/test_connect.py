import pymysql

# 建立连接
connection = pymysql.connect(
    host='localhost',  # 或实际服务器IP地址
    port=3306,         # 端口号（整数类型）
    user='root',
    password='123456',  # 修改为你的MySQL密码
    database='drone_swarm',
    charset='utf8mb4',
    cursorclass=pymysql.cursors.DictCursor
)

# 测试读取一个表
with connection.cursor() as cursor:
    cursor.execute("SELECT * FROM drone LIMIT 5;")
    result = cursor.fetchall()
    for row in result:
        print(row)

connection.close()
