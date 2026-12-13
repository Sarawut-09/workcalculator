# คู่มือเปิดใช้งาน Google Login และตั้งค่า Auth URLs — work calculator

ฐานข้อมูล Supabase (`fufpbqtcfoagywosicrx`), ตาราง, RLS Policies และเว็บแอปบน Vercel Production พร้อมใช้งานแล้ว เหลือเพียงขั้นตอนตั้งค่า **Auth Redirect URLs** และใส่ **Google OAuth Client ID / Client Secret** บน Supabase Dashboard ดังนี้ครับ

---

## 1. ตั้งค่า Site URL และ Redirect URLs บน Supabase (สำคัญสำหรับ Email และ Google Login)

1. เปิดหน้าตั้งค่า URL ของโปรเจกต์นี้โดยตรง:
   https://supabase.com/dashboard/project/fufpbqtcfoagywosicrx/auth/url-configuration
2. ตั้งค่า **Site URL** เป็น:
   ```text
   https://work-calculator-khaki.vercel.app
   ```
3. ในหัวข้อ **Redirect URLs** กด **Add URL** เพิ่มรายการต่อไปนี้:
   ```text
   http://localhost:3000/auth/callback
   https://work-calculator-khaki.vercel.app/auth/callback
   https://work-calculator-sackkxm.vercel.app/auth/callback
   ```
4. กด **Save**

---

## 2. เปิดใช้งานการเข้าสู่ระบบด้วย Google (Google OAuth)

### ขั้นตอน A: สร้าง Client ID และ Client Secret บน Google Cloud Console
1. ไปที่ [Google Cloud Console — Credentials](https://console.cloud.google.com/apis/credentials) (หากยังไม่เคยตั้งค่า OAuth consent screen ให้เลือก **External** และกรอกชื่อแอป `work calculator` ก่อน)
2. กด **+ Create Credentials** > เลือก **OAuth client ID**
   - **Application type**: เลือก **Web application**
   - **Name**: `work calculator`
   - **Authorized JavaScript origins** (เพิ่ม URL ต่อไปนี้):
     ```text
     http://localhost:3000
     https://work-calculator-khaki.vercel.app
     https://work-calculator-sackkxm.vercel.app
     ```
   - **Authorized redirect URIs** (คัดลอก Callback URL ของ Supabase ด้านล่างนี้ไปวาง):
     ```text
     https://fufpbqtcfoagywosicrx.supabase.co/auth/v1/callback
     ```
3. กด **Create** แล้วคัดลอก **Client ID** และ **Client Secret**

### ขั้นตอน B: วาง Client ID และ Client Secret ใน Supabase
1. เปิดหน้าตั้งค่า Providers ของโปรเจกต์นี้:
   https://supabase.com/dashboard/project/fufpbqtcfoagywosicrx/auth/providers
2. คลิกเลือก **Google** แล้วเปิดสวิตช์ **Enable Sign in with Google**
3. วาง **Client ID** และ **Client Secret** ที่ได้จากขั้นตอน A
4. กด **Save**

---

## 3. การ Push โค้ดขึ้น GitHub Repository (Private)

โค้ดทั้งหมดถูก Commit ไว้บน Branch `main` ในเครื่องเรียบร้อยแล้ว (โดยกัน `.env.local` ไว้ใน `.gitignore`) หากต้องการ Push ขึ้น GitHub Private Repo ชื่อ `work-calculator` ให้ Refresh สิทธิ์ `gh` แล้วรันคำสั่งนี้ครั้งเดียว:

```bash
gh auth login -h github.com
gh repo create work-calculator --private --source=. --remote=origin --push
```

---

## 4. การรันบนเครื่อง (Local Development)

```bash
npm run dev
```

เปิดเบราว์เซอร์ไปที่ `http://localhost:3000`
