from database import db
import json

class LocationPoint(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    # Store coordinates as a JSON string: [{"x": -68.4, "y": -32.1}, ...]
    coordinates = db.Column(db.Text, nullable=False)
    # Point, LineString, Polygon
    geometry_type = db.Column(db.String(20), nullable=False)
    data_type = db.Column(db.String(50), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'coordinates': json.loads(self.coordinates),
            'geometry_type': self.geometry_type,
            'data_type': self.data_type
        }
