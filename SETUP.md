# คู่มือเปิดใช้งาน Google Login และตั้งค่า Auth URLs — work calculator

ฐานข้อมูล Supabase (`fufpbqtcfoagywosicrx`), ตาราง, RLS Policies และระบบโฮสติ้งบน Vercel ถูกตั้งค่าเรียบร้อยแล้ว เหลือเพียงขั้นตอนการใส่ **Google OAuth Client ID / Client Secret** และอัปเดต **Auth Redirect URLs** บน Supabase Dashboard ดังนี้ครับ

---

## 1. ตั้งค่า Site URL และ Redirect URLs บน Supabase (สำคัญสำหรับ Email และ Google Login)

1. เปิดหน้าตั้งค่า URL ของโปรเจกต์นี้โดยตรง:
   https://supabase.com/dashboard/project/fufpbqtcfoagywosicrx/auth/url-configuration
2. ตั้งค่า **Site URL** เป็น:
   ```text
   https://work-calculator-sackkxm.vercel.app
   ```
3. ในหัวข้อ **Redirect URLs** กด **Add URL** เพิ่มครบทั้ง 2 รายการนี้:
   ```text
   http://localhost:3000/auth/callback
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
   - **Authorized JavaScript origins** (เพิ่มทั้ง 2 URL):
     ```text
     http://localhost:3000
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

## 3. การรันบนเครื่อง (Local Development)

ไฟล์ `.env.local` ถูกสร้างและเชื่อมกับโปรเจกต์ Supabase จริงไว้ให้แล้ว (และถูกกันไม่ให้ commit ใน `.gitignore`) สามารถรันทดสอบได้ทันที:

```bash
npm run dev
```

จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:3000`
