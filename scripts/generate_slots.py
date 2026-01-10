#!/usr/bin/env python3
import mysql.connector
from datetime import datetime, timedelta
import os

# Configuration MySQL
config = {
    'host': os.getenv('DB_HOST', 'localhost'),
    'user': os.getenv('DB_USER', 'root'),
    'password': os.getenv('DB_PASSWORD', ''),
    'database': os.getenv('DB_NAME', 'high_level_business'),
}

# Horaires Martinique (UTC-4)
# Lundi, Mardi, Jeudi: 9h-15h
# Vendredi: 9h-12h et 15h-18h
# Créneaux de 45 minutes avec 15 minutes de pause

SLOT_DURATION = 45  # minutes
BREAK_DURATION = 15  # minutes
START_DATE = datetime(2026, 1, 2)  # Vendredi 2 janvier 2026

def get_working_hours(day_of_week):
    """Retourne les heures de travail pour un jour donné (0=lundi, 4=vendredi)"""
    if day_of_week in [0, 1, 3]:  # Lundi, Mardi, Jeudi
        return [(9, 15)]
    elif day_of_week == 4:  # Vendredi
        return [(9, 12), (15, 18)]
    else:
        return []  # Fermé

def generate_slots():
    """Génère les créneaux de rendez-vous pour 2026"""
    slots = []
    current_date = START_DATE
    
    # Générer les créneaux pour 365 jours
    for i in range(365):
        day_of_week = current_date.weekday()  # 0=lundi, 6=dimanche
        working_hours = get_working_hours(day_of_week)
        
        for start_hour, end_hour in working_hours:
            current_hour = start_hour
            
            while current_hour + SLOT_DURATION / 60 <= end_hour:
                start_time = current_date.replace(hour=current_hour, minute=0, second=0, microsecond=0)
                end_time = start_time + timedelta(minutes=SLOT_DURATION)
                
                slots.append((start_time, end_time))
                
                current_hour += (SLOT_DURATION + BREAK_DURATION) / 60
        
        current_date += timedelta(days=1)
    
    return slots

def insert_slots(slots):
    """Insère les créneaux en base de données"""
    try:
        conn = mysql.connector.connect(**config)
        cursor = conn.cursor()
        
        print(f"📅 Génération de {len(slots)} créneaux...")
        
        # Insérer par batch de 100
        for i in range(0, len(slots), 100):
            batch = slots[i:i+100]
            
            for start_time, end_time in batch:
                cursor.execute(
                    "INSERT INTO appointment_slots (start_time, end_time, is_available) VALUES (%s, %s, 1)",
                    (start_time, end_time)
                )
            
            conn.commit()
            print(f"✅ {min(i + 100, len(slots))}/{len(slots)} créneaux insérés")
        
        cursor.close()
        conn.close()
        
        print(f"\n🎉 {len(slots)} créneaux générés avec succès !")
        
    except mysql.connector.Error as err:
        print(f"❌ Erreur MySQL: {err}")

if __name__ == "__main__":
    slots = generate_slots()
    print(f"📊 Nombre total de créneaux générés: {len(slots)}")
    print(f"Premier créneau: {slots[0][0]} - {slots[0][1]}")
    print(f"Dernier créneau: {slots[-1][0]} - {slots[-1][1]}")
    
    # Insérer en base de données
    insert_slots(slots)
