import requests

try:
    response = requests.post(
        "http://localhost:8000/api/auth/signup", 
        json={"email": "testapp@example.com", "password": "Password123!"}
    )
    print("Status Code:", response.status_code)
    print("Response JSON:", response.text)
except Exception as e:
    print("Error:", e)
