import sys
import json
import os
import pandas as pd
import numpy as np
import joblib
import base64

def default_response():
    return {
        "expected_days": 28,
        "confidence": 50,
        "irregularity_detection": "Insufficient data",
        "impact_category": 0,
        "feature_importances": {},
        "psycho_social": {
            "mood": 8, "energy": 8, "stress": 5, "pain": 2, "well_being_score": 8.0, 
            "insight": "Not enough data to form deep insights."
        }
    }

def process_data(records):
    if not records or len(records) == 0:
        return default_response()

    models_dir = os.path.dirname(os.path.abspath(__file__))
    try:
        regressor = joblib.load(os.path.join(models_dir, 'regressor.pkl'))
        classifier = joblib.load(os.path.join(models_dir, 'classifier.pkl'))
        scaler = joblib.load(os.path.join(models_dir, 'scaler.pkl'))
        le = joblib.load(os.path.join(models_dir, 'label_encoder.pkl'))
        feature_names = joblib.load(os.path.join(models_dir, 'features.pkl'))
    except Exception as e:
        return {"error": f"Model loading failed: {str(e)}"}

    # Process input data
    # Expected fields: cycle_length, bleeding_duration, flow_intensity, stress_score, social_interaction, mood_score
    df_data = []
    cycles = []
    pain_score = 0
    energy_score = 8

    for r in records:
        cycle_len = int(r.get('cycle_length') or 28)
        cycles.append(cycle_len)
        
        b_dur = int(r.get('bleeding_duration') or 5)
        f_int = int(r.get('flow_intensity') or 3)
        stress = int(r.get('stress_score') or 5)
        soc = r.get('social_interaction') or 'med'
        if soc not in ['low', 'med', 'high']:
            soc = 'med'
        
        mood = int(r.get('mood_score') or 5)
        
        # simple parsing of symptoms
        symp = r.get('symptoms', [])
        if isinstance(symp, str):
            try:
                symp = json.loads(symp)
            except Exception:
                symp = []
        for s in symp:
            sl = str(s).lower()
            if "pain" in sl or "cramp" in sl: pain_score += 1
            if "fatigue" in sl or "tired" in sl: energy_score -= 0.5
            
        df_data.append({
            'cycle_length': cycle_len,
            'bleeding_duration': b_dur,
            'flow_intensity': f_int,
            'stress_score': stress,
            'social_interaction': soc,
            'mood_sentiment': mood
        })

    pain_score = min(10, pain_score)
    energy_score = max(0, min(10, energy_score))

    df = pd.DataFrame(df_data)
    
    # Calculate irregularity for all history
    df['irregularity'] = (np.abs(df['cycle_length'] - 28) > 2).astype(int)

    # Transform
    try:
        df['social_interaction_encoded'] = le.transform(df['social_interaction'])
    except ValueError:
        # User might have unseen label, fallback:
        df['social_interaction_encoded'] = 1 # 'med'
        
    X = df[feature_names]

    # --- Phase 3: Incremental Learning ---
    # We create pseudo labels for training the models based on project's rules
    if len(df) > 1:
        # simple pseudo labels
        y_reg_pseudo = df['cycle_length'].shift(-1).fillna(28).astype(int)
        y_clf_pseudo = ((df['stress_score'] + (10 - df['mood_sentiment']) + df['irregularity'] * 5) > 12).astype(int)
        
        # Update models for THIS session only (Privacy-Preserving Local Update)
        X_scaled_all = scaler.transform(X)
        regressor.n_estimators += min(10, len(X))
        classifier.n_estimators += min(10, len(X))
        
        regressor.fit(X_scaled_all, y_reg_pseudo)
        
        # Classifier needs all classes if we fit, to avoid errors, we check if both classes exist or just skip classifier update if homogeneous
        if len(np.unique(y_clf_pseudo)) > 1:
            classifier.fit(X_scaled_all, y_clf_pseudo)
            
    # Predict on latest record
    latest_X = X.iloc[[-1]]
    latest_scaled = scaler.transform(latest_X)
    
    predicted_days = regressor.predict(latest_scaled)[0]
    impact_class = classifier.predict(latest_scaled)[0] # 0 or 1
    
    # Feature importances matrix
    importances = classifier.feature_importances_
    importance_dict = {feat: float(imp) for feat, imp in zip(feature_names, importances)}

    # UI fields
    variation = max(cycles) - min(cycles) if cycles else 0
    confidence = max(20, min(99, 100 - (variation * 4)))
    
    if variation <= 5:
        irregularity_str = "Regular cycle"
    else:
        irregularity_str = f"Irregular cycle (±{variation} days variation)"

    wb_score = (int(df['mood_sentiment'].iloc[-1]) + energy_score + (10 - int(df['stress_score'].iloc[-1])) + (10 - pain_score)) / 4
    wb_score = round(max(0, min(10, wb_score)), 1)
    
    insight = "Your cycle rhythm and well-being appear stable."
    if impact_class == 1:
        insight = "High impact detected on your mental health. Consider reducing stress or reaching out for support."
    elif df['stress_score'].iloc[-1] >= 7:
        insight = "High stress levels observed. This might cause future irregularities."

    return {
        "expected_days": int(round(predicted_days)),
        "confidence": confidence,
        "irregularity_detection": irregularity_str,
        "impact_category": int(impact_class),
        "feature_importances": importance_dict,
        "psycho_social": {
            "mood": int(df['mood_sentiment'].iloc[-1]),
            "energy": round(energy_score, 1),
            "stress": int(df['stress_score'].iloc[-1]),
            "pain": round(pain_score, 1),
            "well_being_score": wb_score,
            "insight": insight
        }
    }

if __name__ == "__main__":
    if len(sys.argv) > 1:
        try:
            raw = sys.argv[1]
            try:
                decoded = base64.b64decode(raw).decode('utf-8')
                data = json.loads(decoded)
            except Exception:
                data = json.loads(raw)
            result = process_data(data)
            print(json.dumps(result))
        except Exception as e:
            print(json.dumps({"error": str(e)}))
    else:
        print(json.dumps(default_response()))
