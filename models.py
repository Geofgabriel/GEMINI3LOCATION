from database import db

class LocationPoint(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    x_coord = db.Column(db.Float, nullable=False)  # Longitude
    y_coord = db.Column(db.Float, nullable=False)  # Latitude
    data_type = db.Column(db.String(50), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'x_coord': self.x_coord,
            'y_coord': self.y_coord,
            'data_type': self.data_type
        }
