import os
import pandas as pd
import psycopg2
import joblib
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from dotenv import load_dotenv

load_dotenv()

def init_models():
    """Generate ML models if they don't exist"""
    if os.path.exists('pet_society.pkl') and os.path.exists('pet-ids.pkl'):
        print("✅ Models already exist, skipping generation")
        return
    
    print("🔄 Generating ML models...")
    
    # Connect to database
    db_url = os.getenv('DB_URL')
    db_host = os.getenv('DB_HOST', 'localhost')

    if db_url:
        db = psycopg2.connect(db_url)
    elif db_host != 'localhost':
        db = psycopg2.connect(
            host=db_host,
            user=os.getenv('DB_USER'),
            password=os.getenv('DB_PASSWORD'),
            dbname=os.getenv('DB_NAME'),
            port=int(os.getenv('DB_PORT', 5432)),
            sslmode='require'
        )
    else:
        db = psycopg2.connect(
            host="localhost",
            port=int(os.getenv('DB_PORT', 5432)),
            user=os.getenv('DB_USER', 'postgres'),
            password=os.getenv('DB_PASSWORD', '@postgres123'),
            dbname=os.getenv('DB_NAME', 'pet_society')
        )
    
    # Fetch pet data (only 4 features available in cloud DB)
    query = "SELECT id, energy_score, independence_score, kid_friendly_score, space_needed_score FROM pets"
    df = pd.read_sql(query, db)
    db.close()
    
    # Train model with 4 features
    x = df[['energy_score', 'independence_score', 'kid_friendly_score', 'space_needed_score']]
    
    pipeline = Pipeline([
        ('Scaler', StandardScaler()),
        ("model", NearestNeighbors(metric='euclidean')),
    ])
    
    pipeline.fit(x)
    
    # Save models
    joblib.dump(pipeline, 'pet_society.pkl')
    joblib.dump(df['id'].values, 'pet-ids.pkl')
    
    print("✅ Models generated successfully!")

if __name__ == "__main__":
    init_models()
