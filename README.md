# Томьёоны дэвтэр

1–12-р ангийн математик, хэмжих нэгжийн томьёог хайх, анги болон хичээлээр шүүх,
дуртай томьёогоо хадгалах, квадрат тэгшитгэл бодох, богино сорил ажиллуулах
вэбийн эхний demo хувилбар.

## Технологи

- Frontend: React, Next.js, TypeScript
- Backend: Supabase (Postgres, Row Level Security, migrations)
- Runtime/package manager: Node.js, npm

## Эхлүүлэх

Node.js 20.9+ болон npm суулгасны дараа төслийн хавтсанд:

```bash
npm install
npm run dev
```

Хөгжүүлэлтийн сервер `http://localhost:3000` дээр ажиллана.

## Supabase тохируулах

1. `npx supabase@latest login` командаар CLI-д нэвтэрнэ.
2. `npx supabase@latest link --project-ref <project-ref>` командаар үүлэн төслөө холбоно.
3. `npx supabase@latest db push` командаар `supabase/migrations` дахь схемийг оруулна.
4. `.env.example` файлыг `.env.local` болгон хуулж, Supabase URL болон publishable key-г бөглөнө.
5. Supabase Dashboard → Authentication → Sign In / Providers хэсэгт Anonymous Sign-Ins-ийг
   идэвхжүүлнэ.

Supabase тохируулаагүй үед томьёо, шүүлтүүр, хадгалалт, бодогч, сорил локал байдлаар
ажиллана. Supabase холбогдсон үед томьёог `formulas` хүснэгтээс уншиж, browser-ийн
anonymous хэрэглэгчийн favorites, сорилын оноог профайлд, санал хүсэлтийг `feedback`
хүснэгтэд хадгална. Migration бүрэн ажиллуулаагүй бол эхлээд хоёр SQL migration-ийг
Supabase Dashboard-ийн SQL Editor-оор дарааллаар ажиллуулах эсвэл `npx supabase@latest
db push` ашиглана.
