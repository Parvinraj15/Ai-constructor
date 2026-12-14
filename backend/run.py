import os
from app import create_app

app = create_app()

if __name__ == '__main__':
    port = int(os.getenv('PORT', '5000'))
    host = os.getenv('FLASK_HOST', '0.0.0.0' if os.getenv('PORT') else '127.0.0.1')
    debug = False if os.getenv('PORT') else bool(app.config.get('DEBUG', True))
    app.run(host=host, port=port, debug=debug)
