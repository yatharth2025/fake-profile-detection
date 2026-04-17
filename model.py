import pandas as pd
from sklearn.ensemble import RandomForestClassifier
import joblib

# INSTRUCTIONS:
# 1. Run this file first to train and save the ML model: `python model.py`
# 2. Once model.pkl is created, you can run the Flask backend: `python app.py`

def create_model():
    print("[INFO] Generating synthetic dataset for Fake Profile Detection...")
    
    # We will create a small realistic dataset.
    # Features: followers, following, posts, bio_length
    # Target: is_fake (1 = Fake, 0 = Real)
    
    data = {
        'followers': [10, 5000, 0, 120, 400, 15, 3000, 200, 5, 800],
        'following': [1500, 300, 2000, 100, 450, 800, 400, 250, 1200, 750],
        'posts':     [0, 150, 0, 40, 85, 2, 200, 30, 0, 110],
        'bio_length':[0, 120, 0, 45, 80, 10, 150, 30, 0, 95],
        'is_fake':   [1, 0, 1, 0, 0, 1, 0, 0, 1, 0]
    }
    
    # Convert to pandas DataFrame
    df = pd.DataFrame(data)
    
    # Split features and labels
    X = df[['followers', 'following', 'posts', 'bio_length']]
    y = df['is_fake']
    
    print("[INFO] Training Random Forest Classifier...")
    # Initialize and train the Random Forest Classifier
    clf = RandomForestClassifier(n_estimators=100, random_state=42)
    clf.fit(X, y)
    
    # Save the trained model to 'model.pkl'
    filename = 'model.pkl'
    joblib.dump(clf, filename)
    print(f"[SUCCESS] Model successfully trained and saved as '{filename}'!")

if __name__ == "__main__":
    create_model()
