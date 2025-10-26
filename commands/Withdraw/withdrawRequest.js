/*CMD
  command: withdrawRequest
  help: 
  need_reply: true
  auto_retry_time: 
  folder: Withdraw

  <<ANSWER

  ANSWER

  <<KEYBOARD

  KEYBOARD
  aliases: 
  group: 
CMD*/

try {
  if (!message) return Bot.sendMessage("❌ Lütfen tutarı girin.");

  var amount = parseFloat((message + "").trim());
  if (isNaN(amount) || amount <= 0) return Bot.sendMessage("❌ Geçerli bir tutar girin (örnek: 50).");

  var minimum_withdraw = AdminPanel.getFieldValue({ panel_name: "AdminInfo", field_name: "minimum_withdraw" }) || 0;
  var bal = Libs.ResourcesLib.userRes("balance").value();

  if (amount < minimum_withdraw) return Bot.sendMessage("❌ Minimum çekim tutarı: " + minimum_withdraw + " " + (bot.currency || "USDT"));
  if (bal < amount) return Bot.sendMessage("❌ Bakiyeniz yetersiz. Mevcut bakiye: " + bal + " " + (bot.currency || "USDT"));

  var lastDepositDate = User.getProperty("lastDepositDate");
  var now = new Date();
  var commission = 0;
  var commission_note = "";

  if (lastDepositDate) {
    var diffDays = Math.floor((now - new Date(lastDepositDate)) / (1000 * 60 * 60 * 24));
    if (diffDays < 3) return Bot.sendMessage("⏳ Son depozitten bu yana sadece " + (3 - diffDays) + " gün geçti. Çekim yapabilmek için 3 tam gün geçmesi gerekiyor.");
    if (diffDays < 30) {
      commission = amount * 0.15;
      commission_note = "⚠️ Son depozitten 30 gün geçmediği için %15 komisyon uygulanacaktır: " + commission.toFixed(2) + " " + (bot.currency || "USDT");
    }
  }

  // 🔹 Çekim talebi kaydediliyor, bakiye henüz düşmüyor
  var request_id = Math.floor(Math.random() * 900000) + 100000;
  var data = {
    id: request_id,
    user_id: user.telegramid,
    username: user.username || "",
    first_name: user.first_name || "",
    amount: amount.toFixed(2),
    commission: commission.toFixed(2),
    wallet: user.wallet || "",
    created: now.toLocaleString(),
    status: "Beklemede",
    commission_note: commission_note
  };

  Bot.setProperty("withdraw_" + request_id, data, "json");

  // 🔹 Geçmişe ekle
  var history = User.getProperty("withdraw_history") || [];
  history.unshift({
    id: request_id,
    amount: data.amount,
    commission: data.commission,
    wallet: data.wallet,
    status: "🕓 Beklemede",
    date: data.created
  });
  if (history.length > 10) history.pop();
  User.setProperty("withdraw_history", history, "json");

  // 🔹 Admin bildirim
  var text =
    "💼 *Yeni Çekim Talebi* (#" + request_id + ")\n\n" +
    "👤 Kullanıcı: " + data.first_name + (data.username ? " (@" + data.username + ")" : "") + "\n" +
    "🆔 Telegram ID: `" + data.user_id + "`\n" +
    "💰 Tutar: " + data.amount + " " + (bot.currency || "USDT") + "\n" +
    "💸 Komisyon: " + data.commission + " " + (bot.currency || "USDT") + "\n" +
    (commission_note ? commission_note + "\n" : "") +
    "🔗 Cüzdan: `" + data.wallet + "`\n\n" +
    "_Lütfen onaylayın veya reddedin._";

  var buttons = [
    [
      { title: "✅ Onayla", command: "approveWithdraw " + request_id },
      { title: "❌ Reddet", command: "rejectWithdraw " + request_id }
    ]
  ];

  var ADMIN_IDS = [8486524548];
  for (var i = 0; i < ADMIN_IDS.length; i++) {
    Bot.sendInlineKeyboardToChatWithId(ADMIN_IDS[i], buttons, text);
  }

  Bot.sendMessage("✅ Çekim talebiniz kaydedildi. Admin onayı bekleniyor.");

} catch (e) {
  Bot.sendMessage("Hata oluştu 😢. Hata raporu gönderildi");
  var ADM = [8486524548];
  for (var j = 0; j < ADM.length; j++) {
    Bot.sendMessageToChatWithId(ADM[j], "withdrawRequest işleminde hata:\n" + (e.stack || e));
  }
}
