"""
Test Supabase Connection Status
"""

import os
from pathlib import Path
import sys

# Add src to path
PROJECT_ROOT = Path(__file__).resolve().parents[0]
sys.path.insert(0, str(PROJECT_ROOT))

def check_env_file():
    """Check if .env file exists and has Supabase credentials"""
    env_file = PROJECT_ROOT / "frontend" / ".env"
    env_example = PROJECT_ROOT / "frontend" / ".env.example"
    
    print("=" * 60)
    print("SUPABASE CONNECTION TEST")
    print("=" * 60)
    print()
    
    if env_file.exists():
        print("✓ .env file found")
        with open(env_file) as f:
            content = f.read()
            has_url = "VITE_SUPABASE_URL=" in content
            has_key = "VITE_SUPABASE_ANON_KEY=" in content
            print(f"  - Has VITE_SUPABASE_URL: {has_url}")
            print(f"  - Has VITE_SUPABASE_ANON_KEY: {has_key}")
            return has_url and has_key
    else:
        print("✗ .env file NOT found")
        print(f"  Expected location: {env_file}")
        print()
        print("To set up Supabase:")
        print("1. Copy .env.example to .env")
        print("2. Add your Supabase credentials:")
        with open(env_example) as f:
            print(f.read())
        return False

def check_dependencies():
    """Check if required packages are installed"""
    print()
    print("-" * 60)
    print("Checking Dependencies:")
    print("-" * 60)
    
    try:
        import supabase
        print("✓ supabase package installed")
        return True
    except ImportError:
        print("✗ supabase package NOT installed")
        print("  Run: pip install supabase")
        return False

def test_connection():
    """Test Supabase connection"""
    print()
    print("-" * 60)
    print("Testing Supabase Connection:")
    print("-" * 60)
    
    env_file = PROJECT_ROOT / "frontend" / ".env"
    
    if not env_file.exists():
        print("✗ Cannot test: .env file missing")
        return False
    
    # Load env variables
    os.environ['PYTHONDOTENV'] = '1'
    import dotenv
    dotenv.load_dotenv(env_file)
    
    url = os.getenv("VITE_SUPABASE_URL")
    key = os.getenv("VITE_SUPABASE_ANON_KEY")
    
    if not url or not key:
        print("✗ Missing credentials in .env")
        return False
    
    try:
        from supabase import create_client
        
        client = create_client(url, key)
        print("✓ Supabase client created")
        
        # Try to query the assessments table
        response = client.table("assessments").select("id", count="exact").limit(1).execute()
        
        print("✓ Connected to Supabase")
        print(f"  - Assessments table: EXISTS")
        print(f"  - Records: {response.count}")
        return True
        
    except Exception as e:
        print(f"✗ Connection failed: {str(e)}")
        return False

def check_backend():
    """Check if backend can run"""
    print()
    print("-" * 60)
    print("Backend Status:")
    print("-" * 60)
    
    api_file = PROJECT_ROOT / "app" / "api.py"
    app_file = PROJECT_ROOT / "app" / "app.py"
    
    if api_file.exists() and app_file.exists():
        print("✓ Backend files present")
        print(f"  - Location: {PROJECT_ROOT / 'app'}")
        print(f"  - API: {api_file}")
        print(f"  - Runner: {app_file}")
        print()
        print("To start backend:")
        print("  cd pcd-ai-system")
        print("  python app/app.py")
        print("  (Will start on http://localhost:8000)")
        return True
    else:
        print("✗ Backend files missing")
        return False

def main():
    try:
        env_ok = check_env_file()
        deps_ok = check_dependencies()
        backend_ok = check_backend()
        
        print()
        print("=" * 60)
        print("SUMMARY:")
        print("=" * 60)
        print(f"Environment configured: {'✓' if env_ok else '✗'}")
        print(f"Dependencies installed: {'✓' if deps_ok else '✗'}")
        print(f"Backend ready: {'✓' if backend_ok else '✗'}")
        print()
        
        if not env_ok:
            print("⚠ ACTION NEEDED:")
            print("  1. Create .env file in frontend/ directory")
            print("  2. Add your Supabase credentials")
            print("  3. Run this script again")
        
        if not deps_ok:
            print("⚠ ACTION NEEDED:")
            print("  Run: pip install supabase python-dotenv")
            print("  Then run this script again")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
