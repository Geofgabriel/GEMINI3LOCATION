from flask import Flask, render_template, request, jsonify
from database import db
from models import LocationPoint
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///geoposition.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

with app.app_context():
    db.create_all()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/debug')
def debug():
    points = LocationPoint.query.all()
    return render_template('debug.html', points=points)

@app.route('/api/points', methods=['GET', 'POST'])
def handle_points():
    if request.method == 'POST':
        data = request.json
        coords = data['coordinates'] # List of {x, y}
        
        # Determine geometry based on data type and number of points
        # 1 point -> Point
        # 2 points -> LineString
        # 3+ points -> Polygon
        geom_type = 'Point'
        if len(coords) == 2:
            geom_type = 'LineString'
        elif len(coords) >= 3:
            geom_type = 'Polygon'

        import json
        new_point = LocationPoint(
            name=data['name'],
            coordinates=json.dumps(coords),
            geometry_type=geom_type,
            data_type=data['data_type']
        )
        db.session.add(new_point)
        db.session.commit()
        return jsonify(new_point.to_dict()), 201
    
    points = LocationPoint.query.all()
    return jsonify([p.to_dict() for p in points])

@app.route('/api/points/<int:id>', methods=['DELETE'])
def delete_point(id):
    point = LocationPoint.query.get_or_404(id)
    db.session.delete(point)
    db.session.commit()
    return '', 204

@app.route('/api/points', methods=['DELETE'])
def clear_points():
    db.session.query(LocationPoint).delete()
    db.session.commit()
    return '', 204

if __name__ == '__main__':
    app.run(debug=True)
