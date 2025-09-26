from werkzeug.security import generate_password_hash, check_password_hash

class User:
    def __init__(self, username, email, password, notifications=False, period_tracker=False):
        self.username = username
        self.email = email
        self.password_hash = generate_password_hash(password)
        self.notifications = notifications
        self.period_tracker = period_tracker

    def to_dict(self):
        return {
            'username': self.username,
            'email': self.email,
            'password': self.password_hash,
            'notifications': self.notifications,
            'period_tracker': self.period_tracker
        }

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)
