import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
import joblib
import os

def create_model():
    # Generate a synthetic "FedCycle" open-source dataset for general model
    np.random.seed(42)
    n_samples = 500

    # Menstrual Features
    cycle_length = np.random.normal(28, 3, n_samples).astype(int)
    bleeding_duration = np.random.randint(3, 8, n_samples)
    flow_intensity = np.random.randint(1, 6, n_samples)

    # Psycho-Social Features
    stress_score = np.random.randint(1, 11, n_samples)
    social_interaction = np.random.choice(['low', 'med', 'high'], n_samples)
    mood_sentiment = np.random.randint(1, 11, n_samples)

    # Irregularity Flag: Standard Deviation > 2 days
    # For mock data, we determine if individual prediction had variance, simplified here:
    irregularity = (np.abs(cycle_length - 28) > 2).astype(int)

    # Targets
    next_cycle_length = cycle_length + np.random.randint(-2, 3, n_samples)
    impact_score = stress_score + (10 - mood_sentiment) + irregularity * 5
    impact_category = (impact_score > 12).astype(int)

    data = pd.DataFrame({
        'cycle_length': cycle_length,
        'bleeding_duration': bleeding_duration,
        'flow_intensity': flow_intensity,
        'stress_score': stress_score,
        'social_interaction': social_interaction,
        'mood_sentiment': mood_sentiment,
        'irregularity': irregularity,
        'next_cycle_length': next_cycle_length,
        'impact_category': impact_category
    })

    le = LabelEncoder()
    data['social_interaction_encoded'] = le.fit_transform(data['social_interaction'])

    features = ['cycle_length', 'bleeding_duration', 'flow_intensity', 'stress_score', 'social_interaction_encoded', 'mood_sentiment', 'irregularity']
    X = data[features]
    y_reg = data['next_cycle_length']
    y_clf = data['impact_category']

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    regressor = RandomForestRegressor(n_estimators=100, warm_start=True, random_state=42)
    regressor.fit(X_scaled, y_reg)

    classifier = RandomForestClassifier(n_estimators=100, warm_start=True, random_state=42)
    classifier.fit(X_scaled, y_clf)

    models_dir = os.path.dirname(os.path.abspath(__file__))
    joblib.dump(regressor, os.path.join(models_dir, 'regressor.pkl'))
    joblib.dump(classifier, os.path.join(models_dir, 'classifier.pkl'))
    joblib.dump(scaler, os.path.join(models_dir, 'scaler.pkl'))
    joblib.dump(le, os.path.join(models_dir, 'label_encoder.pkl'))
    
    # Also save the original feature names so we know how to pair importance
    joblib.dump(features, os.path.join(models_dir, 'features.pkl'))

    print("General models trained and saved successfully.")

if __name__ == "__main__":
    create_model()
