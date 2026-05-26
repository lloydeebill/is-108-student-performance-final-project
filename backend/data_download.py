import os
import io
import zipfile
import requests

URL = "https://archive.ics.uci.edu/ml/machine-learning-databases/00320/student.zip"


def download_and_extract(dest_dir="data"):
    os.makedirs(dest_dir, exist_ok=True)
    print(f"Downloading {URL} ...")
    r = requests.get(URL)
    r.raise_for_status()
    with zipfile.ZipFile(io.BytesIO(r.content)) as z:
        z.extractall(dest_dir)
    print(f"Extracted files to {dest_dir}")


if __name__ == "__main__":
    download_and_extract()
