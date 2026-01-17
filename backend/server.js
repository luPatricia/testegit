const http = require('http');
const fs = require('fs').promises;
const path = require('path');
const crypto = require('crypto');

const PORT = 3001;  // PORTA 3001
const DB_FILE = path.join(__dirname, 'database.json');

// Banco de dados em memória
let usuarios = [];

// Carregar dados do arquivo
async function loadDatabase() {
    try {
        const data = await fs.readFile(DB_FILE, 'utf8');
        if (data.trim() === '') {
            usuarios = [];
        } else {
            usuarios = JSON.parse(data);
        }
        console.log(`Carregados ${usuarios.length} usuários`);
    } catch (error) {
        console.log('Criando novo banco de dados...');
        usuarios = [];
        await saveDatabase();
    }
}

// Salvar dados no arquivo
async function saveDatabase() {
    try {
        await fs.writeFile(DB_FILE, JSON.stringify(usuarios, null, 2));
        console.log('Banco de dados salvo!');
    } catch (error) {
        console.error('Erro ao salvar:', error.message);
    }
}

// Hash de senha
function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

// Configurar CORS
function setCorsHeaders(res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

// Processar corpo da requisição
function parseRequestBody(req) {
    return new Promise((resolve, reject) => {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', () => {
            try {
                resolve(body ? JSON.parse(body) : {});
            } catch (error) {
                reject(new Error('JSON inválido'));
            }
        });
        req.on('error', reject);
    });
}

const server = http.createServer(async (req, res) => {
    setCorsHeaders(res);
    
    // Lidar com CORS preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }
    
    console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
    
    // ROTA DE CADASTRO
    if (req.method === 'POST' && req.url === '/cadastro') {
        try {
            const data = await parseRequestBody(req);
            
            // Validações
            if (!data.nome || !data.email || !data.telefone || !data.senha || !data.confirm_senha) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: false, 
                    message: 'Por favor, preencha todos os campos' 
                }));
                return;
            }
            
            if (data.senha !== data.confirm_senha) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: false, 
                    message: 'As senhas não coincidem' 
                }));
                return;
            }
            
            if (data.senha.length < 6) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: false, 
                    message: 'A senha deve ter pelo menos 6 caracteres' 
                }));
                return;
            }
            
            // Verificar se email já existe
            const emailExists = usuarios.some(user => user.email === data.email);
            if (emailExists) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: false, 
                    message: 'Este email já está cadastrado' 
                }));
                return;
            }
            
            // Criar novo usuário
            const novoUsuario = {
                id: Date.now().toString(),
                nome: data.nome.trim(),
                email: data.email.trim(),
                telefone: data.telefone,
                senha: hashPassword(data.senha),
                tipo: data.tipo || 'aluno',
                dataCadastro: new Date().toISOString()
            };
            
            usuarios.push(novoUsuario);
            await saveDatabase();
            
            res.writeHead(201, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                success: true, 
                message: 'Cadastro realizado com sucesso!',
                user: {
                    id: novoUsuario.id,
                    nome: novoUsuario.nome,
                    email: novoUsuario.email,
                    tipo: novoUsuario.tipo
                }
            }));
            
        } catch (error) {
            console.error('Erro no cadastro:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                success: false, 
                message: 'Erro no servidor' 
            }));
        }
        
    } 
    // ROTA DE LOGIN
    else if (req.method === 'POST' && req.url === '/login') {
        try {
            const data = await parseRequestBody(req);
            
            if (!data.email || !data.senha) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: false, 
                    message: 'Por favor, preencha todos os campos' 
                }));
                return;
            }
            
            // Buscar usuário
            const usuario = usuarios.find(user => 
                user.email === data.email.trim() && 
                user.senha === hashPassword(data.senha)
            );
            
            if (!usuario) {
                res.writeHead(401, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: false, 
                    message: 'Email ou senha incorretos' 
                }));
                return;
            }
            
            // Login bem-sucedido
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                success: true, 
                message: 'Login realizado com sucesso!',
                user: {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email,
                    telefone: usuario.telefone,
                    tipo: usuario.tipo
                },
                token: crypto.randomBytes(16).toString('hex')
            }));
            
        } catch (error) {
            console.error('Erro no login:', error);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ 
                success: false, 
                message: 'Erro no servidor' 
            }));
        }
    }
    // ROTA PARA VERIFICAR USUÁRIOS
    else if (req.method === 'GET' && req.url === '/usuarios') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            success: true,
            total: usuarios.length,
            usuarios: usuarios.map(u => ({
                id: u.id,
                nome: u.nome,
                email: u.email,
                tipo: u.tipo,
                dataCadastro: u.dataCadastro
            }))
        }));
    }
    // ROTA NÃO ENCONTRADA
    else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ 
            success: false, 
            message: 'Rota não encontrada' 
        }));
    }
});

// Inicializar servidor
loadDatabase().then(() => {
    server.listen(PORT, () => {
        console.log(`\n=== SERVIDOR API KUBETA ===`);
        console.log(`Servidor rodando em: http://localhost:${PORT}`);
        console.log('Endpoints disponíveis:');
        console.log('  POST /cadastro  - Cadastrar novo usuário');
        console.log('  POST /login     - Fazer login');
        console.log('  GET  /usuarios  - Listar usuários');
        console.log(`Usuários cadastrados: ${usuarios.length}`);
        console.log('=================================\n');
    });
}).catch(err => {
    console.error('Erro ao iniciar servidor:', err);
});