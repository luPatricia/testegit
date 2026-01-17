// login.js
document.addEventListener('DOMContentLoaded', function() {
    const formLogin = document.querySelector('.form-login');
    
    // Verificar se há usuário salvo para lembrar
    const lembrarLogin = localStorage.getItem('lembrar_login_kubeta');
    if (lembrarLogin === 'true') {
        const ultimoUsuario = localStorage.getItem('ultimo_usuario_kubeta');
        if (ultimoUsuario) {
            document.getElementById('usuario').value = ultimoUsuario;
            document.querySelector('input[type="checkbox"]').checked = true;
        }
    }
    
    if (formLogin) {
        formLogin.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const usuarioInput = document.getElementById('usuario').value.trim();
            const senha = document.getElementById('senha').value;
            const lembrarSenha = document.querySelector('input[type="checkbox"]').checked;
            
            // Validações básicas
            if (!usuarioInput || !senha) {
                alert('Por favor, preencha todos os campos');
                return;
            }
            
            // Buscar usuários no LocalStorage
            const usuarios = JSON.parse(localStorage.getItem('usuarios_kubeta')) || [];
            
            // Encontrar usuário (pode ser email ou telefone)
            const usuarioEncontrado = usuarios.find(user => {
                return (user.email === usuarioInput || user.telefone === usuarioInput) && 
                       user.senha === senha;
            });
            
            if (usuarioEncontrado) {
                // Salvar sessão no LocalStorage
                const sessao = {
                    id: usuarioEncontrado.id,
                    nome: usuarioEncontrado.nome,
                    email: usuarioEncontrado.email,
                    telefone: usuarioEncontrado.telefone,
                    tipo: usuarioEncontrado.tipo,
                    logado: true,
                    dataLogin: new Date().toISOString()
                };
                
                localStorage.setItem('sessao_kubeta', JSON.stringify(sessao));
                
                // Salvar lembrança de login se marcado
                if (lembrarSenha) {
                    localStorage.setItem('lembrar_login_kubeta', 'true');
                    localStorage.setItem('ultimo_usuario_kubeta', usuarioInput);
                } else {
                    localStorage.removeItem('lembrar_login_kubeta');
                    localStorage.removeItem('ultimo_usuario_kubeta');
                }
                
                // Registrar histórico de logins
                const historicoLogin = JSON.parse(localStorage.getItem('historico_login_kubeta')) || [];
                historicoLogin.push({
                    usuario: usuarioEncontrado.email,
                    data: new Date().toISOString(),
                    tipo: 'login'
                });
                localStorage.setItem('historico_login_kubeta', JSON.stringify(historicoLogin));
                
                // Registrar login na API pública
                registrarNaAPI('login', {
                    usuario: usuarioEncontrado.email,
                    nome: usuarioEncontrado.nome,
                    tipo: usuarioEncontrado.tipo
                });
                
                // Redirecionar para página bem-vindo
                alert('Login realizado com sucesso!');
                window.location.href = './bem-vindo.html';
            } else {
                alert('Usuário ou senha incorretos');
            }
        });
    }
});

// Função para registrar na API pública
function registrarNaAPI(acao, dados) {
    fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            acao: acao,
            dados: dados,
            timestamp: new Date().toISOString(),
            origem: 'Kubeta Login'
        })
    })
    .then(response => response.json())
    .then(data => {
        console.log('Registro na API:', data);
    })
    .catch(error => {
        console.error('Erro na API:', error);
    });
}

// Função de validação (referenciada no HTML)
function validacao() {
    const usuario = document.getElementById('usuario').value;
    const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const regexTelefone = /^[0-9]{9,}$/;
    
    if (regexEmail.test(usuario) || regexTelefone.test(usuario.replace(/\D/g, ''))) {
        return true;
    } else {
        return false;
    }
}