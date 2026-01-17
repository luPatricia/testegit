// api.js - Funções utilitárias para API
const API_URL = 'https://jsonplaceholder.typicode.com';

export const apiService = {
    async registrarAcao(acao, dados) {
        try {
            const response = await fetch(`${API_URL}/posts`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    acao: acao,
                    dados: dados,
                    timestamp: new Date().toISOString(),
                    origem: 'Kubeta'
                })
            });
            return await response.json();
        } catch (error) {
            console.error('Erro na API:', error);
            return null;
        }
    },


    async registrarUsuario(usuario) {
        try {
            const response = await fetch(`${API_URL}/users`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: usuario.nome,
                    email: usuario.email,
                    phone: usuario.telefone,
                    website: 'kubeta.ao'
                })
            });
            return await response.json();
        } catch (error) {
            console.error('Erro na API:', error);
            return null;
        }
    },

    
    async registrarLogin(email, nome) {
        return this.registrarAcao('login', { email, nome });
    },

    
    async registrarLogout(email) {
        return this.registrarAcao('logout', { email });
    }
};


export const storageService = {
    salvarUsuario(usuario) {
        const usuarios = JSON.parse(localStorage.getItem('usuarios_kubeta')) || [];
        usuarios.push(usuario);
        localStorage.setItem('usuarios_kubeta', JSON.stringify(usuarios));
    },


    buscarUsuario(identificador) {
        const usuarios = JSON.parse(localStorage.getItem('usuarios_kubeta')) || [];
        return usuarios.find(user => 
            user.email === identificador || user.telefone === identificador
        );
    },

    
    emailExiste(email) {
        const usuarios = JSON.parse(localStorage.getItem('usuarios_kubeta')) || [];
        return usuarios.some(user => user.email === email);
    },


    telefoneExiste(telefone) {
        const usuarios = JSON.parse(localStorage.getItem('usuarios_kubeta')) || [];
        return usuarios.some(user => user.telefone === telefone);
    },

    
    criarSessao(usuario) {
        const sessao = {
            id: usuario.id,
            nome: usuario.nome,
            email: usuario.email,
            telefone: usuario.telefone,
            tipo: usuario.tipo,
            logado: true,
            dataLogin: new Date().toISOString()
        };
        localStorage.setItem('sessao_kubeta', JSON.stringify(sessao));
        return sessao;
    },

    
    estaLogado() {
        const sessao = JSON.parse(localStorage.getItem('sessao_kubeta') || 'null');
        return sessao && sessao.logado === true;
    },

    
    getSessao() {
        return JSON.parse(localStorage.getItem('sessao_kubeta') || 'null');
    },

    
    logout() {
        localStorage.removeItem('sessao_kubeta');
    }
};