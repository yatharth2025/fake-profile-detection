from flask import Flask, request, jsonify
from flask_cors import CORS
import random
import os

# Imports for ML
try:
    import joblib
    import numpy as np
    ML_LIBRARIES_INSTALLED = True
except ImportError:
    ML_LIBRARIES_INSTALLED = False

app = Flask(__name__)
# Enable CORS so the HTML frontend can communicate with this API
CORS(app)

# Attempt to load the trained Machine Learning model
MODEL_PATH = 'model.pkl'
MODEL = None

if ML_LIBRARIES_INSTALLED and os.path.exists(MODEL_PATH):
    try:
        MODEL = joblib.load(MODEL_PATH)
        print(f"[SUCCESS] Loaded ML model from {MODEL_PATH}")
    except Exception as e:
        print(f"[ERROR] Failed to load ML model: {e}")
else:
    if not ML_LIBRARIES_INSTALLED:
        print("[WARNING] 'joblib' or 'numpy' not installed. Running in Mock API Mode.")
    else:
        print(f"[WARNING] '{MODEL_PATH}' not found. Running in Mock API Mode.")

@app.route('/api/predict', methods=['POST'])
def predict():
    """
    API endpoint that receives profile data and returns a prediction.
    """
    try:
        data = request.json
        
        followers = int(data.get('followers', 0))
        following = int(data.get('following', 0))
        posts = int(data.get('posts', 0))
        bio_length = int(data.get('bio_length', 0))
        
        # Calculate features (Feature Engineering)
        ratio = round(followers / following, 2) if following > 0 else 0
        
        if MODEL is not None:
            # === TRUE MACHINE LEARNING LOGIC ===
            # Ensure the feature order matches EXACTLY how you trained your model.
            # Model trained on: [followers, following, posts, bio_length]
            features = np.array([[followers, following, posts, bio_length]])
            
            # Predict probability (Assumes binary classification where class 1 is 'Fake')
            # predict_proba returns something like [[0.15, 0.85]]
            probabilities = MODEL.predict_proba(features)[0]
            
            # Use the probability of the 'Fake' class
            fake_prob = probabilities[1] * 100.0  
            real_prob = probabilities[0] * 100.0
            
            is_fake = bool(fake_prob > 50.0) # Threshold for fake
            
        else:
            # === FALLBACK MOCK LOGIC ===
            is_fake = False
            fake_prob = 0.0
            
            if followers < 50 and following > 1000:
                is_fake = True
                fake_prob = random.uniform(85.0, 95.0)
            elif posts == 0 and following > 100:
                is_fake = True
                fake_prob = random.uniform(90.0, 98.0)
            else:
                is_fake = random.choice([True, False])
                if is_fake:
                    fake_prob = random.uniform(70.0, 90.0)
                else:
                    fake_prob = random.uniform(5.0, 35.0)
                    
            real_prob = 100.0 - fake_prob
            
        response = { 
            "status": "success",
            "prediction": {
                "is_fake": is_fake,
                "fake_probability": round(fake_prob, 1),
                "real_probability": round(real_prob, 1),
                "follower_ratio": ratio,
                "activity_level": "Low" if posts == 0 else "Typical",
                "using_real_model": MODEL is not None
            }
        }
        
        return jsonify(response), 200

    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 400

if __name__ == '__main__':
    print("Starting ML Backend Server on http://127.0.0.1:5000")
    app.run(debug=True, port=5000)
