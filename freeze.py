from flask_frozen import Freezer
from app import app
from spots_data import SPOTS

app.config['FREEZER_DEFAULT_MIMETYPE'] = 'text/html'

freezer = Freezer(app)

@freezer.register_generator
def spot_detail():
    for spot in SPOTS:
        yield {'spot_id': spot['id']}

if __name__ == '__main__':
    freezer.freeze()
    print("Готово! Все страницы спотов собраны.")
