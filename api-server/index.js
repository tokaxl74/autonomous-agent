const express = require('express');
const { exec } = require('child_process');
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Безопасный whitelist команд
const ALLOWED_COMMANDS = {
    'git': ['clone', 'pull', 'status', 'add', 'commit', 'push'],
    'npm': ['install', 'run', 'start', 'test'],
    'node': ['-v', '--version'],
    'ls': ['-la', '-l'],
    'pwd': [],
    'echo': [],
    'mkdir': ['-p'],
    'cp': ['-r'],
    'rm': ['-rf'],
    'curl': [],
    'wget': [],
    'docker': ['ps', 'images', '--version'],
    'n8n': ['--version']
};

// Функция проверки безопасности команды
function isCommandSafe(command) {
    const parts = command.split(' ');
    const baseCommand = parts[0];
    const args = parts.slice(1);
    
    if (!ALLOWED_COMMANDS[baseCommand]) {
        return false;
    }
    
    // Проверка аргументов
    for (let arg of args) {
        if (arg.startsWith('-') && !ALLOWED_COMMANDS[baseCommand].includes(arg)) {
            return false;
        }
    }
    
    return true;
}

// Эндпоинт для выполнения безопасных команд
app.post('/execute', (req, res) => {
    const { command } = req.body;
    
    if (!command) {
        return res.status(400).json({ error: 'Команда не предоставлена' });
    }
    
    if (!isCommandSafe(command)) {
        return res.status(403).json({ 
            error: 'Команда не разрешена',
            command: command,
            allowed: Object.keys(ALLOWED_COMMANDS)
        });
    }
    
    exec(command, { cwd: '/root/autonomous-agent' }, (error, stdout, stderr) => {
        if (error) {
            return res.status(500).json({ 
                error: error.message,
                stderr: stderr
            });
        }
        
        res.json({
            success: true,
            output: stdout,
            command: command
        });
    });
});

// Эндпоинт для получения статуса системы
app.get('/status', (req, res) => {
    res.json({
        status: 'active',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        allowed_commands: Object.keys(ALLOWED_COMMANDS)
    });
});

// Эндпоинт для работы с манифестом
app.post('/manifest/update', (req, res) => {
    exec('/root/autonomous-agent/scripts/update_manifest.sh', (error, stdout, stderr) => {
        if (error) {
            return res.status(500).json({ error: stderr });
        }
        res.json({ success: true, message: stdout });
    });
});

// Запуск сервера
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Autonomous Agent API сервер запущен на порту ${PORT}`);
    console.log(`📊 Доступные команды: ${Object.keys(ALLOWED_COMMANDS).join(', ')}`);
});

module.exports = app;
