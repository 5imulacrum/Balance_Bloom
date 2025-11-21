from flask import Flask, render_template

app = Flask(__name__)

@app.route("/theme-test")
def theme_test():
    return render_template("testCustomization.html")

if __name__ == "__main__":
    app.run(debug=True)
