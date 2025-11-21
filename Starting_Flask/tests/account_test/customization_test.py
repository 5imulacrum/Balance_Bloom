from flask import app, render_template

@app.route("/theme-test")
def theme_test():
    return render_template("theme_test.html")
