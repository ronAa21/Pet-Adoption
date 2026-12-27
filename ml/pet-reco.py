import os
import pandas as pd
import psycopg2
import joblib
from sklearn.neighbors import NearestNeighbors
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from dotenv import load_dotenv

load_dotenv()

db = psycopg2.connect(
    host=os.getenv('DB_HOST', 'localhost'),
    port=int(os.getenv('DB_PORT', 5432)),
    user=os.getenv('DB_USER', 'postgres'),
    password=os.getenv('DB_PASSWORD', '@postgres123'),
    dbname=os.getenv('DB_NAME', 'pet_society')
)

query = "select id, energy_score, independence_score, kid_friendly_score, space_needed_score, shedding_score FROM pets"
df = pd.read_sql(query, db)

x = df[['energy_score', 'independence_score', 'kid_friendly_score', 'space_needed_score', 'shedding_score']]

pipeline = Pipeline([
    ('Scaler', StandardScaler()),
    ("model", NearestNeighbors(metric='euclidean')),
])

pipeline.fit(x)

joblib.dump(pipeline, 'pet_society.pkl')
joblib.dump(df['id'].values, 'pet-ids.pkl')

print("Pet Recommender logic is mapped and saved, Boss!")
