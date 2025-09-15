import pymysql
print("准备开始连接数据库...")
# 建立连接
try:
    connection = pymysql.connect(
    host='localhost',  # 或实际服务器IP地址
    port=3306,         # 端口号（整数类型）
    user='root',
    password='123456',  # 修改为你的MySQL密码123456
    database='distributed_sys',
    charset='utf8mb4',
    cursorclass=pymysql.cursors.DictCursor
   )
    print("数据库连接成功")
except Exception as e:
    print(f"连接数据库失败: {e}")
    exit(1)
print("开始执行查询...")
# 测试读取一个表
try:
    with connection.cursor() as cursor:
        cursor.execute("SELECT * FROM task LIMIT 5;")
        result = cursor.fetchall()
        for row in result:
            print(row)
except Exception as e:
    print(f"查询失败: {e}")

connection.close()
print("数据库连接关闭")
