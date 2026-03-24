import os

BRANDS = [
    "bmw",
    "mercedes-benz",
    "lexus",
    "toyota",
    "honda",
    "audi",
    "tesla",
    "porsche",
    "ford",
    "rivian",
    "cadillac",
]


SUBFOLDERS = [
    "logos",
    "gallery",
    "thumbnails",
]

def create_structure(base_path):
    for brand in BRANDS:
        brand_path = os.path.join(base_path, brand)

        if not os.path.exists(brand_path):
            os.makedirs(brand_path)
            print(f"Created brand folder: {brand}")
        else:
            print(f"Brand folder already exists: {brand}")

        for sub in SUBFOLDERS:
            sub_path = os.path.join(brand_path, sub)
            if not os.path.exists(sub_path):
                os.makedirs(sub_path)
                print(f"   ==> Created subfolder: {brand}/{sub}")
            else:
                print(f"   ==> Subfolder already exists: {brand}/{sub}")

if __name__ == "__main__":
    current_directory = os.getcwd() + "/src/test-data/images"
    create_structure(current_directory)
    print("\nFolder structure check complete.")