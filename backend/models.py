from config import db

class Contact (db.Model):
    id = db.Column(db.Integer, primary_key=True)
    first_name = db.Column(db.String(80), unique=False, nullable=False)
    last_name = db.Column(db.String(80), unique=False, nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    phone = db.Column(db.String(20), unique=False, nullable=True)
    company = db.Column(db.String(80), unique=False, nullable=True)
    role = db.Column(db.String(80), unique=False, nullable=True)
    tags = db.Column(db.String(200), unique=False, nullable=True)
    notes = db.Column(db.Text, nullable=True)

    def to_json(self):
        return {
            "id": self.id,
            "firstName": self.first_name,
            "lastName": self.last_name,
            "email": self.email,
            "phone": self.phone or "",
            "company": self.company or "",
            "role": self.role or "",
            "tags": self.tags or "",
            "notes": self.notes or "",
        }