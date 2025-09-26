from flask import Flask, render_template, request, redirect, url_for, flash
#from forms import ContactForm

app = Flask(__name__)
app.secret_key = 'BLOOM' #FOR CSRF if we get to it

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
            users_collection.update_one(
                {'username': username},
                {'$set': {
                    'email': email,
                    'notifications': notifications,
                    'period_tracking': period_tracking,
                    'password': password
                }},
            upsert=True
            )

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
