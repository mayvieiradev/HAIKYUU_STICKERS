
const form = document.getElementById('login-form');
const password = document.getElementById('password');
const toggle = document.getElementById('toggle-password');
const message = document.getElementById('message');

// IMPORTANTE: o ID correto é identity!
const email = document.getElementById('identity');

// Credenciais permitidas
const EMAIL_CORRETO = 'babygirls2034@gmail.com';
const SENHA_CORRETA = '12345678';

// Mostrar / ocultar senha
toggle.addEventListener('click', () => {
    const showing = password.type === 'text';

    password.type = showing ? 'password' : 'text';

    toggle.setAttribute('aria-pressed', String(!showing));
    toggle.setAttribute(
        'aria-label',
        showing ? 'Mostrar senha' : 'Ocultar senha'
    );
});

// Validar login
form.addEventListener('submit', (event) => {
    event.preventDefault();

    const emailDigitado = email.value.trim().toLowerCase();
    const senhaDigitada = password.value;

    // Conferir credenciais
    if (
        emailDigitado === EMAIL_CORRETO &&
        senhaDigitada === SENHA_CORRETA
    ) {
        message.style.color = '#16803c';
        message.textContent = 'Login realizado com sucesso!';

        // Redirecionar para a página inicial
        window.location.assign('./inicial.html');

    } else {
        message.style.color = '#b34b16';
        message.textContent = 'E-mail ou senha incorretos!';

        password.value = '';
        password.focus();
    }
});

// Recuperação de senha
document.getElementById('forgot').addEventListener('click', (event) => {
    event.preventDefault();

    message.textContent =
        'A recuperação de senha será disponibilizada quando o sistema de contas estiver conectado.';
});

// Criar conta
document.getElementById('create-account').addEventListener('click', (event) => {
    event.preventDefault();

    message.textContent =
        'O cadastro será conectado assim que a área de criação de conta estiver disponível.';
});
