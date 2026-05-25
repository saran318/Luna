document.addEventListener('DOMContentLoaded', () => {
    // Check authentication – redirect to login if no session
    const session = localStorage.getItem('luna_session');
    if (!session) {
        window.location.href = '/index.html';
        return;
    }

    // Mood selector logic
    const moodBtns = document.querySelectorAll('.mood-btn');
    moodBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const mood = btn.dataset.mood;
            localStorage.setItem('luna_current_mood', mood);
            window.location.href = 'chat.html';
        });
    });

    // Logout logic – matches id="logoutBtn" used in dashboard/tracker/chat HTML
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('luna_session');
            window.location.href = '/index.html';
        });
    }
});

// Global toast helper
function showToast(msg, isError = false) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast show ' + (isError ? 'error' : 'success');
    setTimeout(() => { t.className = 'toast'; }, 3000);
}

