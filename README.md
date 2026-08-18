# ข้อสอบปฏิบัติปลายภาค — Docker & Docker Compose

แดชบอร์ด **Air Quality & Weather Monitoring** (สภาพอากาศและค่าฝุ่น PM2.5)

## เริ่มต้นที่นี่

อ่านใบโจทย์ครบถ้วนใน **[EXAM_INSTRUCTION.md](./EXAM_INSTRUCTION.md)**

## สิ่งที่คุณต้องสร้างเอง (3 ไฟล์)

1. `backend/Dockerfile`
2. `frontend/Dockerfile`
3. `docker-compose.yml`

## พอร์ตที่ใช้ (ห้ามเปลี่ยน)

| Service  | Host Port |
|----------|-----------|
| Backend  | **4500**  |
| Frontend | **9090**  |

## ทดสอบก่อนส่งงาน

```bash
docker compose up -d --build
docker compose ps
```

- Frontend: http://localhost:9090
- Backend API: http://localhost:4500/api/stations
