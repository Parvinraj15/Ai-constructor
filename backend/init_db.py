"""Initialize the MySQL schema and seed reference data from database/*.sql."""
import os
from pathlib import Path
import pymysql
from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parents[1]
load_dotenv(ROOT_DIR / '.env')


def run_sql_file(cursor, path: Path) -> None:
    sql_text = path.read_text(encoding='utf-8')
    statements = [stmt.strip() for stmt in sql_text.split(';') if stmt.strip()]
    for stmt in statements:
        cursor.execute(stmt)


def main() -> None:
    host = os.getenv('MYSQL_HOST', 'localhost')
    port = int(os.getenv('MYSQL_PORT', '3306'))
    user = os.getenv('MYSQL_USER', 'root')
    password = os.getenv('MYSQL_PASSWORD', '')

    connection = pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        charset='utf8mb4',
        autocommit=True,
    )
    try:
        with connection.cursor() as cursor:
            run_sql_file(cursor, ROOT_DIR / 'database' / 'schema.sql')
            run_sql_file(cursor, ROOT_DIR / 'database' / 'seed.sql')
        print('MySQL database schema and reference seed initialized successfully.')
    finally:
        connection.close()


if __name__ == '__main__':
    main()
