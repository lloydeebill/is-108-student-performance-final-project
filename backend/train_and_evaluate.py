import numpy as np
import pandas as pd
import json
import joblib
from sklearn.neighbors import KNeighborsClassifier
from sklearn.svm import SVC
from sklearn.neural_network import MLPClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
from preprocess import run_preprocessing_pipeline

def execute_modeling_workflow():
    """
    Fulfills Rubric V.3, V.4, & V.5: Predictive Modeling Process, Implementation, and Evaluation.
    """
    # Execute the preprocessing step to retrieve training and testing arrays
    X_train, X_test, y_train, y_test, feature_names = run_preprocessing_pipeline()
    
    # Initialize the 3 required algorithms with robust hyperparameters
    models = {
        "KNN": KNeighborsClassifier(n_neighbors=5, metric='minkowski', p=2),
        "SVM": SVC(kernel='rbf', C=1.0, probability=True, random_state=42),
        "ANN": MLPClassifier(hidden_layer_sizes=(64, 32), max_iter=500, activation='relu', solver='adam', random_state=42)
    }
    
    performance_summary = {}
    
    print("--- Starting Model Training Workflow ---")
    for name, model in models.items():
        print(f"Training Model Architecture: {name}...")
        # Fit model on scaled training arrays
        model.fit(X_train, y_train)
        
        # Test model predictions
        preds = model.predict(X_test)
        
        # Calculate Rubric V.5 Metrics
        acc = accuracy_score(y_test, preds)
        prec = precision_score(y_test, preds, zero_division=0)
        rec = recall_score(y_test, preds, zero_division=0)
        f1 = f1_score(y_test, preds, zero_division=0)
        cm = confusion_matrix(y_test, preds)
        
        performance_summary[name] = {
            "accuracy": float(acc),
            "precision": float(prec),
            "recall": float(rec),
            "f1_score": float(f1),
            "confusion_matrix": {
                "tn": int(cm[0][0]),
                "fp": int(cm[0][1]),
                "fn": int(cm[1][0]),
                "tp": int(cm[1][1])
            }
        }
        
        # Persist trained model weight files
        joblib.dump(model, f"models/{name.lower()}_model.pkl")
        print(f"✓ Saved {name} model configuration.")
        
    # Write summary stats out to a JSON file for the BI platform to display
    with open("outputs/model_metrics.json", "w") as f:
        json.dump(performance_summary, f, indent=4)
        
    print("\n=== FINAL EVALUATION METRICS COMPARISON ===")
    metrics_df = pd.DataFrame(performance_summary).T[["accuracy", "precision", "recall", "f1_score"]]
    print(metrics_df)
    print("-------------------------------------------\n")

if __name__ == "__main__":
    execute_modeling_workflow()