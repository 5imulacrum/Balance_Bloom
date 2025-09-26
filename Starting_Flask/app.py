<<<<<<< Updated upstream
from flask import Flask, render_template
from forms import ContactForm
=======
from flask import Flask, render_template, request, redirect, url_for, flash
from helpers.user_helpers import create_user, get_user, update_user, delete_user
from dotenv import load_dotenv 
#from forms import ContactForm
#To set up Mongo connection
from pymongo import MongoClient
import os

uri = os.environ.get("uri", "CONNECTION_STRING")
client = MongoClient(uri)# MongoDB Atlas URI


#db = client['my_flask_app']
#users_collection = db['users']

>>>>>>> Stashed changes

app = Flask(__name__)
app.secret_key = 'BLOOM' #FOR CSRF if we get to it

@app.route("/")
def home():
    return render_template("home.html")

@app.route("/about")
def about():
    return render_template("about.html")

@app.route("/contact", methods=["GET", "POST"])
def contact():
    form = ContactForm()
    success = False

    if form.validate_on_submit():
        #Processing the form data here (ex: send email?)
        success = True

    return render_template("contact.html", form=form, success=success)

#SIGNUP
@app.route("/signup")
def about():
    return render_template("signup.html")

#LOGIN
@app.route("/login")
def about():
    return render_template("login.html")

#SETTINGS
@app.route("/settings")
def about():
    return render_template("settings.html")

#FAQ
@app.route("/faq")
def about():
    return render_template("faq.html")


if __name__ == "__main__":
    app.run(debug=True)
