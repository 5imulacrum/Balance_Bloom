import sys 
#sys.dont_write_bytecode = True
from flask import Flask, render_template, redirect, url_for

app = Flask(__name__)

# app.secret_key = 'development key'
# app.config['SECRET_KEY']='LongAndRandomSecretKey'

#mail.init_app(app)
# from .routes import mail

@app.get("/")
def root():
     return redirect(url_for("home")) # the main page redirect to home page

@app.get("/home")
def home():
    return render_template("home.html")  # the home page send to home page

@app.route("/sign-up")
def signup():
    return render_template("sign-up.html")  # the sign up page send to sign up page

@app.route("/login")
def login():
    return ""  # the login page send to login page

@app.get("/settings")
def settings():
    return ""  # the settings page send to settings page