const API_BASE = "/api";

function showToast(message, isError = false) {
    let toast = document.getElementById('toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.className = `toast ${isError ? 'error' : 'success'} show`;
    setTimeout(() => {
        toast.className = 'toast hidden';
    }, 3000);
}

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const googleLoginBtn = document.getElementById('google-login');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = loginForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Signing in...';
            btn.disabled = true;

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            try {
                const response = await fetch(`${API_BASE}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                
                const data = await response.json();
                
                btn.innerHTML = originalText;
                btn.disabled = false;

                if (response.ok) {
                    localStorage.setItem('luna_session', JSON.stringify(data.session));
                    window.location.href = 'dashboard.html';
                } else {
                    showToast(data.detail || "Login failed", true);
                }
            } catch (error) {
                console.error("Login error:", error);
                btn.innerHTML = originalText;
                btn.disabled = false;
                showToast("Network error. Is the backend running?", true);
            }
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = signupForm.querySelector('button[type="submit"]');
            const originalText = btn.innerHTML;
            btn.innerHTML = 'Creating...';
            btn.disabled = true;

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            
            try {
                const response = await fetch(`${API_BASE}/auth/signup`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                
                const data = await response.json();
                
                btn.innerHTML = originalText;
                btn.disabled = false;

                if (response.ok) {
                    showToast("Account created! Please log in.");
                    setTimeout(() => window.location.href = 'index.html', 2000);
                } else {
                    showToast(data.detail || "Signup failed", true);
                }
            } catch (error) {
                console.error("Signup error:", error);
                btn.innerHTML = originalText;
                btn.disabled = false;
                showToast("Network error. Is the backend running?", true);
            }
        });
    }
    
    if (googleLoginBtn) {
        googleLoginBtn.addEventListener('click', () => {
            showToast("Google Login requires Supabase backend configuration to be completed first.", true);
        });
    }
});
