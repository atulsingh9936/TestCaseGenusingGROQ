/**
 * Test Case Generator - Frontend JavaScript
 * Supports Groq and KIMI K2 providers
 */

// DOM Elements
const queryInput = document.getElementById('query-input');
const generateBtn = document.getElementById('generate-btn');
const clearBtn = document.getElementById('clear-btn');
const loadingSection = document.getElementById('loading-section');
const errorSection = document.getElementById('error-section');
const errorMessage = document.getElementById('error-message');
const resultsSection = document.getElementById('results-section');
const testCasesContainer = document.getElementById('test-cases-container');
const copyBtn = document.getElementById('copy-btn');
const downloadBtn = document.getElementById('download-btn');
const newBtn = document.getElementById('new-btn');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toast-message');

// Provider Elements
const providerSelect = document.getElementById('provider-select');
const apiKeySection = document.getElementById('api-key-section');
const apiKeyInput = document.getElementById('api-key-input');
const apiKeyLink = document.getElementById('api-key-link');
const providerInfo = document.getElementById('provider-info');
const loadingProvider = document.getElementById('loading-provider');
const providerBadgeResult = document.getElementById('provider-badge-result');

// Stats Elements
const totalCountEl = document.getElementById('total-count');
const highCountEl = document.getElementById('high-count');
const mediumCountEl = document.getElementById('medium-count');
const lowCountEl = document.getElementById('low-count');

// Current test cases data
let currentTestCases = [];

// Provider configuration
const PROVIDER_CONFIG = {
    groq: {
        name: 'Groq',
        model: 'Llama 3.3 70B',
        requiresApiKey: false,
        apiKeyUrl: 'https://console.groq.com/',
        description: 'Fast inference with Llama 3.3 70B'
    },
    kimi: {
        name: 'KIMI',
        model: 'KIMI K2',
        requiresApiKey: true,
        apiKeyUrl: 'https://platform.moonshot.cn/',
        description: 'Advanced reasoning with KIMI K2'
    }
};

// Event Listeners
generateBtn.addEventListener('click', handleGenerate);
clearBtn.addEventListener('click', handleClear);
copyBtn.addEventListener('click', handleCopy);
downloadBtn.addEventListener('click', handleDownload);
newBtn.addEventListener('click', handleNewQuery);
providerSelect.addEventListener('change', handleProviderChange);

queryInput.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'Enter') {
        handleGenerate();
    }
});

/**
 * Handle provider selection change
 */
function handleProviderChange() {
    const provider = providerSelect.value;
    const config = PROVIDER_CONFIG[provider];
    
    // Update API key section visibility
    if (config.requiresApiKey) {
        apiKeySection.classList.add('required');
        apiKeyInput.placeholder = `Enter your ${config.name} API key (required)`;
        providerInfo.innerHTML = '<i class="fas fa-exclamation-circle"></i> API key required';
        providerInfo.classList.add('warning');
    } else {
        apiKeySection.classList.remove('required');
        apiKeyInput.placeholder = `Enter your ${config.name} API key (optional)`;
        providerInfo.innerHTML = '<i class="fas fa-info-circle"></i> Uses default API key if not provided';
        providerInfo.classList.remove('warning');
    }
    
    // Update API key link
    apiKeyLink.href = config.apiKeyUrl;
    apiKeyLink.textContent = `Get ${config.name} API key →`;
}

/**
 * Handle generate button click
 */
async function handleGenerate() {
    const query = queryInput.value.trim();
    const provider = providerSelect.value;
    const apiKey = apiKeyInput.value.trim();
    const config = PROVIDER_CONFIG[provider];
    
    if (!query) {
        showError('Please enter a feature description or query.');
        return;
    }
    
    // Validate API key for providers that require it
    if (config.requiresApiKey && !apiKey) {
        showError(`${config.name} requires an API key. Please enter your API key.`);
        apiKeyInput.focus();
        return;
    }
    
    // Show loading
    showLoading(config.name);
    hideError();
    hideResults();
    
    try {
        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ 
                query, 
                provider,
                api_key: apiKey || null
            })
        });
        
        const data = await response.json();
        
        if (!data.success) {
            throw new Error(data.error || 'Failed to generate test cases');
        }
        
        currentTestCases = data.test_cases || [];
        
        // Update provider badge in results
        const usedProvider = data.provider || provider;
        const usedConfig = PROVIDER_CONFIG[usedProvider] || config;
        updateProviderBadge(usedConfig.name);
        
        if (currentTestCases && currentTestCases.length > 0) {
            displayTestCases(currentTestCases);
        } else {
            // Display raw response if JSON parsing failed
            displayRawOutput(data.raw);
        }
        
        showResults();
        
    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

/**
 * Update provider badge in results
 */
function updateProviderBadge(providerName) {
    providerBadgeResult.innerHTML = `
        <i class="fas fa-robot"></i>
        <span>Generated by ${providerName}</span>
    `;
}

/**
 * Handle clear button click
 */
function handleClear() {
    queryInput.value = '';
    apiKeyInput.value = '';
    queryInput.focus();
    hideError();
    hideResults();
    currentTestCases = [];
}

/**
 * Handle new query button click
 */
function handleNewQuery() {
    hideResults();
    queryInput.value = '';
    queryInput.focus();
    currentTestCases = [];
}

/**
 * Handle copy button click
 */
function handleCopy() {
    let textToCopy = '';
    
    if (currentTestCases && currentTestCases.length > 0) {
        textToCopy = formatTestCasesAsText(currentTestCases);
    } else {
        textToCopy = document.querySelector('.raw-output')?.textContent || '';
    }
    
    navigator.clipboard.writeText(textToCopy).then(() => {
        showToast('Copied to clipboard!');
    }).catch(() => {
        showToast('Failed to copy', true);
    });
}

/**
 * Handle download button click
 */
function handleDownload() {
    if (!currentTestCases || currentTestCases.length === 0) {
        showToast('No test cases to download', true);
        return;
    }
    
    const csv = convertToCSV(currentTestCases);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `test-cases-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    showToast('Downloaded successfully!');
}

/**
 * Display test cases in the UI
 */
function displayTestCases(testCases) {
    testCasesContainer.innerHTML = '';
    
    // Update stats
    updateStats(testCases);
    
    testCases.forEach((tc, index) => {
        const card = createTestCaseCard(tc, index + 1);
        testCasesContainer.appendChild(card);
    });
}

/**
 * Create a test case card element
 */
function createTestCaseCard(testCase, index) {
    const card = document.createElement('div');
    card.className = 'test-case-card';
    
    const tcId = testCase['Test Case ID'] || testCase['test_case_id'] || testCase['id'] || `TC${String(index).padStart(3, '0')}`;
    const title = testCase['Test Scenario/Title'] || testCase['title'] || testCase['scenario'] || 'Untitled Test Case';
    const priority = testCase['Priority'] || testCase['priority'] || 'Medium';
    const type = testCase['Test Type'] || testCase['type'] || 'Functional';
    const preconditions = testCase['Pre-conditions'] || testCase['preconditions'] || testCase['pre_conditions'] || 'None';
    const steps = testCase['Test Steps'] || testCase['steps'] || testCase['test_steps'] || [];
    const expectedResult = testCase['Expected Result'] || testCase['expected_result'] || testCase['expected'] || 'N/A';
    
    const priorityClass = priority.toLowerCase();
    
    // Format steps
    let stepsHtml = '';
    if (Array.isArray(steps)) {
        stepsHtml = `<ol>${steps.map(step => `<li>${step}</li>`).join('')}</ol>`;
    } else if (typeof steps === 'string') {
        stepsHtml = `<p>${steps}</p>`;
    } else {
        stepsHtml = '<p>N/A</p>';
    }
    
    card.innerHTML = `
        <div class="test-case-header">
            <span class="test-case-id">${tcId}</span>
            <div class="test-case-badges">
                <span class="badge-priority ${priorityClass}">${priority}</span>
                <span class="badge-type">${type}</span>
            </div>
        </div>
        <div class="test-case-body">
            <h3 class="test-case-title">${title}</h3>
            
            <div class="test-case-field">
                <label><i class="fas fa-clipboard-list"></i> Pre-conditions</label>
                <p>${preconditions}</p>
            </div>
            
            <div class="test-case-field">
                <label><i class="fas fa-list-ol"></i> Test Steps</label>
                ${stepsHtml}
            </div>
            
            <div class="test-case-field">
                <label><i class="fas fa-check-double"></i> Expected Result</label>
                <p>${expectedResult}</p>
            </div>
        </div>
    `;
    
    return card;
}

/**
 * Display raw output when JSON parsing fails
 */
function displayRawOutput(rawText) {
    testCasesContainer.innerHTML = '';
    
    // Hide stats for raw output
    document.getElementById('stats-bar').style.display = 'none';
    
    const rawDiv = document.createElement('div');
    rawDiv.className = 'raw-output';
    rawDiv.textContent = rawText;
    testCasesContainer.appendChild(rawDiv);
}

/**
 * Update statistics
 */
function updateStats(testCases) {
    const total = testCases.length;
    const high = testCases.filter(tc => 
        (tc['Priority'] || tc['priority'] || '').toLowerCase() === 'high'
    ).length;
    const medium = testCases.filter(tc => 
        (tc['Priority'] || tc['priority'] || '').toLowerCase() === 'medium'
    ).length;
    const low = testCases.filter(tc => 
        (tc['Priority'] || tc['priority'] || '').toLowerCase() === 'low'
    ).length;
    
    totalCountEl.textContent = total;
    highCountEl.textContent = high;
    mediumCountEl.textContent = medium;
    lowCountEl.textContent = low;
    
    document.getElementById('stats-bar').style.display = 'grid';
}

/**
 * Format test cases as plain text
 */
function formatTestCasesAsText(testCases) {
    return testCases.map((tc, index) => {
        const tcId = tc['Test Case ID'] || tc['test_case_id'] || tc['id'] || `TC${String(index + 1).padStart(3, '0')}`;
        const title = tc['Test Scenario/Title'] || tc['title'] || tc['scenario'] || 'Untitled';
        const priority = tc['Priority'] || tc['priority'] || 'Medium';
        const type = tc['Test Type'] || tc['type'] || 'Functional';
        const preconditions = tc['Pre-conditions'] || tc['preconditions'] || 'None';
        const steps = tc['Test Steps'] || tc['steps'] || [];
        const expectedResult = tc['Expected Result'] || tc['expected_result'] || 'N/A';
        
        let stepsText = '';
        if (Array.isArray(steps)) {
            stepsText = steps.map((s, i) => `${i + 1}. ${s}`).join('\n');
        } else {
            stepsText = steps;
        }
        
        return `
========================================
${tcId}: ${title}
========================================
Priority: ${priority}
Type: ${type}
Pre-conditions: ${preconditions}

Test Steps:
${stepsText}

Expected Result:
${expectedResult}
`;
    }).join('\n');
}

/**
 * Convert test cases to CSV format
 */
function convertToCSV(testCases) {
    const headers = ['Test Case ID', 'Test Scenario/Title', 'Priority', 'Test Type', 'Pre-conditions', 'Test Steps', 'Expected Result'];
    
    const rows = testCases.map(tc => {
        const tcId = tc['Test Case ID'] || tc['test_case_id'] || tc['id'] || '';
        const title = tc['Test Scenario/Title'] || tc['title'] || tc['scenario'] || '';
        const priority = tc['Priority'] || tc['priority'] || '';
        const type = tc['Test Type'] || tc['type'] || '';
        const preconditions = tc['Pre-conditions'] || tc['preconditions'] || '';
        const steps = tc['Test Steps'] || tc['steps'] || '';
        const expectedResult = tc['Expected Result'] || tc['expected_result'] || '';
        
        // Format steps for CSV
        let stepsFormatted = '';
        if (Array.isArray(steps)) {
            stepsFormatted = steps.join(' | ');
        } else {
            stepsFormatted = steps;
        }
        
        // Escape quotes and wrap in quotes if needed
        const escape = (str) => {
            if (str === null || str === undefined) return '';
            str = String(str);
            if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
        };
        
        return [tcId, title, priority, type, preconditions, stepsFormatted, expectedResult].map(escape).join(',');
    });
    
    return [headers.join(','), ...rows].join('\n');
}

/**
 * Show loading state
 */
function showLoading(providerName) {
    loadingSection.classList.remove('hidden');
    loadingProvider.textContent = `Using ${providerName}`;
    generateBtn.disabled = true;
    generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
}

/**
 * Hide loading state
 */
function hideLoading() {
    loadingSection.classList.add('hidden');
    generateBtn.disabled = false;
    generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Test Cases';
}

/**
 * Show error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorSection.classList.remove('hidden');
}

/**
 * Hide error message
 */
function hideError() {
    errorSection.classList.add('hidden');
}

/**
 * Show results section
 */
function showResults() {
    resultsSection.classList.remove('hidden');
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

/**
 * Hide results section
 */
function hideResults() {
    resultsSection.classList.add('hidden');
}

/**
 * Show toast notification
 */
function showToast(message, isError = false) {
    toastMessage.textContent = message;
    toast.querySelector('i').className = isError ? 'fas fa-circle-exclamation' : 'fas fa-check-circle';
    toast.style.background = isError ? 'var(--error-color)' : 'var(--success-color)';
    
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Initialize
queryInput.focus();
handleProviderChange(); // Set initial state
