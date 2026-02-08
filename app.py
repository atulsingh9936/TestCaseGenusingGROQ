"""
Test Case Generator using Groq and KIMI K2 APIs
A simple web application to generate test cases from user queries.
"""

from flask import Flask, render_template, request, jsonify
from flask_cors import CORS
import requests
import os

app = Flask(__name__)
CORS(app)

# Default API Configuration (can be overridden by user-provided keys)
# Set GROQ_API_KEY environment variable or provide via UI
DEFAULT_GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.3-70b-versatile"  # Using Llama 3.3 70B model

# KIMI API Configuration
KIMI_API_URL = "https://api.moonshot.cn/v1/chat/completions"
KIMI_MODEL = "kimi-k2-0711-preview"  # KIMI K2 model


def generate_test_cases_with_groq(query, api_key=None):
    """
    Generate test cases using Groq API.
    """
    system_prompt = """You are a professional QA engineer specializing in test case generation. 
Your task is to generate comprehensive, well-structured test cases based on the user's feature description or query.

For each test case, provide:
1. Test Case ID (e.g., TC001, TC002)
2. Test Scenario/Title
3. Pre-conditions (if any)
4. Test Steps (numbered list)
5. Expected Result
6. Priority (High/Medium/Low)
7. Test Type (Functional/Negative/Boundary/Usability/etc.)

Format your response as a structured JSON array of test cases."""

    user_prompt = f"""Generate comprehensive test cases for the following feature/requirement:

{query}

Please provide at least 5-10 test cases covering:
- Positive/Functional scenarios
- Negative scenarios  
- Boundary value scenarios
- Edge cases

Return ONLY a valid JSON array with no markdown formatting."""

    headers = {
        "Authorization": f"Bearer {api_key or DEFAULT_GROQ_API_KEY}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": GROQ_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        "temperature": 0.7,
        "max_tokens": 4000
    }

    try:
        response = requests.post(GROQ_API_URL, headers=headers, json=payload, timeout=60)
        response.raise_for_status()
        
        result = response.json()
        content = result["choices"][0]["message"]["content"]
        
        # Try to parse as JSON, if it fails return as text
        import json
        try:
            # Clean up the content (remove markdown code blocks if present)
            cleaned_content = content.strip()
            if cleaned_content.startswith("```json"):
                cleaned_content = cleaned_content[7:]
            if cleaned_content.startswith("```"):
                cleaned_content = cleaned_content[3:]
            if cleaned_content.endswith("```"):
                cleaned_content = cleaned_content[:-3]
            
            test_cases = json.loads(cleaned_content.strip())
            return {"success": True, "test_cases": test_cases, "raw": content, "provider": "groq"}
        except json.JSONDecodeError:
            # Return as formatted text if JSON parsing fails
            return {"success": True, "test_cases": None, "raw": content, "provider": "groq"}
            
    except requests.exceptions.RequestException as e:
        return {"success": False, "error": f"Groq API request failed: {str(e)}"}
    except Exception as e:
        return {"success": False, "error": f"Unexpected error: {str(e)}"}


def generate_test_cases_with_kimi(query, api_key):
    """
    Generate test cases using KIMI K2 API.
    """
    if not api_key:
        return {"success": False, "error": "KIMI API key is required"}
    
    system_prompt = """You are a professional QA engineer specializing in test case generation. 
Your task is to generate comprehensive, well-structured test cases based on the user's feature description or query.

For each test case, provide:
1. Test Case ID (e.g., TC001, TC002)
2. Test Scenario/Title
3. Pre-conditions (if any)
4. Test Steps (numbered list)
5. Expected Result
6. Priority (High/Medium/Low)
7. Test Type (Functional/Negative/Boundary/Usability/etc.)

Format your response as a structured JSON array of test cases."""

    user_prompt = f"""Generate comprehensive test cases for the following feature/requirement:

{query}

Please provide at least 5-10 test cases covering:
- Positive/Functional scenarios
- Negative scenarios  
- Boundary value scenarios
- Edge cases

Return ONLY a valid JSON array with no markdown formatting."""

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }

    payload = {
        "model": KIMI_MODEL,
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ],
        "temperature": 0.7,
        "max_tokens": 4000
    }

    try:
        response = requests.post(KIMI_API_URL, headers=headers, json=payload, timeout=60)
        response.raise_for_status()
        
        result = response.json()
        content = result["choices"][0]["message"]["content"]
        
        # Try to parse as JSON, if it fails return as text
        import json
        try:
            # Clean up the content (remove markdown code blocks if present)
            cleaned_content = content.strip()
            if cleaned_content.startswith("```json"):
                cleaned_content = cleaned_content[7:]
            if cleaned_content.startswith("```"):
                cleaned_content = cleaned_content[3:]
            if cleaned_content.endswith("```"):
                cleaned_content = cleaned_content[:-3]
            
            test_cases = json.loads(cleaned_content.strip())
            return {"success": True, "test_cases": test_cases, "raw": content, "provider": "kimi"}
        except json.JSONDecodeError:
            # Return as formatted text if JSON parsing fails
            return {"success": True, "test_cases": None, "raw": content, "provider": "kimi"}
            
    except requests.exceptions.RequestException as e:
        return {"success": False, "error": f"KIMI API request failed: {str(e)}"}
    except Exception as e:
        return {"success": False, "error": f"Unexpected error: {str(e)}"}


@app.route("/")
def index():
    """Render the main page."""
    return render_template("index.html")


@app.route("/api/generate", methods=["POST"])
def generate_test_cases():
    """API endpoint to generate test cases."""
    data = request.get_json()
    
    if not data or "query" not in data:
        return jsonify({"success": False, "error": "Query is required"}), 400
    
    query = data["query"].strip()
    if not query:
        return jsonify({"success": False, "error": "Query cannot be empty"}), 400
    
    # Get provider and API key from request
    provider = data.get("provider", "groq").lower()
    api_key = data.get("api_key", None)
    
    if provider == "kimi":
        result = generate_test_cases_with_kimi(query, api_key)
    elif provider == "groq":
        result = generate_test_cases_with_groq(query, api_key)
    else:
        return jsonify({"success": False, "error": f"Unknown provider: {provider}. Use 'groq' or 'kimi'."}), 400
    
    return jsonify(result)


@app.route("/api/providers", methods=["GET"])
def get_providers():
    """Get available AI providers."""
    return jsonify({
        "success": True,
        "providers": [
            {
                "id": "groq",
                "name": "Groq",
                "model": GROQ_MODEL,
                "requires_api_key": False,  # Has default key
                "description": "Fast inference with Llama 3.3 70B"
            },
            {
                "id": "kimi",
                "name": "KIMI",
                "model": KIMI_MODEL,
                "requires_api_key": True,
                "description": "KIMI K2 - Advanced reasoning model"
            }
        ]
    })


@app.route("/api/health", methods=["GET"])
def health_check():
    """Health check endpoint."""
    return jsonify({"status": "healthy", "service": "test-case-generator"})


if __name__ == "__main__":
    print("Starting Test Case Generator...")
    print("Supported providers: Groq, KIMI K2")
    print("Open http://127.0.0.1:5000 in your browser")
    app.run(debug=True, host="0.0.0.0", port=5000)
