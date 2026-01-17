
document.addEventListener('DOMContentLoaded', function() {
    const sessao = JSON.parse(localStorage.getItem('sessao_kubeta'));
    
    if (!sessao || !sessao.logado) {
        alert('Faça login para acessar esta página!');
        window.location.href = './tela-login.html';
        return;
    }


    const botaoHeader = document.querySelector('.comecar');
    if (botaoHeader) {
        botaoHeader.textContent = sessao.nome.split(' ')[0];
    }
});