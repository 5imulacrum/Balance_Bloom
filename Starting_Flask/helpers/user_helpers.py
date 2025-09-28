from models.user import User
#When we connect Mongo, we'll need this import.
#import 
#from pymongo import MongoClient

#client = MongoClient('mongodb://localhost:27017')
#db = client['my_flask_app']
#users_collection = db['users']

def create_user(user):
    return users_collection.insert_one(user.to_dict())

def get_user(username):
    data = users_collection.find_one({'username': username})
    if data:
        return User(
            username=data['username'],
            email=data['email'],
            password=data['password'],  # already hashed
            notifications=data.get('notifications', False),
            period_tracker=data.get('period_tracker', False)
        )
    return None

def update_user(username, updates):
    return users_collection.update_one({'username': username}, {'$set': updates})

def delete_user(username):
    return users_collection.delete_one({'username': username})
