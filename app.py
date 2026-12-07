import os
from flask import Flask, render_template, abort, url_for
from spots_data import SPOTS, KUBAN_SECTIONS, SOURCES

app = Flask(__name__)


def resolve_spot_images(image_paths):
    valid_images = []
    for rel_path in image_paths or []:
        full_path = os.path.join(app.static_folder, rel_path)
        if os.path.exists(full_path):
            valid_images.append(rel_path)
    return valid_images or ["images/placeholder.jpg"]


def build_spot_context(spot):
    raw_images = spot.get("images")
    if not raw_images and spot.get("image"):
        raw_images = [spot["image"]]

    images = resolve_spot_images(raw_images)
    return {
        **spot,
        "images": images,
        "image": images[0],
        "url": url_for("spot_detail", spot_id=spot["id"]),
    }


@app.route("/")
def index():
    spots_with_urls = [build_spot_context(spot) for spot in SPOTS]
    return render_template(
        "index.html",
        spots=spots_with_urls,
        kuban_sections=KUBAN_SECTIONS,
        sources=SOURCES,
    )


@app.route("/spot/<spot_id>/")
def spot_detail(spot_id):
    spot_index = next(
        (i for i, item in enumerate(SPOTS) if item["id"] == spot_id), None
    )
    if spot_index is None:
        abort(404)

    current_spot = build_spot_context(SPOTS[spot_index])
    prev_spot = SPOTS[spot_index - 1] if spot_index > 0 else SPOTS[-1]
    next_spot = SPOTS[spot_index + 1] if spot_index < len(SPOTS) - 1 else SPOTS[0]

    return render_template(
        "spot.html",
        spot=current_spot,
        prev_spot=prev_spot,
        next_spot=next_spot,
    )


if __name__ == "__main__":
    app.run(debug=True)

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)