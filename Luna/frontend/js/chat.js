document.addEventListener('DOMContentLoaded', () => {
    const session = localStorage.getItem('luna_session');
    if (!session) {
        window.location.href = 'index.html';
        return;
    }

    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const chatBox = document.getElementById('chatBox');
    const typingIndicator = document.getElementById('typingIndicator');

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            localStorage.removeItem('luna_session');
            window.location.href = 'index.html';
        });
    }

    const API_BASE = "/api";

    // ===================== COMFORT FEATURE TRACKING =====================
    let lastComfortUsed = 'none';
    // Star jar memories stored locally
    let starJarMemories = JSON.parse(localStorage.getItem('luna_star_jar') || '[]');
    // Audio state
    let currentAudio = null;
    let currentAudioType = null;

    // ===================== CORE MESSAGING =====================
    function submitMessage() {
        const message = chatInput.value.trim();
        if (!message) return;

        appendMessage(message, 'user');
        chatInput.value = '';
        chatInput.style.height = 'auto';

        sendMessageToBackend(message);
    }

    if (sendBtn) sendBtn.addEventListener('click', submitMessage);
    if (chatInput) {
        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submitMessage();
            }
        });
        chatInput.addEventListener('input', function () {
            this.style.height = 'auto';
            this.style.height = (this.scrollHeight) + 'px';
        });
    }

    function appendMessage(text, sender) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${sender} fade-in-slide`;

        const contentDiv = document.createElement('div');
        contentDiv.className = 'message-content';
        if (sender === 'luna') {
            contentDiv.innerHTML = text;
        } else {
            contentDiv.textContent = text;
        }

        msgDiv.appendChild(contentDiv);
        chatBox.insertBefore(msgDiv, typingIndicator);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    function appendWidget(widgetEl) {
        chatBox.insertBefore(widgetEl, typingIndicator);
        chatBox.scrollTop = chatBox.scrollHeight;
    }

    async function sendMessageToBackend(message) {
        typingIndicator.style.display = 'flex';
        chatBox.scrollTop = chatBox.scrollHeight;

        try {
            const response = await fetch(`${API_BASE}/chat`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message })
            });
            const data = await response.json();

            typingIndicator.style.display = 'none';
            if (response.ok) {
                appendMessage(data.reply || "I'm here for you. 🌙", 'luna');

                // Render comfort widget if present
                if (data.comfort && data.comfort !== 'none') {
                    lastComfortUsed = data.comfort;
                    setTimeout(() => {
                        renderComfortWidget(data.comfort, data.comfort_data || {});
                    }, 600);
                }
            } else {
                appendMessage(data.detail || "I'm sorry, I'm having trouble right now. 🌙", 'luna');
            }
        } catch (error) {
            console.error(error);
            typingIndicator.style.display = 'none';
            appendMessage("I'm sorry, I'm having trouble connecting right now. Please check if the backend is running. 🌙", 'luna');
        }
    }

    // ===================== COMFORT WIDGET ROUTER =====================
    function renderComfortWidget(type, data) {
        const renderers = {
            bouquet: renderBouquet,
            affirmation: renderAffirmation,
            star_jar: renderStarJar,
            hug: renderHugBurst,
            tea: renderTeaRitual,
            breathing: renderBreathing,
            audio: renderAudio,
            stay_with_me: renderStayWithMe,
            love_letter: renderLoveLetter,
            body_care: renderBodyCare
        };

        const renderer = renderers[type];
        if (renderer) renderer(data);
    }

    // ===================== 🌸 DIGITAL BOUQUET =====================
    function renderBouquet() {
        const flowers = ['🌹', '🌷', '🌻', '🌼', '🪻', '🌺', '💐'];
        const selected = [];
        for (let i = 0; i < 7; i++) {
            selected.push(flowers[Math.floor(Math.random() * flowers.length)]);
        }

        const widget = document.createElement('div');
        widget.className = 'comfort-widget bouquet-widget';
        widget.innerHTML = `
            <div style="font-size:14px; color:var(--text-muted); margin-bottom:8px;">A little bouquet, just for you 💕</div>
            <div class="bouquet-flowers">
                ${selected.map(f => `<span class="bouquet-flower">${f}</span>`).join('')}
            </div>
            <div class="bouquet-label">Picked with care, to brighten your moment ✨</div>
        `;
        appendWidget(widget);
    }

    // ===================== 🃏 AFFIRMATION CARD =====================
    function renderAffirmation(data) {
        const fallbackAffirmations = [
            "You are doing better than you think you are.",
            "Your warmth naturally brings light to others.",
            "It's okay to rest. Productivity is not your worth.",
            "You can trust your own timing.",
            "Your sensitivity is your superpower.",
            "You are allowed to take up space just by existing."
        ];
        const text = data.text || fallbackAffirmations[Math.floor(Math.random() * fallbackAffirmations.length)];

        const widget = document.createElement('div');
        widget.className = 'comfort-widget affirmation-widget';
        widget.innerHTML = `
            <div class="affirmation-card-inner">
                <div class="affirmation-face affirmation-front">
                    🌙
                    <span class="affirmation-front-label">Tap to reveal</span>
                </div>
                <div class="affirmation-face affirmation-back">"${text}"</div>
            </div>
        `;
        widget.addEventListener('click', () => widget.classList.toggle('flipped'));
        // Auto-flip after 2 seconds
        setTimeout(() => widget.classList.add('flipped'), 2000);
        appendWidget(widget);
    }

    // ===================== ⭐ STAR JAR =====================
    function renderStarJar() {
        const widget = document.createElement('div');
        widget.className = 'comfort-widget starjar-widget';

        const existingStars = starJarMemories.map((m, i) =>
            `<span class="jar-star-item" style="animation-delay:${i * 0.15}s" title="${m}">⭐</span>`
        ).join('');

        widget.innerHTML = `
            <div style="font-size:14px; color:var(--text-muted); margin-bottom:6px;">Your Memory Star Jar ✨</div>
            <div class="star-jar-container" id="starJarLive">${existingStars}</div>
            <textarea class="starjar-input" id="starJarInput" rows="2" placeholder="Drop a tiny good thought here..."></textarea>
            <button class="starjar-btn" id="starJarAddBtn">Drop Star ⭐</button>
        `;
        appendWidget(widget);

        // Wire up the add button
        setTimeout(() => {
            const addBtn = document.getElementById('starJarAddBtn');
            const input = document.getElementById('starJarInput');
            const jar = document.getElementById('starJarLive');
            if (addBtn && input && jar) {
                addBtn.addEventListener('click', () => {
                    const val = input.value.trim();
                    if (!val) return;
                    starJarMemories.push(val);
                    localStorage.setItem('luna_star_jar', JSON.stringify(starJarMemories));
                    const star = document.createElement('span');
                    star.className = 'jar-star-item';
                    star.title = val;
                    star.textContent = '⭐';
                    star.style.animationDelay = '0s';
                    jar.appendChild(star);
                    input.value = '';
                });
            }
        }, 100);
    }

    // ===================== 🤗 HUG BURST =====================
    function renderHugBurst() {
        const overlay = document.getElementById('hugBurstOverlay');
        const particlesContainer = document.getElementById('hugParticles');
        if (!overlay) return;

        // Clear old particles
        particlesContainer.innerHTML = '';

        // Create particles (stars and petals moving inward)
        const particleEmojis = ['✨', '🌸', '⭐', '🤍', '💜', '🌙', '🪷'];
        for (let i = 0; i < 20; i++) {
            const p = document.createElement('span');
            p.className = 'hug-particle';
            p.textContent = particleEmojis[Math.floor(Math.random() * particleEmojis.length)];

            // Random positions around the edges, moving toward center
            const angle = (i / 20) * Math.PI * 2;
            const startX = 50 + Math.cos(angle) * 45;
            const startY = 50 + Math.sin(angle) * 45;
            const endX = 50 + Math.cos(angle) * 10;
            const endY = 50 + Math.sin(angle) * 10;

            p.style.left = `${startX}%`;
            p.style.top = `${startY}%`;
            p.style.animationDelay = `${Math.random() * 0.8}s`;
            p.style.setProperty('--endX', `${endX}%`);
            p.style.setProperty('--endY', `${endY}%`);

            // Move particles inward via custom animation
            p.animate([
                { left: `${startX}%`, top: `${startY}%`, opacity: 0, transform: 'scale(0.5)' },
                { left: `${(startX + endX) / 2}%`, top: `${(startY + endY) / 2}%`, opacity: 1, transform: 'scale(1.2)' },
                { left: `${endX}%`, top: `${endY}%`, opacity: 0, transform: 'scale(0.3)' }
            ], {
                duration: 3000,
                delay: Math.random() * 800,
                easing: 'ease-in-out',
                fill: 'forwards'
            });

            particlesContainer.appendChild(p);
        }

        // Show overlay
        overlay.classList.add('active');
        overlay.classList.remove('fade-out');

        // After animation completes, fade out
        setTimeout(() => {
            overlay.classList.add('fade-out');
            setTimeout(() => {
                overlay.classList.remove('active', 'fade-out');
                particlesContainer.innerHTML = '';

                // Post-hug follow-up message
                appendMessage("I'm here with you… take your time 🤍", 'luna');
                chatBox.scrollTop = chatBox.scrollHeight;
            }, 1000);
        }, 4000);
    }

    // ===================== 🫖 TEA RITUAL =====================
    function renderTeaRitual(data) {
        const teaName = data.type || 'chamomile';
        const teaReason = data.reason || 'A warm cup to soothe your body and soul.';

        const teaEmojis = {
            ginger: '🫚', chamomile: '🌼', peppermint: '🍃',
            lavender: '💜', green: '🍵', cinnamon: '✨'
        };
        const teaIcon = teaEmojis[teaName.toLowerCase()] || '🍵';

        const widget = document.createElement('div');
        widget.className = 'comfort-widget tea-widget';
        widget.innerHTML = `
            <div class="tea-cup">
                🫖
                <div class="tea-steam">
                    <div class="tea-steam-line"></div>
                    <div class="tea-steam-line"></div>
                    <div class="tea-steam-line"></div>
                </div>
            </div>
            <div class="tea-name">${teaIcon} ${teaName.charAt(0).toUpperCase() + teaName.slice(1)} Tea</div>
            <div class="tea-reason">${teaReason}</div>
        `;
        appendWidget(widget);
    }

    // ===================== 🕯️ BREATHING / CANDLE =====================
    function renderBreathing() {
        const widget = document.createElement('div');
        widget.className = 'comfort-widget breathing-widget';
        widget.innerHTML = `
            <div class="candle-container">
                <div class="candle-glow"></div>
                <div class="candle-emoji">🕯️</div>
            </div>
            <div class="breathing-guide">
                <div class="breathing-text" id="breathText">Press start when you're ready</div>
                <div class="breathing-circle" id="breathCircle">🌙</div>
                <button class="breathing-start-btn" id="breathStartBtn">Begin Breathing 🌬️</button>
            </div>
        `;
        appendWidget(widget);

        setTimeout(() => {
            const startBtn = document.getElementById('breathStartBtn');
            const textEl = document.getElementById('breathText');
            const circleEl = document.getElementById('breathCircle');
            if (!startBtn) return;

            startBtn.addEventListener('click', () => {
                startBtn.style.display = 'none';
                runBreathingCycle(textEl, circleEl, 0);
            });
        }, 100);
    }

    function runBreathingCycle(textEl, circleEl, round) {
        if (round >= 3) {
            textEl.textContent = "Beautiful. You did so well 🌙";
            circleEl.textContent = "✨";
            circleEl.style.animation = 'none';
            circleEl.style.transform = 'scale(1)';
            return;
        }

        // Breathe in (4s)
        textEl.textContent = "Breathe in slowly... 🌬️";
        circleEl.textContent = "In";
        circleEl.style.animation = 'none';
        circleEl.style.transition = 'transform 4s ease';
        circleEl.style.transform = 'scale(1.3)';

        setTimeout(() => {
            // Hold (4s)
            textEl.textContent = "Hold gently... 🤍";
            circleEl.textContent = "Hold";
        }, 4000);

        setTimeout(() => {
            // Breathe out (6s)
            textEl.textContent = "Breathe out slowly... 🌙";
            circleEl.textContent = "Out";
            circleEl.style.transition = 'transform 6s ease';
            circleEl.style.transform = 'scale(0.8)';
        }, 8000);

        setTimeout(() => {
            runBreathingCycle(textEl, circleEl, round + 1);
        }, 14000);
    }

    // ===================== 🎧 COMFORT AUDIO =====================
    const ambientSounds = {
        rain: { label: '🌧️ Rain', url: 'https://cdn.pixabay.com/audio/2022/10/30/audio_946e46753a.mp3' },
        piano: { label: '🎹 Piano', url: 'https://cdn.pixabay.com/audio/2024/11/04/audio_4956b4ece1.mp3' },
        ocean: { label: '🌊 Ocean', url: 'https://cdn.pixabay.com/audio/2024/07/23/audio_4cf1f72e04.mp3' }
    };

    function renderAudio(data) {
        const suggestion = data.suggestion || 'rain';

        const widget = document.createElement('div');
        widget.className = 'comfort-widget audio-widget';
        widget.innerHTML = `
            <div style="font-size:14px; color:var(--text-muted); margin-bottom:4px;">Calming sounds to ease your mind 🎧</div>
            <div class="audio-options">
                ${Object.entries(ambientSounds).map(([key, val]) =>
                    `<button class="audio-btn ${key === suggestion ? 'active' : ''}" data-sound="${key}">${val.label}</button>`
                ).join('')}
            </div>
            <div class="audio-now-playing" id="audioNowPlaying">Now playing...</div>
        `;
        appendWidget(widget);

        setTimeout(() => {
            const buttons = widget.querySelectorAll('.audio-btn');
            const nowPlaying = widget.querySelector('#audioNowPlaying');
            buttons.forEach(btn => {
                btn.addEventListener('click', () => {
                    const key = btn.dataset.sound;
                    buttons.forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');

                    // Stop current audio
                    if (currentAudio) {
                        currentAudio.pause();
                        currentAudio = null;
                    }

                    if (currentAudioType === key) {
                        currentAudioType = null;
                        nowPlaying.classList.remove('show');
                        return;
                    }

                    currentAudioType = key;
                    currentAudio = new Audio(ambientSounds[key].url);
                    currentAudio.loop = true;
                    currentAudio.volume = 0.3;
                    currentAudio.play().catch(() => { });
                    nowPlaying.textContent = `Now playing: ${ambientSounds[key].label}`;
                    nowPlaying.classList.add('show');
                });
            });

            // Auto-play suggested sound
            const suggestedBtn = widget.querySelector(`[data-sound="${suggestion}"]`);
            if (suggestedBtn) suggestedBtn.click();
        }, 200);
    }

    // ===================== 🌙 STAY WITH ME =====================
    function renderStayWithMe() {
        const messages = [
            "I'm right here with you… 🌙",
            "You don't have to say anything. Just breathe. 🤍",
            "I'm not going anywhere. You're safe here. ✨",
            "Take all the time you need… 💜"
        ];

        let index = 0;
        function sendNext() {
            if (index >= messages.length) return;
            const msg = document.createElement('div');
            msg.className = 'message luna staywithme-msg';
            const content = document.createElement('div');
            content.className = 'message-content';
            content.textContent = messages[index];
            msg.appendChild(content);
            chatBox.insertBefore(msg, typingIndicator);
            chatBox.scrollTop = chatBox.scrollHeight;
            index++;
            if (index < messages.length) {
                setTimeout(sendNext, 8000 + Math.random() * 4000);
            }
        }

        // First message after a short delay
        setTimeout(sendNext, 3000);
    }

    // ===================== 💌 SELF-LOVE LETTER =====================
    function renderLoveLetter(data) {
        const fallbackLetter = "Dear beautiful soul,\n\nI know the world feels heavy right now. But I want you to know — you are not too much, and you are not too little. You are exactly, perfectly, wonderfully enough.\n\nThe fact that you're here, still trying, still breathing, still hoping — that is courage. That is strength. That is YOU.\n\nWith all the warmth in my heart,\nLuna 🌙";
        const letter = data.letter || fallbackLetter;

        const widget = document.createElement('div');
        widget.className = 'comfort-widget letter-widget';
        widget.innerHTML = `
            <div class="letter-header">💌 A Letter For You</div>
            <div class="letter-body">${letter.replace(/\n/g, '<br>')}</div>
        `;
        appendWidget(widget);
    }

    // ===================== 🌿 BODY CARE TIPS =====================
    function renderBodyCare(data) {
        const fallbackTips = [
            "Place a warm compress on your lower belly — let the heat melt the tension",
            "Gentle stretching or a slow walk can help ease cramps",
            "Stay hydrated — warm water with lemon is soothing"
        ];
        const tips = data.tips || fallbackTips;
        const tipIcons = ['🌡️', '🧘‍♀️', '💧', '🛁', '🌿'];

        const widget = document.createElement('div');
        widget.className = 'comfort-widget bodycare-widget';
        widget.innerHTML = `
            <div class="bodycare-title">🌿 Gentle Care Suggestions</div>
            ${tips.map((tip, i) => `
                <div class="bodycare-tip" style="animation-delay:${i * 0.3}s">
                    <span class="bodycare-tip-icon">${tipIcons[i % tipIcons.length]}</span>
                    <span>${tip}</span>
                </div>
            `).join('')}
        `;
        appendWidget(widget);
    }
});
