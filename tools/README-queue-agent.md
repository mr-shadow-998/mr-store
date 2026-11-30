# MR Store Desktop Queue Agent

1. Google AI Studio kholein: https://aistudio.google.com/app/apikey
2. Create API key par click karein. Sirf free-tier eligible project use karein; billing/payment method enable na karein.
3. Agar Gemini API key mil jaye to copy karein. Isay ChatGPT, que.txt, ans.txt, help.txt, GitHub ya kisi public file mein paste na karein.
4. start-agent.bat ko Desktop par download/save karein aur double-click karein. Clipboard mein key ho to Windows DPAPI CurrentUser se encrypt hogi aur clipboard clear kar di jayegi. Key na ho to watcher monitor-only mode mein install hoga; key baad mein copy karke launcher dobara chalaya ja sakta hai.
5. Windows Task Scheduler mein MR Store Queue Agent task banega. PC on aur Windows account logged in hona chahiye.
6. Desktop que.txt mein nayi instruction likhein. Har 60 seconds mein queue check hogi. Jawab ans.txt mein aur blocker help.txt mein aayega.
7. Purani queue ko setup ke waqt process nahi kiya jata. Setup ke baad que.txt ko edit karke naya task dein.
8. Stop karne ke liye Desktop\MR-Store-Agent\STOP_AGENT naam ki empty file banayein.

Security limits:
- Agent sirf MR Store workspace ki text/code files edit kar sakta hai, approved public HTTPS pages read/open kar sakta hai aur JS syntax check kar sakta hai.
- Agent Gmail content, Chrome login cookies, passwords, OTPs, CNIC, banking/order details, purchases, email sending, GitHub publishing ya Supabase settings ko access/change nahi karta.
- Agent Chrome mein approved site open kar sakta hai, lekin signed-in Chrome tabs par clicks ya authenticated actions automate nahi karta.
- Agent ChatGPT ko khud wake/message nahi kar sakta. ChatGPT se kaam continue karwane ke liye is conversation mein wapas aa kar queue read karne ko kahein.
- Google Gemini free tier ki availability aur limits account/project ke mutabiq badal sakti hain. 403/free-tier unavailable aaye to billing enable na karein; help.txt mein error record karein.
