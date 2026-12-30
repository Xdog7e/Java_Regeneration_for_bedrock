# Java_Regeneration

Behavior Pack สำหรับ **Minecraft Bedrock Edition 26.71** (รองรับมือถือ) ที่เพิ่มระบบฟื้นฟูเลือดเร็วแบบ Java Edition และการแสดงค่า Saturation บน Action Bar โดยใช้ **`@minecraft/server` Stable API (`2.12.0`) เท่านั้น**

- ไม่ใช้ Beta APIs
- ไม่ต้องเปิด Experimental Toggles
- ไม่ใช้ `player.json`

## ฟีเจอร์หลัก
1. **Java-style Fast Regeneration (ทุก 12 ticks = 0.6 วินาที)**
   - ทำงานเมื่อครบทุกเงื่อนไข:
     - โหมดเกมเป็น `Survival` หรือ `Adventure`
     - `naturalRegeneration` เป็น `true`
     - ผู้เล่นยังมีชีวิตอยู่ และเลือดต่ำกว่าสูงสุด
     - ความหิว (Hunger) = `20` และ Saturation > `0`
   - สูตรคำนวณ:
     - `heal = min(1, saturation / 1.5, maxHealth - health)`
     - `health += heal`
     - `saturation -= heal * 1.5`
   - คงระบบฟื้นฟูเลือดช้าแบบ Vanilla ไว้ตามเดิม
2. **Saturation Display (ทุก 10 ticks = 0.5 วินาที)**
   - แสดงข้อความบน Action Bar รูปแบบ `Saturation: 7.5 / 20` (ทศนิยม 1 ตำแหน่ง)
   - แสดงเฉพาะโหมด `Survival` และ `Adventure`

## โครงสร้างไฟล์
```text
Java_Regeneration/
├── Java_Regeneration/
│   ├── manifest.json
│   ├── pack_icon.png
│   └── scripts/
│       └── main.js
├── Java_Regeneration.mcaddon
└── README.md
```

## วิธีติดตั้งบนมือถือ (iOS / Android)
1. ดาวน์โหลดไฟล์ `Java_Regeneration.mcaddon` ลงในเครื่อง
2. เปิดไฟล์ด้วยแอปจัดการไฟล์ (Files / File Manager) แล้วเลือกเปิดด้วย **Minecraft**
3. รอเกมแจ้งข้อความ **Import started** → **Successfully imported Java_Regeneration**
4. ไปที่การตั้งค่าโลก (Edit World) → **Behavior Packs** → เปิดใช้งาน **Java_Regeneration** (ไม่ต้องเปิด Beta APIs หรือ Experiments)

## วิธีทดสอบในเกม
1. **Full hunger + saturation**: อยู่ในโหมด Survival กินอาหารให้ Hunger เต็ม (20) และมี Saturation > 0 (เช่น Steak หรือ Golden Carrot) แล้วลดเลือด (เช่น ตกจากที่สูง) สังเกตเลือดจะฟื้น +1 HP ทุก ~0.6 วินาที และค่า Saturation บน Action Bar ลดลงครั้งละ 1.5
2. **Saturation 0 หรือ Hunger < 20**: วิ่ง/กระโดดจน Saturation เป็น `0.0` หรือ Hunger ลดต่ำกว่า 20 เลือดจะไม่ฟื้นเร็ว
3. **Creative mode / `naturalRegeneration false`**:
   - สลับเป็น Creative → ข้อความ Saturation จะไม่แสดงและไม่ฟื้นเลือด
   - ใช้คำสั่ง `/gamerule naturalRegeneration false` → เลือดจะไม่ฟื้น แม้ Hunger เต็มและมี Saturation > 0
4. **ผู้เล่นหลายคน**: เข้าโลกพร้อมกัน 2 คน ให้แต่ละคนมีค่าเลือด/ความหิว/Saturation ต่างกัน ทั้งสองคนจะฟื้นเลือดและแสดงค่า Saturation แยกกันอิสระ
