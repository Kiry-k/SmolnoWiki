document.addEventListener('DOMContentLoaded', function() {
    const footer = document.querySelector('footer') || document.querySelector('.site-footer');
    if (!footer) return;
    
    function checkScroll() {
        // Проверяем, достиг ли пользователь конца страницы
        const scrolledToBottom = (window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight - 10;
        
        if (scrolledToBottom) {
            footer.classList.add('visible');
        } else {
            footer.classList.remove('visible');
        }
    }

    window.addEventListener('scroll', checkScroll);
    checkScroll();
});