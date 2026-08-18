# ข้อสอบปฏิบัติปลายภาค (Final Exam)
## วิชาการประยุกต์ใช้งาน Docker และ Docker Compose

---

## สถานการณ์จำลอง (Scenario)

องค์กรด้านสิ่งแวดล้อมต้องการติดตั้งระบบ **"Air Quality & Weather Monitoring Dashboard"** (แดชบอร์ดติดตามสภาพอากาศและค่าฝุ่น PM2.5) บนเซิร์ฟเวอร์ภายในองค์กร โดยแยกเป็น 2 ส่วนหลัก:

| ส่วนประกอบ | เทคโนโลยี | หน้าที่ |
|-----------|----------|--------|
| **Backend API** | Node.js + Express | ให้บริการ REST API ข้อมูลสถานีตรวจวัดสภาพอากาศ |
| **Frontend Web** | Static HTML/CSS/JS + Nginx | แสดงผลแดชบอร์ดบนเว็บเบราว์เซอร์ |

โค้ด Backend และ Frontend **ถูกเตรียมไว้ให้แล้ว** นักศึกษาต้องทำหน้าที่ **Containerize** แต่ละส่วนและเชื่อมต่อด้วย **Docker Compose** เท่านั้น

---

## โครงสร้างโปรเจกต์

```
final-exam-docker/
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── .dockerignore
│   └── Dockerfile          ← นักศึกษาต้องสร้าง
├── frontend/
│   ├── assets/
│   │   ├── css/style.css
│   │   └── js/app.js
│   ├── index.html
│   ├── detail.html
│   ├── nginx.conf
│   └── Dockerfile          ← นักศึกษาต้องสร้าง
└── docker-compose.yml      ← นักศึกษาต้องสร้าง
```

---

## ข้อกำหนดทางเทคนิค

### พอร์ต (Ports) — ห้ามเปลี่ยน

| Service | Container Port | Host Port (Map ออก) |
|---------|---------------|---------------------|
| Backend | 4500 | **4500** |
| Frontend (Nginx) | 80 | **9090** |

> **หมายเหตุ:** ใช้พอร์ต 4500 และ 9090 เพื่อหลีกเลี่ยงการชนกับพอร์ตยอดนิยม (80, 3000, 5000, 8080) บนเครื่องนักศึกษา

### ชื่อ Container

- Backend: `exam-backend-[รหัสนักศึกษา]` (เช่น `exam-backend-6512345678`)
- Frontend: `exam-frontend-[รหัสนักศึกษา]` (เช่น `exam-frontend-6512345678`)

---

## งานที่นักศึกษาต้องทำ (3 ข้อ)

### ข้อ 1: สร้าง `backend/Dockerfile`

สร้างไฟล์ `backend/Dockerfile` ตามสเปกดังนี้:

| ขั้นตอน | รายละเอียด |
|--------|-----------|
| Base Image | `node:20-alpine` |
| WORKDIR | `/app` |
| COPY | คัดลอก `package*.json` ก่อน แล้ว `RUN npm install --production` |
| COPY | คัดลอกไฟล์ที่เหลือทั้งหมด |
| EXPOSE | `4500` |
| CMD | `["node", "server.js"]` |

**API Endpoints ที่ Backend ให้บริการ (สำหรับทดสอบ):**

- `GET http://localhost:4500/api/stations` — รายการสถานีทั้งหมด
- `GET http://localhost:4500/api/stations/:id` — รายละเอียดสถานีตาม id
- `GET http://localhost:4500/api/system-info` — ข้อมูล hostname, platform, exam_title

---

### ข้อ 2: สร้าง `frontend/Dockerfile`

สร้างไฟล์ `frontend/Dockerfile` ให้ Nginx serve static files ได้ถูกต้อง:

| ขั้นตอน | รายละเอียด |
|--------|-----------|
| Base Image | `nginx:alpine` |
| COPY | คัดลอกไฟล์/โฟลเดอร์ frontend ทั้งหมด (HTML, assets/css, assets/js) ไปยัง `/usr/share/nginx/html` |
| COPY | คัดลอก `nginx.conf` ไปยัง `/etc/nginx/conf.d/default.conf` |
| EXPOSE | `80` |

> **สำคัญ:** ต้อง Copy ไฟล์ `assets/css/style.css` และ `assets/js/app.js` ให้ครบ มิฉะนั้นหน้าเว็บจะไม่มีสไตล์และ JavaScript ทำงาน

---

### ข้อ 3: สร้าง `docker-compose.yml`

สร้างไฟล์ `docker-compose.yml` ที่ root ของโปรเจกต์ โดยมี 2 services:

#### Service: `backend`
- `build.context`: `./backend`
- `container_name`: `exam-backend-[รหัสนักศึกษา]`
- `ports`: `"4500:4500"`
- `environment`:
  - `PORT=4500`
  - `EXAM_TITLE=Final Exam 2026`
- `restart`: `always`

#### Service: `frontend`
- `build.context`: `./frontend`
- `container_name`: `exam-frontend-[รหัสนักศึกษา]`
- `ports`: `"9090:80"`
- `depends_on`: `backend`
- `restart`: `always`

---

## คำสั่งทดสอบการส่งงาน

เปิด Terminal ที่โฟลเดอร์ `final-exam-docker/` แล้วรันคำสั่งตามลำดับ:

### 1. Build และ Start ระบบ

```bash
docker compose up -d --build
```

### 2. ตรวจสอบสถานะ Container

```bash
docker compose ps
```

ผลลัพธ์ที่คาดหวัง: ทั้ง `backend` และ `frontend` มีสถานะ **Up** / **running**

### 3. ทดสอบ Backend API

```bash
curl http://localhost:4500/api/stations
curl http://localhost:4500/api/system-info
```

### 4. ทดสอบ Frontend บนเบราว์เซอร์

เปิดเบราว์เซอร์ไปที่:

```
http://localhost:9090
```

**เกณฑ์ผ่านขั้นต่ำ:**
- หน้าเว็บแสดง Dark Theme Dashboard
- แสดงข้อมูล System Info (Hostname, Platform, Exam Title)
- แสดงการ์ดสถานีตรวจวัด 4 จุด (PM2.5, AQI, Temp, Humidity)
- คลิกการ์ดแล้วเข้าหน้า `detail.html` ได้
- CSS และ JavaScript ทำงานครบ (ไม่ใช่หน้า HTML เปล่า)

### 5. หยุดระบบ (เมื่อเสร็จสิ้น)

```bash
docker compose down
```

---

## สิ่งที่ห้ามทำ

- ห้ามแก้ไขไฟล์ `server.js`, `app.js`, `index.html`, `detail.html`, `style.css`, `nginx.conf` (ยกเว้นได้รับอนุญาตจากอาจารย์)
- ห้ามเปลี่ยนพอร์ต Host จาก 4500 และ 9090
- ห้ามใช้พอร์ต 80, 3000, 5000, 8080 สำหรับ Map ออกภายนอก
- ห้าม Copy ไฟล์เฉลย (`*.solution`) มาใช้โดยตรง

---

## การส่งงาน

1. บีบอัดโฟลเดอร์ `final-exam-docker/` เป็นไฟล์ `.zip`
2. ตั้งชื่อไฟล์: `[รหัสนักศึกษา]_docker_final_exam.zip`
3. ส่งตามช่องทางที่อาจารย์กำหนด **ภายในเวลาที่กำหนด**

ไฟล์ที่ต้องมีใน zip:
- `backend/Dockerfile`
- `frontend/Dockerfile`
- `docker-compose.yml`

---

## คะแนนเต็ม: 100 คะแนน

ดูรายละเอียดเกณฑ์การให้คะแนนใน `GRADING_CRITERIA.md` (สำหรับอาจารย์)

---

**Good luck! 🐳**
