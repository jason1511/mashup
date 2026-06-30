import csv
import sqlite3
from pathlib import Path


BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "mashup.db"
US_TXT_PATH = BASE_DIR / "US.txt"


def main():
    if not US_TXT_PATH.exists():
        raise FileNotFoundError(
            "US.txt was not found. Put US.txt inside the D:\\mashup folder first."
        )

    connection = sqlite3.connect(DB_PATH)
    cursor = connection.cursor()

    cursor.execute("DROP TABLE IF EXISTS places")

    cursor.execute("""
        CREATE TABLE places (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            country_code TEXT,
            postal_code TEXT,
            place_name TEXT,
            admin_name1 TEXT,
            admin_code1 TEXT,
            admin_name2 TEXT,
            admin_code2 TEXT,
            admin_name3 TEXT,
            admin_code3 TEXT,
            latitude REAL,
            longitude REAL,
            accuracy INTEGER
        )
    """)

    with US_TXT_PATH.open("r", encoding="utf-8") as file:
        reader = csv.reader(file, delimiter="\t")

        rows = []
        for row in reader:
            if len(row) != 12:
                continue

            rows.append(row)

        cursor.executemany("""
            INSERT INTO places (
                country_code,
                postal_code,
                place_name,
                admin_name1,
                admin_code1,
                admin_name2,
                admin_code2,
                admin_name3,
                admin_code3,
                latitude,
                longitude,
                accuracy
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, rows)

    cursor.execute("CREATE INDEX IF NOT EXISTS idx_places_postal_code ON places(postal_code)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_places_place_name ON places(place_name)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_places_admin_name1 ON places(admin_name1)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_places_admin_code1 ON places(admin_code1)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_places_lat_lng ON places(latitude, longitude)")

    connection.commit()

    count = cursor.execute("SELECT COUNT(*) FROM places").fetchone()[0]
    connection.close()

    print(f"Imported {count} places into {DB_PATH}")


if __name__ == "__main__":
    main()