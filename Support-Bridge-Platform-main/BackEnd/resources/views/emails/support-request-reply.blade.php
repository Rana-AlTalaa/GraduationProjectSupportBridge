<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>رد الدعم الفني</title></head>
<body style="margin:0;background:#f3f7fc;font-family:Arial,sans-serif;color:#10243e">
<div style="max-width:600px;margin:32px auto;background:#fff;border-radius:18px;overflow:hidden;box-shadow:0 8px 30px #0b4f8618">
<div style="padding:24px;color:#fff;background:linear-gradient(90deg,#0875d1,#03947c)"><h1 style="margin:0;font-size:24px">جسر الدعم</h1><p style="margin:8px 0 0">رد فريق الدعم الفني</p></div>
<div style="padding:28px"><p>مرحبًا {{ $supportRequest->name }}،</p><p style="line-height:1.8">شكرًا لتواصلك معنا. هذا رد فريق الدعم على رسالتك:</p><div style="padding:18px;border-radius:12px;background:#edf6fb;line-height:1.9;white-space:pre-line">{{ $reply }}</div><p style="margin-top:24px;color:#617087">رسالتك الأصلية: {{ $supportRequest->message }}</p></div>
</div></body></html>
