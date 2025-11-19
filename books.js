/*
    중·고등학생 필독도서 갤러리 (V4 - Read/Edit Mode)
    기능:
    1. 갤러리(책 표지) 클릭 시 모달 열기
    2. 모달 열 때, localStorage에서 저장된 감상문 불러와 '읽기 모드'로 표시
    3. (감상이 없으면) '수정 모드'로 시작
    4. '저장' 버튼 -> localStorage에 저장 후 '읽기 모드'로 전환
    5. '수정' 버튼 -> '수정 모드'로 전환
    6. 'X' 버튼 또는 배경 클릭 시 모달 닫기
*/
    
document.addEventListener('DOMContentLoaded', () => {

    // --- 1. 필요한 모든 요소들을 선택 ---
    const openTriggers = document.querySelectorAll('.modal-trigger');
    const closeButtons = document.querySelectorAll('.modal-close-button');
    const backdrops = document.querySelectorAll('.modal-backdrop');
    const saveButtons = document.querySelectorAll('.save-button');
    const editButtons = document.querySelectorAll('.edit-button');

    // --- 2. '모달 열기' 함수 ---
    const openModal = (modalId) => {
        const modal = document.querySelector(modalId);
        if (!modal) return; 

        // 1. modalId에서 'book1' 같은 고유 ID 추출
        const bookId = modalId.replace('#modal-', '');
        const impressionKey = 'impression-' + bookId;
        
        // 2. localStorage에서 저장된 감상 내용을 불러옴
        const savedImpression = localStorage.getItem(impressionKey);
        
        // 3. 이 모달의 '감상 래퍼'를 찾음
        const wrapper = modal.querySelector(`.impression-wrapper[data-book-id="${bookId}"]`);
        if (!wrapper) return;

        // 4. 감상 내용을 표시할 '읽기'용 <p> 태그와 '수정'용 <textarea>를 찾음
        const displayP = wrapper.querySelector('.impression-display');
        const editTextarea = wrapper.querySelector('.impression-textarea');
        const editButton = wrapper.querySelector('.edit-button');

        if (savedImpression) {
            // 5-A. 저장된 감상이 "있을" 경우
            displayP.innerText = savedImpression; // <p> 태그에 텍스트 표시 (innerText 사용!)
            editTextarea.value = savedImpression; // <textarea>에도 미리 채워둠
            
            // '읽기 모드'로 시작
            wrapper.classList.remove('edit-mode'); 
            
            // '수정하기' 버튼 설정
            editButton.innerText = '감상 수정하기';
            editButton.classList.remove('is-empty');

        } else {
            // 5-B. 저장된 감상이 "없을" 경우
            displayP.innerText = ''; // <p> 태그 비우기 (CSS의 :empty::before가 작동함)
            editTextarea.value = ''; // <textarea> 비우기
            
            // '수정 모드'로 시작
            wrapper.classList.add('edit-mode'); 
            
            // '추가하기' 버튼 설정 (JS에서 수정모드로 바로 진입시키므로 이 버튼은 보이지 않음)
            editButton.innerText = '감상 추가하기';
            editButton.classList.add('is-empty');
        }

        // 6. 모달을 보여줌
        modal.classList.remove('modal-hidden');
    };

    // --- 3. '모달 닫기' 함수 ---
    const closeModal = (modal) => {
        if (!modal) return;
        modal.classList.add('modal-hidden');
    };

    // --- 4. 이벤트 리스너 연결 ---

    // [A] '책 표지(figure)' 클릭 -> 모달 열기
    openTriggers.forEach(trigger => {
        trigger.addEventListener('click', () => {
            const modalId = trigger.dataset.modalTarget;
            openModal(modalId);
        });
    });

    // [B] 'X' 닫기 버튼 클릭 -> 모달 닫기
    closeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const modal = button.closest('.modal-backdrop');
            closeModal(modal);
        });
    });

    // [C] 검은색 배경(backdrop) 클릭 -> 모달 닫기
    backdrops.forEach(backdrop => {
        backdrop.addEventListener('click', (event) => {
            if (event.target === backdrop) {
                closeModal(backdrop);
            }
        });
    });

    // [D] 모달 안의 '감상 저장하기' 버튼 클릭
    saveButtons.forEach(button => {
        button.addEventListener('click', () => {
            // 1. 관련 요소들 찾기
            const wrapper = button.closest('.impression-wrapper');
            const bookId = wrapper.dataset.bookId;
            const impressionKey = 'impression-' + bookId;
            const textarea = wrapper.querySelector('.impression-textarea');
            const displayP = wrapper.querySelector('.impression-display');
            const editButton = wrapper.querySelector('.edit-button');
            const feedback = wrapper.querySelector('.save-feedback');

            // 2. localStorage에 저장
            localStorage.setItem(impressionKey, textarea.value);
            
            // 3. '읽기 모드'의 <p> 태그 내용 갱신
            displayP.innerText = textarea.value;

            // 4. '읽기 모드'로 전환 (CSS 클래스 변경)
            wrapper.classList.remove('edit-mode');
            
            // 5. '수정하기' 버튼 텍스트/스타일 복구
            editButton.innerText = '감상 수정하기';
            editButton.classList.remove('is-empty');

            // 6. 저장 완료 피드백
            if (feedback) {
                feedback.textContent = '저장되었습니다!';
                setTimeout(() => {
                    feedback.textContent = '';
                }, 2000);
            }
        });
    });
    
    // [E] 모달 안의 '감상 수정하기' 버튼 클릭
    editButtons.forEach(button => {
        button.addEventListener('click', () => {
            // 1. 관련 요소들 찾기
            const wrapper = button.closest('.impression-wrapper');
            const bookId = wrapper.dataset.bookId;
            const impressionKey = 'impression-' + bookId;
            const textarea = wrapper.querySelector('.impression-textarea');
            
            // 2. (혹시 모르니) textarea의 값을 최신 localStorage 값으로 다시 설정
            textarea.value = localStorage.getItem(impressionKey) || '';

            // 3. '수정 모드'로 전환 (CSS 클래스 변경)
            wrapper.classList.add('edit-mode');
            
            // 4. (UX) textarea에 바로 포커스
            textarea.focus();
        });
    });

});