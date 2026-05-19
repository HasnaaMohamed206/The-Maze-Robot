import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

q_table = np.load("q_table.npy")

@app.route("/predict", methods=["POST"])
def predict():
    data = request.json
    row, col = data["state"]

    action = int(np.argmax(q_table[row, col]))

    return jsonify({"action": action})

if __name__ == "__main__":
    app.run(debug=True)