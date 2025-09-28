from flask import Flask, render_template
from flask import Flask, render_template, request, redirect, url_for, flash
from helpers.user_helpers import create_user, get_user, update_user, delete_user

'''#To set up Mongo connection
from dotenv import load_dotenv              #Documentation: https://www.mongodb.com/docs/languages/python/pymongo-driver/current/
from pymongo import MongoClient             #will need to include pymongo and Flask-pymongo into requirments.txt
import os

uri = os.environ.get("uri", "CONNECTION_STRING") #connection string is the shareable link from mongoDB
client = MongoClient(uri)                        #MongoDB Atlas URI

#How to acess a existing database in cluster then collection:
database = client["test_database"]
collection = database["test_collection"]

#How to create a new collection in database and cluster:
database = client["test_database"]
database_name.create_collection("example_collection")

#How to add 1 document into a collection:
database_name.collection_name.insert_one({ "<field name>" : "<value>" })

#How to add many entries at a time into a collection:
document_list = [
   { "<field name>" : "<value>" },
   { "<field name>" : "<value>" }
]
database_name.collection_name.insert_many(document_list)

#Documentation for more crud operations:
#https://www.mongodb.com/docs/languages/python/pymongo-driver/current/crud/

#Include this after you are done acessing the database:
client.close()
'''

app = Flask(__name__)
app.secret_key = 'BLOOM' #FOR CSRF if we get to it

#Later add codes for these to other routes.

#Eventually change root to login page?
@app.route("/")
def home():
    return render_template("home.html")

@app.route("/about")
def about():
    return render_template("about.html")

"""
@app.route("/contact", methods=["GET", "POST"])
def contact():
    form = ContactForm()
    success = False

    if form.validate_on_submit():
        #Processing the form data here (ex: send email?)
        success = True

    return render_template("contact.html", form=form, success=success)

SIGNUP
@app.route("/signup")
def signup():
    return render_template("signup.html")

LOGIN
@app.route("/login")
def login():
    return render_template("login.html")
"""

#SETTINGS
@app.route("/settings", methods=['GET', 'POST'])
def settings():
    if request.method == 'POST':
        #After implementing Mongo.
        """
        username = request.form.get('username')
        email = request.form.get('email')
        notifications = request.form.get('notifications') == 'on'
        period_tracking = request.form.get('period') == 'on'
        current = request.form.get('current_password')

        new = request.form.get('new_password')
        confirm = request.form.get('confirm_password')

        # Replace this with your actual password check logic
        stored_password = "old_password"  # Example only

        if current != stored_password:
            flash("Current password is incorrect.")
        elif new != confirm:
            flash("New passwords do not match.")
        else:
            # Save new password to database here
            # Save to MongoDB
            update_user(username, {
            'email': email,
            'notifications': notifications,
            'period_tracking': period_tracking,
            'password': new  # or hashed version if we use hashing
            })


            flash("Password changed successfully!")
            # redirect or reload page
            return redirect(url_for('settings'))
        """
    return render_template("settings.html")

@app.route("/cycle")
def cycle():
    return render_template("cycle_tracker_page.html")

#FAQ
#@app.route("/faq")
#def faq():
#    return render_template("faq.html")


if __name__ == "__main__":
    app.run(debug=True)
