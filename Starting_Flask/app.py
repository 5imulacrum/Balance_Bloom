from pathlib import Path
from flask import Flask, render_template, request, redirect, send_from_directory, url_for, flash
from helpers.user_helpers import create_user, get_user, update_user, delete_user
#from forms import ContactForm
#To set up Mongo connection
"""
from pymongo import MongoClient

client = MongoClient('mongodb://localhost:27017')  # or your MongoDB Atlas URI
db = client['my_flask_app']
users_collection = db['users']
"""
STARTING_FLASK = Path(__file__).resolve().parent

app = Flask(
    __name__,
    template_folder=str(STARTING_FLASK / "templates"),  # where the html files are
    static_folder=str(STARTING_FLASK / "static"), # where the css files are
    static_url_path="/static",
)
app.secret_key = 'BLOOM' #FOR CSRF if we get to it

#Later add codes for these to other routes.

#Eventually change root to login page?
@app.route("/")
def home():
    return render_template("home.html")

@app.route("/about")
def about():
    return render_template("about.html")

#SIGNUP
@app.route("/sign-up", methods=["GET", "POST"])
def signup():
    if request.method == "POST":
        return redirect(url_for("home"))
    return render_template("sign-up.html")

#LOGIN
@app.route("/login")
def login():
    return render_template("login.html")

@app.route("/img/<path:filename>")
def image(filename):
    return send_from_directory(STARTING_FLASK / "img", filename)

"""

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

#MOOD JOURNAL
@app.route("/journal")
def journal():
    return render_template("journal_entries.html")

#NEW ENTRY FOR MOOD JOURNAL PAGE
@app.route("/new-entry")
def create_new_entry():
    return render_template("journal_add_entry.html")

#FAQ
@app.route("/faq")
def faq():
    return render_template("faq.html")


if __name__ == "__main__":
    app.run(debug=True)
