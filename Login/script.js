document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const submitBtn = document.getElementById('submitBtn');
    const formTitle = document.getElementById('formTitle');
    const formSubtitle = document.getElementById('formSubtitle');
    const formOptions = document.getElementById('formOptions');
    const toggleLink = document.getElementById('toggleLink');
    const toggleText = document.getElementById('toggleText');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    let isLoginMode = true; // 현재 폼 상태 (true=로그인, false=회원가입)

    // 회원가입 전환 토글 기능
    toggleLink.addEventListener('click', function(e) {
        e.preventDefault();
        isLoginMode = !isLoginMode;

        // 애니메이션 효과를 위한 투명도 조절
        loginForm.style.opacity = '0';
        setTimeout(() => {
            if (isLoginMode) {
                // 로그인 모드로 변경
                formTitle.textContent = "Welcome Back";
                formSubtitle.textContent = "계정에 로그인하여 계속 멋진 작업을 이어가세요.";
                formOptions.style.display = 'flex';
                submitBtn.textContent = 'Sign In';
                toggleText.textContent = "계정이 없으신가요?";
                toggleLink.textContent = "새 계정 만들기 (회원가입)";
            } else {
                // 회원가입 모드로 변경
                formTitle.textContent = "Create Account";
                formSubtitle.textContent = "아이디와 비밀번호만으로 간편하게 가입하세요.";
                formOptions.style.display = 'none'; // 기억하기, 비번찾기 숨김
                submitBtn.textContent = 'Sign Up';
                toggleText.textContent = "이미 계정이 있으신가요?";
                toggleLink.textContent = "로그인 화면으로 돌아가기";
            }
            // 폼 초기화 및 애니메이션 복구
            emailInput.value = '';
            passwordInput.value = '';
            loginForm.style.opacity = '1';
        }, 300);
    });

    // 폼 제출(로그인 또는 회원가입)
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault(); 
        
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = 'Processing...';
        submitBtn.style.opacity = '0.8';
        submitBtn.style.cursor = 'not-allowed';

        setTimeout(() => {
            submitBtn.innerHTML = 'Success!';
            submitBtn.style.background = 'linear-gradient(135deg, #00b894, #00cec9)';
            
            if(isLoginMode) {
                formTitle.textContent = "Login Successful!";
                formSubtitle.innerHTML = "환영합니다! <br>정상적으로 로그인되었습니다.";
            } else {
                formTitle.textContent = "Welcome!";
                formSubtitle.innerHTML = "회원가입이 완료되었습니다! <br>새로운 여정을 시작해 보세요.";
            }
            
            // 폭죽 효과 실행
            fireConfetti();
            
            // 폭죽 효과가 끝난 뒤(약 3.5초 후) 프로필 페이지로 리다이렉트
            setTimeout(() => {
                window.location.href = "../Profile/index.html";
            }, 3500);
        }, 1000);
    });

    function fireConfetti() {
        var duration = 3 * 1000;
        var animationEnd = Date.now() + duration;
        var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

        function randomInRange(min, max) { return Math.random() * (max - min) + min; }

        var interval = setInterval(function() {
            var timeLeft = animationEnd - Date.now();
            if (timeLeft <= 0) return clearInterval(interval);

            var particleCount = 50 * (timeLeft / duration);
            confetti(Object.assign({}, defaults, { 
                particleCount, 
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                colors: ['#0984e3', '#6c5ce7', '#00cec9', '#fdcb6e']
            }));
            confetti(Object.assign({}, defaults, { 
                particleCount, 
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                colors: ['#0984e3', '#6c5ce7', '#00cec9', '#fdcb6e']
            }));
        }, 250);
    }
});
