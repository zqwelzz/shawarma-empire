exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const token = process.env.BOT_TOKEN;
  const gameUrl = process.env.GAME_URL;
  if (!token || !gameUrl) {
    console.error('Missing BOT_TOKEN or GAME_URL environment variable');
    return { statusCode: 500, body: 'Bot is not configured' };
  }

  let update;
  try {
    update = JSON.parse(event.body || '{}');
  } catch {
    return { statusCode: 400, body: 'Invalid JSON' };
  }

  const message = update.message;
  if (!message?.chat?.id || typeof message.text !== 'string') {
    return { statusCode: 200, body: 'OK' };
  }

  const text = message.text.trim();
  const command = text.split(/\s+/, 1)[0].split('@')[0].toLowerCase();
  let responseText;

  if (command === '/start') {
    responseText = '🌯 Добро пожаловать в SHAWARMA EMPIRE!\n\nТвоя история большого бизнеса начинается здесь. Открывай точки, нанимай сотрудников и развивай свою сеть шаурмичных!';
  } else if (command === '/help') {
    responseText = 'Нажми «🎮 Играть», чтобы открыть SHAWARMA EMPIRE. Команда /start снова покажет приветствие.';
  } else {
    responseText = 'Я пока умею отвечать на /start и /help. Чтобы начать игру, нажми кнопку ниже!';
  }

  const payload = {
    chat_id: message.chat.id,
    text: responseText,
    reply_markup: {
      inline_keyboard: [[
        { text: '🎮 Играть', web_app: { url: gameUrl } }
      ]]
    }
  };

  try {
    const result = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!result.ok) {
      const details = await result.text();
      console.error('Telegram sendMessage failed:', result.status, details);
    }
  } catch (error) {
    console.error('Telegram request failed:', error);
    return { statusCode: 502, body: 'Telegram API request failed' };
  }

  return { statusCode: 200, body: 'OK' };
};
