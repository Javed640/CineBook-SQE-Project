"""CineBook: compact Flask/SQLite cinema booking application."""
from datetime import datetime, timedelta
from functools import wraps
from pathlib import Path
import re
import secrets
import sqlite3
from io import BytesIO
from uuid import uuid4
from PIL import Image, ImageOps, UnidentifiedImageError

from flask import Flask, jsonify, render_template, request, session, redirect, url_for
from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from sqlalchemy import event, text
from sqlalchemy.engine import Engine
from sqlalchemy.exc import IntegrityError

app = Flask(__name__)
Path(app.instance_path).mkdir(parents=True, exist_ok=True)
keyfile = Path(app.instance_path) / 'secret.key'
if not keyfile.exists():
    keyfile.write_text(secrets.token_hex(32), encoding='utf-8')
app.config.update(SECRET_KEY=keyfile.read_text(encoding='utf-8'),
                  SQLALCHEMY_DATABASE_URI='sqlite:///cinebook.db',
                  SQLALCHEMY_TRACK_MODIFICATIONS=False,
                  SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE='Lax',
                  MAX_CONTENT_LENGTH=6 * 1024 * 1024)
db = SQLAlchemy(app)
bcrypt = Bcrypt(app)

@event.listens_for(Engine, 'connect')
def sqlite_options(connection, _):
    if isinstance(connection, sqlite3.Connection):
        connection.execute('PRAGMA foreign_keys=ON')
        connection.execute('PRAGMA busy_timeout=5000')

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(80), nullable=False)
    email = db.Column(db.String(200), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    is_admin = db.Column(db.Boolean, default=False, nullable=False)

class Movie(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    genre = db.Column(db.String(50), nullable=False)
    description = db.Column(db.String(500), nullable=False)
    poster = db.Column(db.String(100), nullable=False)
    price = db.Column(db.Integer, nullable=False)
    showtime = db.Column(db.DateTime, nullable=False)
    active = db.Column(db.Boolean, default=True, nullable=False)

class Reservation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    movie_id = db.Column(db.Integer, db.ForeignKey('movie.id'), nullable=False)
    seats = db.Column(db.String(100), nullable=False)
    total_price = db.Column(db.Integer, nullable=False)
    status = db.Column(db.String(20), default='pending', nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.now, nullable=False)
    user = db.relationship(User)
    movie = db.relationship(Movie)

SEATS = [f'{row}{n}' for row in 'ABCD' for n in range(1, 9)]
POSTERS = ['brave-new-world', 'civil-war', 'infinity-war', 'kung-fu-panda-3', 'zootopia', 'rise-of-the-guardians', 'the-incredibles', 'rango']
GENRES = ['Action', 'Animation', 'Adventure', 'Comedy', 'Drama', 'Sci-Fi', 'Thriller', 'Other']
SEED = [
    ('Captain America: Brave New World','Action','A new Captain America faces an international crisis.', 'brave-new-world', 850),
    ('Captain America: Civil War','Action','The Avengers divide over a difficult decision.', 'civil-war', 750),
    ('Avengers: Infinity War','Action','The Avengers unite against a cosmic threat.', 'infinity-war', 950),
    ('Kung Fu Panda 3','Animation','Po discovers his roots and faces a powerful foe.', 'kung-fu-panda-3', 600),
    ('Zootopia','Animation','An unlikely duo investigates a mystery in a city of animals.', 'zootopia', 650),
    ('Rise of the Guardians','Animation','Legendary guardians unite to protect childhood dreams.', 'rise-of-the-guardians', 600),
    ('The Incredibles','Animation','A superhero family returns to action.', 'the-incredibles', 650),
    ('Rango','Adventure','A chameleon becomes sheriff in a desert town.', 'rango', 550),
]

def initialize():
    db.create_all()
    if not User.query.filter_by(email='admin@cinema.com').first():
        db.session.add(User(name='Cinema Admin', email='admin@cinema.com',
                            password=bcrypt.generate_password_hash('Admin@1234').decode(), is_admin=True))
    # Seed only an entirely new catalogue, not on every restart.
    if not Movie.query.first():
        tomorrow = (datetime.now() + timedelta(days=1)).replace(hour=14, minute=0, second=0, microsecond=0)
        for i, (title, genre, desc, poster, price) in enumerate(SEED):
            db.session.add(Movie(title=title, genre=genre, description=desc, poster=poster,
                                 price=price, showtime=tomorrow+timedelta(days=i//3,hours=(i%3)*3)))
    db.session.commit()


def current_user():
    uid = session.get('user_id')
    return db.session.get(User, uid) if uid else None


def ok(data=None, message='Success', status=200):
    return jsonify(success=True, message=message, data=data), status


def fail(message, status=400):
    return jsonify(success=False, message=message), status


def authenticated(admin=False):
    def decorate(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = current_user()
            if user is None:
                return fail('Please log in first.', 401)
            if admin and not user.is_admin:
                return fail('Admin access required.', 403)
            return fn(*args, **kwargs)
        return wrapper
    return decorate


def payload():
    return request.get_json(silent=True) if request.is_json else None


def user_data(user):
    return dict(id=user.id, name=user.name, email=user.email, is_admin=user.is_admin)


def poster_url(key):
    if key in POSTERS:
        return url_for('static', filename='posters/'+key+'.jpg')
    if re.fullmatch(r'upload-[0-9a-f]{32}', key):
        return url_for('static', filename='posters/uploads/'+key+'.jpg')
    return url_for('static', filename='placeholder.svg')


def movie_data(movie):
    return dict(id=movie.id, title=movie.title, genre=movie.genre, description=movie.description,
                poster_url=poster_url(movie.poster),
                poster=movie.poster, price=movie.price, showtime=movie.showtime.isoformat(timespec='minutes'),
                active=movie.active, bookable=movie.active and movie.showtime>datetime.now())


def reservation_data(r):
    return dict(id=r.id, user_id=r.user_id, customer=r.user.name, email=r.user.email,
                movie_id=r.movie_id, movie=r.movie.title, showtime=r.movie.showtime.isoformat(timespec='minutes'),
                seats=r.seats.split(','), total_price=r.total_price, status=r.status,
                created_at=r.created_at.isoformat(timespec='minutes'))


def locked_seats(movie_id):
    rows = Reservation.query.filter(Reservation.movie_id==movie_id, Reservation.status.in_(['pending','confirmed'])).all()
    return {seat for r in rows for seat in r.seats.split(',')}


def write_lock():
    # SQLite serializes booking/approval changes; release any earlier read transaction.
    db.session.rollback()
    db.session.execute(text('BEGIN IMMEDIATE'))


@app.get('/')
def home():
    user=current_user()
    if not user:
        return render_template('auth.html')
    return redirect(url_for('admin_page' if user.is_admin else 'movies_page'))


@app.get('/movies')
def movies_page():
    user=current_user()
    if not user: return redirect(url_for('home'))
    if user.is_admin: return redirect(url_for('admin_page'))
    return render_template('movies.html', user=user)


@app.get('/bookings')
def bookings_page():
    user=current_user()
    if not user: return redirect(url_for('home'))
    if user.is_admin: return redirect(url_for('admin_page'))
    return render_template('bookings.html', user=user)


@app.get('/admin')
def admin_page():
    user=current_user()
    if not user: return redirect(url_for('home'))
    if not user.is_admin: return redirect(url_for('movies_page'))
    return render_template('admin.html', user=user, posters=POSTERS, genres=GENRES)


@app.post('/api/auth/register')
def register():
    data=payload()
    if not isinstance(data,dict): return fail('JSON object required.', 415)
    name,email,password,confirm=(data.get(k) for k in ('name','email','password','confirm_password'))
    if not all(isinstance(v,str) for v in (name,email,password,confirm)):
        return fail('Complete all fields.')
    name,email=name.strip(),email.strip().lower()
    if not 2<=len(name)<=80: return fail('Name must be 2–80 characters.')
    if len(email)>200 or not re.fullmatch(r'[^\s@]+@[^\s@]+\.[^\s@]+',email): return fail('Enter a valid email.')
    if not 8<=len(password)<=64 or len(password.encode('utf-8'))>72: return fail('Password must be 8–64 characters and at most 72 bytes.')
    if password!=confirm: return fail('Passwords do not match.')
    if User.query.filter_by(email=email).first(): return fail('Email already registered.',409)
    user=User(name=name,email=email,password=bcrypt.generate_password_hash(password).decode())
    db.session.add(user)
    try: db.session.commit()
    except IntegrityError:
        db.session.rollback(); return fail('Email already registered.',409)
    return ok(None,'Account created. Please log in.',201)


@app.post('/api/auth/login')
def login():
    data=payload()
    if not isinstance(data,dict): return fail('JSON object required.',415)
    email,password=data.get('email'),data.get('password')
    if not isinstance(email,str) or not isinstance(password,str) or len(password.encode('utf-8'))>72:
        return fail('Invalid email or password.',401)
    user=User.query.filter_by(email=email.strip().lower()).first()
    if not user or not bcrypt.check_password_hash(user.password,password): return fail('Invalid email or password.',401)
    session.clear(); session['user_id']=user.id
    return ok(user_data(user),'Logged in.')


@app.post('/api/auth/logout')
def logout():
    session.clear(); return ok(None,'Logged out.')


@app.get('/api/auth/me')
@authenticated()
def me(): return ok(user_data(current_user()))


@app.get('/api/health')
def health(): return ok({'status':'online'})


@app.get('/api/movies')
def list_movies():
    query=Movie.query.filter_by(active=True)
    search=request.args.get('search','').strip()
    if search: query=query.filter(Movie.title.ilike('%'+search+'%'))
    genre=request.args.get('genre','').strip()
    if genre: query=query.filter_by(genre=genre)
    return ok([movie_data(m) for m in query.order_by(Movie.id).all()])


@app.get('/api/movies/<int:movie_id>/seats')
@authenticated()
def movie_seats(movie_id):
    movie=db.session.get(Movie,movie_id)
    if not movie or not movie.active: return fail('Movie not found.',404)
    reserved=locked_seats(movie_id)
    return ok({'movie':movie_data(movie),'seats':[{'label':s,'available':s not in reserved} for s in SEATS]})


def booking_error(movie, seats, unavailable):
    """Business rules are separated from HTTP handling for readability."""
    if not movie or not movie.active:
        return 'Movie is not available.',404
    if movie.showtime<=datetime.now():
        return 'This show has already started.',400
    if not isinstance(seats,list) or not 1<=len(seats)<=6:
        return 'Select between 1 and 6 seats.',400
    if any(not isinstance(s,str) or s not in SEATS for s in seats):
        return 'Invalid seat selection.',400
    if len(set(seats))!=len(seats):
        return 'Duplicate seats are not allowed.',400
    if any(s in unavailable for s in seats):
        return 'Some seats are no longer available.',409
    return None


@app.post('/api/reservations')
@authenticated()
def reserve():
    user=current_user()
    if user.is_admin: return fail('Use a customer account to book tickets.',403)
    uid=user.id
    data=payload()
    if not isinstance(data,dict): return fail('JSON object required.',415)
    mid,seats=data.get('movie_id'),data.get('seats')
    if type(mid) is not int: return fail('Movie ID must be an integer.')
    write_lock()
    movie=db.session.get(Movie,mid)
    issue=booking_error(movie,seats,locked_seats(mid))
    if issue:
        db.session.rollback(); return fail(*issue)
    r=Reservation(user_id=uid,movie_id=mid,seats=','.join(seats),total_price=movie.price*len(seats),status='pending')
    db.session.add(r); db.session.commit()
    return ok(reservation_data(r),'Booking requested. Awaiting admin confirmation.',201)


@app.get('/api/reservations/my')
@authenticated()
def my_reservations():
    return ok([reservation_data(r) for r in Reservation.query.filter_by(user_id=current_user().id).order_by(Reservation.id.desc()).all()])


@app.delete('/api/reservations/<int:rid>')
@authenticated()
def cancel(rid):
    uid=current_user().id
    write_lock()
    r=db.session.get(Reservation,rid)
    if not r or r.user_id!=uid:
        db.session.rollback(); return fail('Booking not found.',404)
    if r.status not in ('pending','confirmed') or r.movie.showtime<=datetime.now():
        db.session.rollback(); return fail('This booking cannot be cancelled.',409)
    r.status='cancelled'; db.session.commit()
    return ok(reservation_data(r),'Booking cancelled.')


@app.get('/api/admin/movies')
@authenticated(admin=True)
def admin_movies(): return ok([movie_data(m) for m in Movie.query.order_by(Movie.id.desc()).all()])


def validate_movie(data):
    if not isinstance(data,dict): raise ValueError('JSON object required.')
    title,genre,description,poster=(data.get(k) for k in ('title','genre','description','poster'))
    if not all(isinstance(v,str) for v in (title,genre,description,poster)): raise ValueError('Complete all movie fields.')
    if not 1<=len(title.strip())<=120: raise ValueError('Title must be 1–120 characters.')
    if genre not in GENRES: raise ValueError('Invalid genre.')
    if len(description)>500: raise ValueError('Description must be at most 500 characters.')
    if poster not in POSTERS+['default'] and not (re.fullmatch(r'upload-[0-9a-f]{32}',poster) and (Path(app.static_folder)/'posters'/'uploads'/(poster+'.jpg')).is_file()): raise ValueError('Choose a valid poster.')
    price=data.get('price')
    if type(price) is not int or not 100<=price<=10000: raise ValueError('Price must be a whole number from PKR 100 to 10,000.')
    raw=data.get('showtime')
    if not isinstance(raw,str): raise ValueError('Choose a show date and time.')
    try: showtime=datetime.fromisoformat(raw)
    except ValueError: raise ValueError('Invalid show date and time.')
    if showtime.tzinfo is not None: raise ValueError('Use local date and time without a timezone.')
    return dict(title=title.strip(),genre=genre,description=description.strip(),poster=poster,price=price,showtime=showtime)


@app.post('/api/admin/posters')
@authenticated(admin=True)
def upload_poster():
    file = request.files.get('poster')
    if not file or not file.filename:
        return fail('Choose a poster image.')
    raw = file.stream.read(5 * 1024 * 1024 + 1)
    if len(raw) > 5 * 1024 * 1024:
        return fail('Poster must be 5 MB or smaller.', 413)
    try:
        with Image.open(BytesIO(raw)) as image:
            if image.format not in ('JPEG', 'PNG', 'WEBP'):
                return fail('Use JPG, PNG or WEBP images.')
            if image.width * image.height > 20_000_000:
                return fail('Poster resolution is too large.')
            image = ImageOps.exif_transpose(image).convert('RGB')
            image.thumbnail((1200, 1800))
            key = 'upload-' + uuid4().hex
            folder = Path(app.static_folder) / 'posters' / 'uploads'
            folder.mkdir(parents=True, exist_ok=True)
            image.save(folder / (key + '.jpg'), 'JPEG', quality=90)
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError):
        return fail('Invalid or unreadable poster image.')
    return ok({'poster': key, 'poster_url': poster_url(key)}, 'Poster uploaded.', 201)


@app.errorhandler(413)
def too_large(_):
    return fail('Request is too large. Poster must be 5 MB or smaller.', 413)


@app.post('/api/admin/movies')
@authenticated(admin=True)
def add_movie():
    try: fields=validate_movie(payload())
    except ValueError as e: return fail(str(e))
    if fields['showtime']<=datetime.now(): return fail('Choose a future showtime.')
    movie=Movie(**fields); db.session.add(movie); db.session.commit()
    return ok(movie_data(movie),'Movie added.',201)


@app.put('/api/admin/movies/<int:mid>')
@authenticated(admin=True)
def edit_movie(mid):
    try: fields=validate_movie(payload())
    except ValueError as e: return fail(str(e))
    write_lock(); movie=db.session.get(Movie,mid)
    if not movie:
        db.session.rollback(); return fail('Movie not found.',404)
    if fields['showtime']!=movie.showtime:
        if Reservation.query.filter_by(movie_id=mid).first():
            db.session.rollback(); return fail('Cannot change showtime after a booking exists. Create a new movie listing instead.',409)
        if fields['showtime']<=datetime.now():
            db.session.rollback(); return fail('Choose a future showtime.')
    for k,v in fields.items(): setattr(movie,k,v)
    db.session.commit(); return ok(movie_data(movie),'Movie updated.')


@app.delete('/api/admin/movies/<int:mid>')
@authenticated(admin=True)
def remove_movie(mid):
    write_lock(); movie=db.session.get(Movie,mid)
    if not movie or not movie.active:
        db.session.rollback(); return fail('Active movie not found.',404)
    movie.active=False; db.session.commit()
    return ok(movie_data(movie),'Movie removed from catalogue.')


@app.get('/api/admin/reservations')
@authenticated(admin=True)
def admin_reservations(): return ok([reservation_data(r) for r in Reservation.query.order_by(Reservation.id.desc()).all()])


@app.patch('/api/admin/reservations/<int:rid>')
@authenticated(admin=True)
def decide(rid):
    data=payload()
    if not isinstance(data,dict) or data.get('status') not in ('confirmed','rejected'):
        return fail('Choose confirmed or rejected.')
    write_lock(); r=db.session.get(Reservation,rid)
    if not r:
        db.session.rollback(); return fail('Booking not found.',404)
    if r.status!='pending':
        db.session.rollback(); return fail('Only pending bookings can be reviewed.',409)
    if data['status']=='confirmed' and r.movie.showtime<=datetime.now():
        db.session.rollback(); return fail('Cannot confirm a past show.',409)
    r.status=data['status']; db.session.commit()
    return ok(reservation_data(r),'Booking '+r.status+'.')


@app.errorhandler(404)
def not_found(_):
    if request.path.startswith('/api/'): return fail('Endpoint not found.',404)
    return render_template('404.html'),404


with app.app_context():
    initialize()

if __name__=='__main__':
    app.run(host='127.0.0.1',port=5000,debug=False)
