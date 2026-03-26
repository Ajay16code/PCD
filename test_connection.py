"""
Test Supabase Connection - Detailed Status
"""

import os
import sys
from pathlib import Path

# Load environment
from dotenv import load_dotenv

PROJECT_ROOT = Path(__file__).resolve().parent
env_file = PROJECT_ROOT / "frontend" / ".env"
load_dotenv(env_file)

def test_supabase_connection():
    """Test actual Supabase connection"""
    print("=" * 70)
    print("SUPABASE CONNECTION TEST - DETAILED")
    print("=" * 70)
    print()
    
    # Get credentials
    url = os.getenv("VITE_SUPABASE_URL")
    key = os.getenv("VITE_SUPABASE_ANON_KEY")
    
    print(f"Project URL: {url}")
    print(f"Anon Key (first 50 chars): {key[:50]}...")
    print()
    
    try:
        from supabase import create_client
        
        # Create client
        print("[1/3] Creating Supabase client...")
        client = create_client(url, key)
        print("✓ Client created successfully")
        print()
        
        # Test connection
        print("[2/3] Testing connection to assessments table...")
        response = client.table("assessments").select("*", count="exact").limit(1).execute()
        print(f"✓ Connected successfully!")
        print(f"  - Total records in table: {response.count}")
        print()
        
        # Try inserting a test record
        print("[3/3] Testing write access (inserting test record)...")
        test_data = {
            "id": "test_" + str(int(__import__('time').time() * 1000))[-10:],
            "assessed_at": "2025-03-26T10:00:00Z",
            "patient_name": "Test Patient",
            "age": 35,
            "gender": "M",
            "height_cm": 180,
            "weight_kg": 75,
            "bmi": 23.1,
            "exercise_days": 4,
            "pcd_probability": 0.15,
            "asthma_probability": 0.25,
            "risk_level": "LOW",
            "bmi_category": "NORMAL",
            "recommendation": "Continue regular exercise",
            "key_factors": ["exercise", "bmi"]
        }
        
        result = client.table("assessments").insert(test_data).execute()
        print(f"✓ Write access OK!")
        print(f"  - Inserted test record: {test_data['id']}")
        print()
        
        print("=" * 70)
        print("STATUS: ✓ ALL SYSTEMS GO")
        print("=" * 70)
        print()
        print("Your Supabase is fully configured and operational!")
        print()
        print("Next steps:")
        print("1. Run the backend server:")
        print("   python app/app.py")
        print()
        print("2. Start frontend development:")
        print("   cd frontend")
        print("   npm run dev")
        print()
        
        return True
        
    except Exception as e:
        print(f"✗ Error: {str(e)}")
        print()
        print("Troubleshooting:")
        print("- Check your internet connection")
        print("- Verify credentials are correct")
        print("- Ensure the assessments table exists in Supabase")
        print("- Check RLS policies are configured correctly")
        return False

if __name__ == "__main__":
    success = test_supabase_connection()
    sys.exit(0 if success else 1)
