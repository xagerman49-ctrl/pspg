/*CMD
  command: approveWithdraw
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

// Komut: approveWithdraw <request_id>
if (!params) return Bot.sendMessage("❌ Lütfen talep ID'si girin. Örnek: approveWithdraw 123456");

var request_id = params; 
var req = Bot.getProperty("withdraw_" + request_id, "json");

if (!req) return Bot.sendMessage("❌ Bu çekim talebi bulunamadı.");
if (req.status !== "Beklemede") return Bot.sendMessage("❌ Bu talep zaten işleme alınmış.");

// 🔹 Kullanıcının balance kaynağı (doğru şekilde)
var res = Libs.ResourcesLib.anotherUserRes("balance", req.user_id);

var total = parseFloat(req.amount) + parseFloat(req.commission);

// Bakiye yeterli mi?
if (res.value() < total) {
  return Bot.sendMessage("❌ Kullanıcının bakiyesi yetersiz, çekim onaylanamadı.");
}

// 🔹 Bakiye düş
res.add(-total);

// 🔹 Talep durumunu güncelle
req.status = "Onaylandı";
Bot.setProperty("withdraw_" + request_id, req, "json");

// 🔹 Kullanıcı çekim geçmişini güncelle
var history = User.getProperty("withdraw_history", req.user_id) || [];
for (var i = 0; i < history.length; i++) {
  if (history[i].id == request_id) {
    history[i].status = "✅ Onaylandı";
    break;
  }
}
User.setProperty("withdraw_history", history, "json", req.user_id);

// 🔹 Kullanıcıya bilgi ver
Bot.sendMessageToChatWithId(req.user_id,
  "✅ Çekim talebiniz onaylandı.\n" +
  "💰 Tutar: " + req.amount + " " + (bot.currency || "USDT") + "\n" +
  "💸 Komisyon: " + req.commission + " " + (bot.currency || "USDT")
);

// 🔹 Admin paneline bilgi
Bot.sendMessage("✅ Talep #" + request_id + " onaylandı.\nKullanıcı bakiyesi güncellendi.");
