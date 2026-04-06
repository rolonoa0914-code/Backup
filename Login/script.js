document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const submitBtn = loginForm.querySelector('.btn-primary');

    loginForm.addEventListener('submit', function(e) {
        e.preventDefault(); // 기본 폼 제출 동작(페이지 새로고침) 방지

        // 버튼 상태 변경 (로딩 애니메이션 느낌 추가)
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = 'Authenticating...';
        submitBtn.style.opacity = '0.8';
        submitBtn.style.cursor = 'not-allowed';

        // 서버 검증을 시뮬레이션 하기 위해 1초 대기 후 성공 처리
        setTimeout(() => {
            // 버튼 상태 복구
            submitBtn.innerHTML = 'Success!';
            submitBtn.style.background = 'linear-gradient(135deg, #00b894, #00cec9)';
            
            // 로그인 성공 메시지 표시
            document.querySelector('.title').textContent = "Login Successful!";
            document.querySelector('.subtitle').innerHTML = "환영합니다! <br>정상적으로 인증되었습니다.";
            
            // 🔥 폭죽 이펙트(Confetti) 실행
            fireConfetti();
        }, 1000);
    });

    // 폭죽(Confetti) 함수 정의
    function fireConfetti() {
        var duration = 3 * 1000;
        var animationEnd = Date.now() + duration;
        var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

        function randomInRange(min, max) {
            return Math.random() * (max - min) + min;
        }

        var interval = setInterval(function() {
            var timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            var particleCount = 50 * (timeLeft / duration);
            // 왼쪽에서 발사
            confetti(Object.assign({}, defaults, { 
                particleCount, 
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
                colors: ['#0984e3', '#6c5ce7', '#00cec9', '#fdcb6e']
            }));
            // 오른쪽에서 발사
            confetti(Object.assign({}, defaults, { 
                particleCount, 
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
                colors: ['#0984e3', '#6c5ce7', '#00cec9', '#fdcb6e']
            }));
        }, 250);
    }
});
