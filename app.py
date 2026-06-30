import os
import sqlite3
import urllib.parse
from pathlib import Path

import feedparser
from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request


BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "mashup.db"

load_dotenv()

app = Flask(__name__)


def get_db_connection():
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def row_to_dict(row):
    return dict(row)


def lookup_articles(location):
    if not location:
        return []

    query = urllib.parse.quote(location)

    url = (
        f"https://news.google.com/rss/search?q={query}"
        "&hl=en-US&gl=US&ceid=US:en"
    )

    feed = feedparser.parse(url)

    articles = []

    for entry in feed.entries[:10]:
        title = entry.get("title")
        link = entry.get("link")

        if title and link:
            articles.append({
                "title": title,
                "link": link
            })

    return articles


@app.route("/")
def index():
    api_key = os.getenv("GOOGLE_MAPS_API_KEY", "")

    return render_template("index.html", api_key=api_key)


@app.route("/api/search")
def search_places():
    query = request.args.get("q", "").strip()

    if not query:
        return jsonify([])

    like_query = f"%{query}%"
    prefix_query = f"{query}%"

    connection = get_db_connection()

    rows = connection.execute(
        """
        SELECT
            id,
            postal_code,
            place_name,
            admin_name1,
            admin_code1,
            latitude,
            longitude
        FROM places
        WHERE postal_code LIKE ?
           OR place_name LIKE ?
           OR admin_name1 LIKE ?
           OR admin_code1 LIKE ?
        ORDER BY
            CASE
                WHEN postal_code = ? THEN 0
                WHEN postal_code LIKE ? THEN 1
                WHEN place_name LIKE ? THEN 2
                ELSE 3
            END,
            place_name ASC,
            admin_name1 ASC
        LIMIT 10
        """,
        (
            prefix_query,
            like_query,
            like_query,
            prefix_query,
            query,
            prefix_query,
            prefix_query,
        ),
    ).fetchall()

    connection.close()

    return jsonify([row_to_dict(row) for row in rows])


@app.route("/api/places")
def places_in_bounds():
    north = request.args.get("north", type=float)
    south = request.args.get("south", type=float)
    east = request.args.get("east", type=float)
    west = request.args.get("west", type=float)

    if None in [north, south, east, west]:
        return jsonify([])

    connection = get_db_connection()

    if west <= east:
        rows = connection.execute(
            """
            SELECT
                id,
                postal_code,
                place_name,
                admin_name1,
                admin_code1,
                latitude,
                longitude
            FROM places
            WHERE latitude BETWEEN ? AND ?
              AND longitude BETWEEN ? AND ?
            GROUP BY place_name, admin_name1
            ORDER BY RANDOM()
            LIMIT 20
            """,
            (south, north, west, east),
        ).fetchall()
    else:
        rows = connection.execute(
            """
            SELECT
                id,
                postal_code,
                place_name,
                admin_name1,
                admin_code1,
                latitude,
                longitude
            FROM places
            WHERE latitude BETWEEN ? AND ?
              AND (longitude >= ? OR longitude <= ?)
            GROUP BY place_name, admin_name1
            ORDER BY RANDOM()
            LIMIT 20
            """,
            (south, north, west, east),
        ).fetchall()

    connection.close()

    return jsonify([row_to_dict(row) for row in rows])


@app.route("/api/articles")
def articles():
    place = request.args.get("place", "").strip()
    state = request.args.get("state", "").strip()

    if not place:
        return jsonify([])

    location = f"{place}, {state}" if state else place

    return jsonify(lookup_articles(location))


if __name__ == "__main__":
    app.run(debug=True)