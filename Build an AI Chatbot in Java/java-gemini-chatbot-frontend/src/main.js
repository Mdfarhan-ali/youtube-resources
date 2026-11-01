import './style.css';

const API_URL = 'http://localhost:8080/api/chat';

const form = document.querySelector('#chatForm');
const input = document.querySelector('#messageInput');
const sendButton = document.querySelector('#sendButton');
const messages = document.querySelector('#messages');
const welcome = document.querySelector('#welcome');
const conversation = document.querySelector('#conversation');
const newChatButton = document.querySelector('#newChat');
const history = document.querySelector('#chatHistory');
const mobileMenu = document.querySelector('#mobileMenu');
const sidebar = document.querySelector('.sidebar');

let isSending = false;

function scrollToBottom() {
  conversation.scrollTo({ top: conversation.scrollHeight, behavior: 'smooth' });
}

function addMessage(role, text, extraClass = '') {
  welcome.hidden = true;
  const wrapper = document.createElement('article');
  wrapper.className = `message ${role} ${extraClass}`;

  const avatar = document.createElement('div');
  avatar.className = 'avatar';
  avatar.textContent = role === 'user' ? 'You' : '✦';

  const body = document.createElement('div');
  body.className = 'message-body';

  const label = document.createElement('div');
  label.className = 'message-label';
  label.textContent = role === 'user' ? 'You' : 'Gemini';

  const content = document.createElement('div');
  content.className = 'message-text';
  content.textContent = text;

  body.append(label, content);
  wrapper.append(avatar, body);
  messages.append(wrapper);
  scrollToBottom();
  return { wrapper, content };
}

function setLoading(loading) {
  isSending = loading;
  sendButton.disabled = loading;
  input.disabled = loading;
  sendButton.textContent = loading ? '…' : '↑';
}

async function sendMessage(message) {
  const trimmed = message.trim();
  if (!trimmed || isSending) return;

  addMessage('user', trimmed);
  input.value = '';
  input.style.height = 'auto';
  setLoading(true);

  const pending = addMessage('assistant', 'Thinking…', 'pending');

  try {
    const url = `${API_URL}?message=${encodeURIComponent(trimmed)}`;
    const response = await fetch(url, { method: 'GET' });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(details || `Server returned ${response.status}`);
    }

    const answer = await response.text();
    pending.content.textContent = answer || 'The server returned an empty response.';
    pending.wrapper.classList.remove('pending');
  } catch (error) {
    pending.content.textContent =
      `Could not connect to the Java backend. Make sure Spring Boot is running at ${API_URL}.\n\nDetails: ${error.message}`;
    pending.wrapper.classList.remove('pending');
    pending.wrapper.classList.add('error');
  } finally {
    setLoading(false);
    input.focus();
    scrollToBottom();
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  sendMessage(input.value);
});

input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

input.addEventListener('input', () => {
  input.style.height = 'auto';
  input.style.height = `${Math.min(input.scrollHeight, 160)}px`;
});

document.querySelectorAll('.suggestion').forEach((button) => {
  button.addEventListener('click', () => sendMessage(button.dataset.prompt));
});

newChatButton.addEventListener('click', () => {
  messages.replaceChildren();
  welcome.hidden = false;
  input.value = '';
  input.focus();
});

mobileMenu.addEventListener('click', () => sidebar.classList.toggle('open'));

history.addEventListener('click', () => sidebar.classList.remove('open'));
