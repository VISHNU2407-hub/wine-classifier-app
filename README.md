# Wine Class Classifier

Web app built with FastAPI and plain HTML, CSS, and JavaScript that predicts wine cultivar **Class `0`, `1`, or `2`** from 13 chemical features.

- **Model:** `wine_model.joblib` (`KNeighborsClassifier` + `StandardScaler`, 13 features in saved column order)
- **Python:** `3.13`

## How to Run
```bash
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8003
```
Open `http://127.0.0.1:8003` in your browser.
