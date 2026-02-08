# 🧪 Test Case Generator

A beautiful web application that generates comprehensive test cases using **Groq** and **KIMI K2** APIs. Simply describe your feature or requirement, and the AI will generate detailed test cases for you.

![Powered by AI](https://img.shields.io/badge/Powered%20by-Groq%20%7C%20KIMI%20K2-blueviolet?style=for-the-badge)

## ✨ Features

- 🎯 **AI-Powered Test Case Generation** - Uses Groq's Llama 3.3 70B or KIMI K2 model
- 🤖 **Multiple AI Providers** - Choose between Groq (default) or KIMI K2
- 🔑 **Custom API Keys** - Use your own API keys for either provider
- 📝 **Comprehensive Test Coverage** - Generates positive, negative, boundary, and edge case scenarios
- 🎨 **Modern Dark UI** - Beautiful, responsive interface with dark theme
- 📊 **Statistics Dashboard** - View test case counts by priority
- 📋 **Copy & Download** - Export test cases as text or CSV
- ⚡ **Fast & Efficient** - Powered by high-speed AI inference

## 🚀 Getting Started

### Prerequisites

- Python 3.8 or higher
- Groq API key (optional - default key provided)
- KIMI API key (required only if using KIMI provider) - Get one at [platform.moonshot.cn](https://platform.moonshot.cn/)

### Installation

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the application:**
   ```bash
   python app.py
   ```

3. **Open in browser:**
   Navigate to `http://127.0.0.1:5000`

## 📖 Usage

1. **Select AI Provider:**
   - Choose **Groq** (default) - Uses Llama 3.3 70B model
   - Choose **KIMI K2** - Requires your own KIMI API key

2. **Enter API Key (if needed):**
   - Groq: Optional (uses default key if not provided)
   - KIMI: Required - [Get your API key](https://platform.moonshot.cn/)

3. **Enter your feature description** in the text area
   - Example: "A user login form with email and password validation"

4. **Click "Generate Test Cases"** or press `Ctrl + Enter`

5. **View generated test cases** with details:
   - Test Case ID
   - Test Scenario/Title
   - Pre-conditions
   - Test Steps
   - Expected Result
   - Priority (High/Medium/Low)
   - Test Type

6. **Export your test cases:**
   - Click "Copy All" to copy to clipboard
   - Click "Download CSV" to save as CSV file

## 🏗️ Project Structure

```
.
├── app.py                 # Flask backend with Groq & KIMI API integration
├── requirements.txt       # Python dependencies
├── README.md             # This file
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── css/
    │   └── style.css     # Stylesheet
    └── js/
        └── app.js        # Frontend JavaScript
```

## 🔧 Configuration

### Groq Configuration
The Groq API key can be configured in `app.py` or provided via the UI:

```python
DEFAULT_GROQ_API_KEY = "your-groq-api-key"  # Default key provided
GROQ_MODEL = "llama-3.3-70b-versatile"
```

Available models on Groq:
- `llama-3.3-70b-versatile`
- `llama-3.1-8b-instant`
- `mixtral-8x7b-32768`
- `gemma-7b-it`

### KIMI Configuration
KIMI requires your own API key. Set it in the UI or configure in `app.py`:

```python
KIMI_API_URL = "https://api.moonshot.cn/v1/chat/completions"
KIMI_MODEL = "kimi-k2-0711-preview"
```

Get your KIMI API key at: https://platform.moonshot.cn/

## 🔌 API Endpoints

### Generate Test Cases
```http
POST /api/generate
Content-Type: application/json

{
    "query": "Your feature description",
    "provider": "groq" | "kimi",
    "api_key": "your-api-key" (optional for Groq, required for KIMI)
}
```

### Get Available Providers
```http
GET /api/providers
```

### Health Check
```http
GET /api/health
```

## 🎨 UI Preview

The application features:
- **Dark theme** with gradient background
- **Provider selection** dropdown with API key input
- **Responsive design** for mobile and desktop
- **Smooth animations** and transitions
- **Card-based layout** for test cases
- **Color-coded priorities** (Red=High, Yellow=Medium, Green=Low)

## 🛠️ Technologies Used

- **Backend:** Flask, Python
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **AI APIs:** 
  - Groq API (OpenAI-compatible)
  - KIMI API (Moonshot AI)
- **Styling:** Custom CSS with CSS variables
- **Icons:** Font Awesome

## 📝 Example Output

For a query like:
> "A user registration form with email, password, and confirm password fields"

The generator will produce test cases covering:
- ✅ Valid registration with correct data
- ❌ Invalid email format
- ❌ Password mismatch
- ❌ Weak password validation
- 🔲 Empty fields submission
- 🔲 SQL injection attempts
- And more...

## 🤝 Contributing

Feel free to fork this project and submit pull requests for any improvements!

## 📄 License

This project is open source and available under the MIT License.

---

Made with ❤️ using Groq & KIMI APIs
