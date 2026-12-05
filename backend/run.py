"""Punto de entrada: python run.py (necesita MongoDB corriendo)."""
import os

from pymongo import MongoClient

from famihogar.api import create_app
from famihogar.infraestructura.semilla import sembrar


def main() -> None:
    cliente = MongoClient(os.environ.get("MONGO_URI",
                                         "mongodb://localhost:27017"))
    db = cliente[os.environ.get("MONGO_DB", "famihogar")]
    sembrar(db, os.environ.get("ADMIN_PASSWORD", "admin1234"))
    app = create_app(db, secret_key=os.environ.get("SECRET_KEY",
                                                   "cambiar-en-produccion"))
    app.run(port=int(os.environ.get("PORT", "5000")))


if __name__ == "__main__":
    main()
