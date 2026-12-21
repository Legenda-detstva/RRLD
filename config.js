// Подключение к общей базе клана (Supabase). Эти два значения не секретные:
// publishable-ключ специально создан для открытого кода сайта.
// Данные защищает общий пароль клана, который знают только свои.
window.CLOUD = {
  url: 'https://eqrylwsjxwxxfdoaxqpc.supabase.co',
  key: 'sb_publishable_s6axKj4BNab67r2L9rsy3g_dEdMvBwH'
};
// Чтобы работать только на своём устройстве без общей базы, поставьте url: ''
