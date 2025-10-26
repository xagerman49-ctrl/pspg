/*CMD
  command: rejectWithdraw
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

// Komut: rejectWithdraw <request_id>
if (!params) return Bot.sendMessage("❌ Lütfen talep ID'si girin. Örnek: rejectWithdraw 123456");

var request_id = params; 
var req = Bot.getProperty("withdraw_" + request_id, "json");

if (!req) return Bot.sendMessage("❌ Bu çekim talebi bulunamadı.");
if (req.status !== "Beklemede") return Bot.sendMessage("❌ Bu talep zaten işleme alınmış.");

// 🔹 Talep durumunu güncelle
req.status = "Reddedildi";
Bot.setProperty("withdraw_" + request_id, req, "json");

// 🔹 Kullanıcı çekim geçmişini güncelle
var history = User.getProperty("withdraw_history", req.user_id) || [];
for (var i = 0; i < history.length; i++) {
  if (history[i].id == request_id) {
    history[i].status = "❌ Reddedildi";
    break;
  }
}
User.setProperty("withdraw_history", history, "json", req.user_id);

// 🔹 Kullanıcıya bilgi ver
Bot.sendMessageToChatWithId(req.user_id,
  "❌ Çekim talebiniz reddedildi.\n" +
  "💰 Tutar: " + req.amount + " " + (bot.currency || "USDT")
);

// 🔹 Admin paneline bilgi
Bot.sendMessage("❌ Talep #" + request_id + " reddedildi.");
