/*CMD
  command: /withdrawHistory
  help: 
  need_reply: false
  auto_retry_time: 
  folder: Withdraw

  <<ANSWER

  ANSWER

  <<KEYBOARD

  KEYBOARD
  aliases: 
  group: 
CMD*/

var history = User.getProperty("withdraw_history") || [];

if (history.length === 0) {
  Bot.sendMessage("📄 Henüz bir çekim talebiniz bulunmamaktadır.");
} else {
  var text = "📄 *Son Çekim Talepleriniz*\n\n";

  history.forEach(function(item, index) {
    text +=
      (index + 1) + ". Talep ID: #" + item.id + "\n" +
      "💰 Tutar: " + item.amount + " " + (bot.currency || "USDT") + "\n" +
      "💸 Komisyon: " + item.commission + " " + (bot.currency || "USDT") + "\n" +
      "🔗 Cüzdan: `" + item.wallet + "`\n" +
      "🕒 Durum: " + item.status + "\n" +
      "📅 Tarih: " + item.date + "\n\n";
  });

  Bot.sendMessage(text);
}
