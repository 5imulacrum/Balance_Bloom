from flask import Flask, render_template
#from forms import ContactForm

app = Flask(__name__)
app.secret_key = 'BLOOM' #FOR CSRF if we get to it

@app.route("/")
def home():
    return render_template("home.html")

@app.route("/about")
def about():
    return render_template("about.html")

@app.route("/cycle_tracker")
def cycle_tracker():
    return render_template("cycle_tracker_page.html")

#@app.route("/contact", methods=["GET", "POST"])
#def contact():
#    form = ContactForm()
#    success = False

#    if form.validate_on_submit():
        #Processing the form data here (ex: send email?)
#        success = True

#    return render_template("contact.html", form=form, success=success)

#SIGNUP
#@app.route("/signup")
#def signup():
#    return render_template("signup.html")

#LOGIN
#@app.route("/login")
#def login():
#    return render_template("login.html")

#SETTINGS
#@app.route("/settings")
#def settings():
#    return render_template("settings.html")


if __name__ == "__main__":
    app.run(debug=True)
