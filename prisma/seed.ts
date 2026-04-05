import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Helper function for SQLite compatibility (no createMany support)
async function createLessons(lessons: any[]) {
  for (const lesson of lessons) {
    await prisma.lesson.create({ data: lesson });
  }
}

async function main() {
  console.log("🌱 Starting seed...");

  // ========================================
  // IT ESSENTIALS PATH
  // ========================================
  const itEssentials = await prisma.learningPath.upsert({
    where: { slug: "it-essentials" },
    update: {},
    create: {
      title: "IT Essentials",
      description:
        "Complete fundamentals for beginners covering Hardware and Operating Systems.",
      description_az:
        "Yeni başlayanlar üçün Hardware və Əməliyyat Sistemləri əsaslarını əhatə edən tam fundamental kurs.",
      slug: "it-essentials",
      level: "Beginner",
      published: true,
    },
  });

  // Module 1: Computer Hardware & Assembly
  const itModule1 = await prisma.module.create({
    data: {
      title: "Computer Hardware & Assembly",
      description: "Komponentlər, CPU, RAM, Disk və yığım prosesi",
      order: 1,
      learningPathId: itEssentials.id,
    },
  });

  await createLessons([
    {
      title: "Kompüter Komponentlərinə Giriş",
      content: `# Kompüter Komponentlərinə Giriş

## Əsas Komponentlər

Müasir kompüterlər bir neçə əsas komponentdən ibarətdir:

### 1. CPU (Central Processing Unit)
CPU kompüterin "beyni"dir. Bütün hesablamaları və əmrləri icra edir.

**Əsas xüsusiyyətlər:**
- Clock Speed (GHz ilə ölçülür)
- Core sayı (dual-core, quad-core, və s.)
- Cache yaddaşı (L1, L2, L3)

### 2. RAM (Random Access Memory)
Müvəqqəti yaddaş növü. Kompüter işləyərkən məlumatları saxlayır.

**Növləri:**
- DDR3
- DDR4
- DDR5

### 3. Storage (Saxlama)
Daimi məlumat saxlama üçün istifadə olunur.

**Növləri:**
- HDD (Hard Disk Drive) - mexaniki
- SSD (Solid State Drive) - daha sürətli
- NVMe - ən sürətli SSD növü

### 4. Motherboard
Bütün komponentləri birləşdirən əsas platadır.

## Praktiki Məsləhətlər

Kompüter seçərkən diqqət edilməli məqamlar:
1. İstifadə məqsədinə uyğun CPU seçin
2. Minimum 8GB RAM tövsiyə olunur
3. SSD mütləq istifadə edin (sistem sürəti üçün)`,
      type: "TEXT",
      order: 1,
      xp: 10,
      moduleId: itModule1.id,
    },
    {
      title: "CPU və RAM Texnologiyaları",
      content: `# CPU və RAM Texnologiyaları

## CPU Arxitekturası

### Intel vs AMD
- **Intel**: Core i3, i5, i7, i9 seriyaları
- **AMD**: Ryzen 3, 5, 7, 9 seriyaları

### CPU Parametrləri
- **Base Clock**: Əsas iş tezliyi
- **Boost Clock**: Maksimum tezlik
- **TDP**: İstilik ayrılması (Watt)

## RAM Texnologiyası

### DDR4 vs DDR5
| Xüsusiyyət | DDR4 | DDR5 |
|------------|------|------|
| Sürət | 2133-3200 MHz | 4800-6400 MHz |
| Gərginlik | 1.2V | 1.1V |
| Kanal | Dual | Dual |

### Dual Channel Konfiqurasiyası
İki RAM modulu eyni vaxtda işləyərək performansı artırır.

**Quraşdırma qaydası:**
1. Eyni həcmli modullar istifadə edin
2. Motherboard-da eyni rəngli slotlara quraşdırın
3. BIOS-da XMP/DOCP profili aktivləşdirin`,
      type: "TEXT",
      order: 2,
      xp: 15,
      moduleId: itModule1.id,
    },
    {
      title: "Storage Sistemləri və Seçim",
      content: `# Storage Sistemləri

## HDD (Hard Disk Drive)

### Üstünlükləri
- Ucuz qiymət
- Böyük həcmlər (4TB+)
- Uzun ömür

### Çatışmazlıqları
- Yavaş oxuma/yazma sürəti
- Mexaniki hissələr (zədələnmə riski)
- Səs-küy

## SSD (Solid State Drive)

### SATA SSD
- 550 MB/s oxuma sürəti
- HDD-dən 5-10 dəfə sürətli
- 2.5" form faktor

### NVMe SSD
- 3500+ MB/s oxuma sürəti
- M.2 form faktor
- PCIe interfeysi

## Tövsiyələr

**Optimal konfiqurasiya:**
- 256GB NVMe SSD (əməliyyat sistemi)
- 1-2TB HDD/SATA SSD (məlumat saxlama)

**Qiymət/Performans:**
- Gündəlik istifadə: 500GB SATA SSD
- Gaming/Professional: 1TB NVMe SSD`,
      type: "TEXT",
      order: 3,
      xp: 15,
      moduleId: itModule1.id,
    },
    {
      title: "Lab: Kompüter Yığımı Simulyasiyası",
      content: `# Lab: Kompüter Yığımı

## Məqsəd
Virtual mühitdə kompüter komponentlərini düzgün ardıcıllıqla yığmaq.

## Addımlar

### 1. Hazırlıq
- Statik elektrikdən qorunma
- Alətlərin hazırlanması (tornavida, termopasta)
- İş yerinin təmizlənməsi

### 2. Motherboard Quraşdırılması
1. I/O Shield-i case-ə quraşdırın
2. Standoff-ları düzgün yerləşdirin
3. Motherboard-ı ehtiyatla yerləşdirin
4. Bütün vintləri bərkidin

### 3. CPU Quraşdırılması
1. CPU socket-in qıfılını açın
2. CPU-nu düzgün istiqamətdə yerləşdirin
3. Termopasta tətbiq edin
4. Cooler-i quraşdırın

### 4. RAM Quraşdırılması
1. Dual channel üçün düzgün slotları seçin
2. Klipləri açın
3. RAM-ı düzgün istiqamətdə basın

### 5. Storage və PSU
1. SSD/HDD-ni quraşdırın
2. PSU-nu yerləşdirin
3. Bütün kabelləri bağlayın

## Yoxlama
- Bütün kabellər bağlıdır?
- Cooler işləyir?
- POST ekranı görünür?`,
      type: "LAB",
      order: 4,
      xp: 30,
      moduleId: itModule1.id,
    },
  ]);

  // Create Quiz for Module 1
  await prisma.quiz.upsert({
    where: { moduleId: itModule1.id },
    update: {},
    create: {
      title: "IT Essentials Quiz",
      moduleId: itModule1.id,
      questions: {
        create: [
          {
            text: 'Kompüterin "beyni" hesab olunan komponent hansıdır?',
            options: JSON.stringify(["RAM", "CPU", "HDD", "GPU"]),
            correctAnswer: "CPU",
            points: 20,
          },
          {
            text: "Daimi yaddaş qurğusu hansıdır?",
            options: JSON.stringify(["RAM", "Cache", "HDD", "Register"]),
            correctAnswer: "HDD",
            points: 20,
          },
          {
            text: "Hansı əməliyyat sistemi açıq mənbəlidir (open source)?",
            options: JSON.stringify(["Windows", "macOS", "Linux", "iOS"]),
            correctAnswer: "Linux",
            points: 20,
          },
          {
            text: "BIOS nədir?",
            options: JSON.stringify([
              "Basic Input/Output System",
              "Binary Input Operating System",
              "Basic Internet Operating System",
              "Big Input Output Storage",
            ]),
            correctAnswer: "Basic Input/Output System",
            points: 20,
          },
          {
            text: "Hansı interfeys ən sürətli məlumat ötürməsini təmin edir?",
            options: JSON.stringify(["SATA 3", "USB 2.0", "NVMe", "IDE"]),
            correctAnswer: "NVMe",
            points: 20,
          },
        ],
      },
    },
  });

  // Module 2: Windows & Linux Fundamentals
  const itModule2 = await prisma.module.create({
    data: {
      title: "Windows & Linux Fundamentals",
      description: "OS quraşdırılması, CLI əsasları",
      order: 2,
      learningPathId: itEssentials.id,
    },
  });

  await createLessons([
    {
      title: "Əməliyyat Sistemlərinə Giriş",
      content: `# Əməliyyat Sistemləri

## OS Nədir?

Əməliyyat Sistemi (Operating System) hardware və istifadəçi arasında körpüdür.

### Əsas Funksiyalar
1. **Process Management** - Proqramların idarə edilməsi
2. **Memory Management** - Yaddaş bölgüsü
3. **File System** - Fayl strukturu
4. **Device Management** - Avadanlıq idarəetməsi

## Populyar OS-lər

### Windows
- İstifadəçi dostu interfeys
- Geniş proqram dəstəyi
- Gaming üçün optimal

### Linux
- Açıq mənbə
- Yüksək təhlükəsizlik
- Server mühitləri üçün ideal

### macOS
- Apple ekosistemi
- Kreativ işlər üçün
- Unix əsaslı`,
      type: "TEXT",
      order: 1,
      xp: 10,
      moduleId: itModule2.id,
    },
    {
      title: "Windows Quraşdırılması və Konfiqurasiyası",
      content: `# Windows Quraşdırılması

## Quraşdırma Prosesi

### 1. Hazırlıq
- Windows ISO faylını yükləyin
- Bootable USB yaradın (Rufus ilə)
- Lisenziya açarını hazırlayın

### 2. BIOS/UEFI Parametrləri
- Boot Priority-ni USB-yə dəyişin
- Secure Boot parametrlərini yoxlayın
- SATA Mode (AHCI/RAID)

### 3. Quraşdırma Addımları
1. Dil və klaviatura seçimi
2. "Install Now" düyməsi
3. Lisenziya açarı daxil edilməsi
4. Partition yaradılması
5. Quraşdırma prosesi (15-30 dəq)

## İlk Konfiqurasiya

### Driver Quraşdırılması
- Chipset drivers
- GPU drivers (NVIDIA/AMD)
- Audio drivers
- Network drivers

### Windows Update
\`\`\`
Settings → Update & Security → Windows Update
\`\`\`

### Əsas Proqramlar
- Web browser (Chrome, Firefox)
- Antivirus (Windows Defender kifayətdir)
- Compression tool (7-Zip)`,
      type: "TEXT",
      order: 2,
      xp: 15,
      moduleId: itModule2.id,
    },
    {
      title: "Linux və Command Line Əsasları",
      content: `# Linux Command Line

## Terminal Nədir?

Terminal (CLI - Command Line Interface) əmrlərlə sistemin idarə edilməsi üçün interfeysdır.

## Əsas Linux Əmrləri

### Naviqasiya
\`\`\`bash
pwd                 # Cari qovluğu göstərir
ls                  # Faylları siyahıya alır
ls -la              # Gizli fayllarla birlikdə
cd /home/user       # Qovluğa keçid
cd ..               # Bir səviyyə yuxarı
\`\`\`

### Fayl Əməliyyatları
\`\`\`bash
touch file.txt      # Yeni fayl yaradır
mkdir folder        # Yeni qovluq yaradır
cp file1 file2      # Kopyalama
mv file1 file2      # Daşıma/Adlandırma
rm file.txt         # Silmə
rm -rf folder       # Qovluğu silmə
\`\`\`

### Sistem Məlumatı
\`\`\`bash
uname -a            # Sistem məlumatı
df -h               # Disk istifadəsi
free -h             # RAM istifadəsi
top                 # Prosesləri göstərir
\`\`\`

### İcazələr
\`\`\`bash
chmod 755 file.sh   # İcra icazəsi verir
chown user:group file  # Sahiblik dəyişir
\`\`\`

## Praktiki Nümunələr

### Fayl Axtarışı
\`\`\`bash
find /home -name "*.txt"
grep "keyword" file.txt
\`\`\``,
      type: "TEXT",
      order: 3,
      xp: 20,
      moduleId: itModule2.id,
    },
  ]);

  // Upsert Quiz for Module 2
  await prisma.quiz.upsert({
    where: { moduleId: itModule2.id },
    update: {},
    create: {
      title: "Windows & Linux Quiz",
      moduleId: itModule2.id,
      questions: {
        create: [
          {
            text: "Kompüterin resurslarını idarə edən əsas proqram təminatı hansıdır?",
            options: JSON.stringify([
              "BIOS",
              "Əməliyyat Sistemi",
              "Browser",
              "Antivirus",
            ]),
            correctAnswer: "Əməliyyat Sistemi",
            points: 20,
          },
          {
            text: "Linux-da yeni qovluq yaratmaq üçün hansı əmr istifadə olunur?",
            options: JSON.stringify(["create", "newfolder", "mkdir", "touch"]),
            correctAnswer: "mkdir",
            points: 20,
          },
          {
            text: "Windows-da tapşırıq idarəçisini (Task Manager) açmaq üçün qısayol hansıdır?",
            options: JSON.stringify([
              "Ctrl+Alt+Del",
              "Alt+F4",
              "Win+R",
              "Ctrl+C",
            ]),
            correctAnswer: "Ctrl+Alt+Del",
            points: 20,
          },
          {
            text: "Açıq mənbəli (Open Source) əməliyyat sistemi hansıdır?",
            options: JSON.stringify([
              "Windows 10",
              "macOS",
              "Ubuntu Linux",
              "iOS",
            ]),
            correctAnswer: "Ubuntu Linux",
            points: 20,
          },
          {
            text: "Faylın icazələrini dəyişmək üçün Linux əmri hansıdır?",
            options: JSON.stringify(["chown", "chmod", "chperm", "allow"]),
            correctAnswer: "chmod",
            points: 20,
          },
        ],
      },
    },
  });

  // Module 3: Troubleshooting & Maintenance
  const itModule3 = await prisma.module.create({
    data: {
      title: "Troubleshooting & Maintenance",
      description: "Aparat və proqram təminatı xətalarının aradan qaldırılması",
      order: 3,
      learningPathId: itEssentials.id,
    },
  });

  await createLessons([
    {
      title: "Hardware Problemlərinin Diaqnostikası",
      content: `# Hardware Troubleshooting

## Ümumi Problemlər

### Kompüter Açılmır
**Simptomlar:** Heç bir işıq yanmır, səs gəlmir

**Həll yolları:**
1. PSU (Power Supply) kabellərini yoxlayın
2. PSU-nun açar düyməsini yoxlayın
3. Elektrik şəbəkəsini test edin
4. PSU-nu başqa ilə əvəz edin

### POST Ekranı Görünmür
**Simptomlar:** Fan işləyir, amma ekran qara

**Həll yolları:**
1. RAM modullarını çıxarıb yenidən taxın
2. GPU-nu yoxlayın
3. CMOS batareyasını çıxarın (5 dəq)
4. Minimal konfiqurasiya ilə test edin

### Overheating (Həddindən Artıq İstilik)
**Simptomlar:** Avtomatik söndürmə, performans azalması

**Həll yolları:**
1. Cooler-ləri təmizləyin
2. Termopastanı dəyişin
3. Case ventilyasiyasını yaxşılaşdırın
4. Fan sürətlərini artırın (BIOS)`,
      type: "TEXT",
      order: 1,
      xp: 15,
      moduleId: itModule3.id,
    },
    {
      title: "Software Problemləri və Həlli",
      content: `# Software Troubleshooting

## Windows Problemləri

### Blue Screen of Death (BSOD)
**Səbəblər:**
- Driver uyğunsuzluğu
- Hardware xətası
- Yaddaş problemi

**Həll:**
\`\`\`
1. Safe Mode-da başladın
2. Son driver-ləri geri qaytarın
3. Windows Memory Diagnostic işlədin
4. System File Checker: sfc /scannow
\`\`\`

### Yavaş Performans
**Optimallaşdırma:**
1. Startup proqramlarını azaldın
2. Disk Cleanup işlədin
3. Defragmentation (HDD üçün)
4. Malware scan

### Proqram Crash
**Debugging addımları:**
1. Event Viewer-də xəta loglarını yoxlayın
2. Proqramı yenidən quraşdırın
3. .NET Framework/Visual C++ yeniləyin
4. Compatibility mode test edin`,
      type: "TEXT",
      order: 2,
      xp: 15,
      moduleId: itModule3.id,
    },
    {
      title: "Sistem Təmizliyi və Baxım",
      content: `# Sistem Baxımı

## Hardware Təmizliyi

### Fiziki Təmizlik (3-6 ayda bir)
1. **Compressed Air** istifadə edin
2. Case-i açın və tozları təmizləyin
3. Fan-ları yoxlayın
4. Termopastanı dəyişin (ildə bir dəfə)

## Software Baxımı

### Gündəlik
- Temporary faylları silin
- Disk space-i yoxlayın

### Həftəlik
- Antivirus scan
- Windows Update yoxlayın
- Backup yaradın

### Aylıq
- Driver update
- Disk cleanup
- Registry təmizliyi (ehtiyatla)

## Backup Strategiyası

### 3-2-1 Qaydası
- **3** nüsxə
- **2** fərqli media
- **1** off-site location

### Backup Alətləri
- Windows Backup
- Macrium Reflect
- Cloud storage (OneDrive, Google Drive)`,
      type: "TEXT",
      order: 3,
      xp: 10,
      moduleId: itModule3.id,
    },
  ]);

  // Module 4: Basic Security Concepts
  const itModule4 = await prisma.module.create({
    data: {
      title: "Basic Security Concepts",
      description: "Antiviruslar, firewall-lar və fərdi kibertəhlükəsizlik",
      order: 4,
      learningPathId: itEssentials.id,
    },
  });

  await createLessons([
    {
      title: "Kibertəhlükəsizliyə Giriş",
      content: `# Kibertəhlükəsizlik Əsasları

## Təhdid Növləri

### Malware
- **Virus**: Özünü kopyalayan zərərli kod
- **Trojan**: Faydalı proqram kimi gizlənir
- **Ransomware**: Faylları şifrələyir, fidyə tələb edir
- **Spyware**: Məlumat oğurlayır

### Social Engineering
- **Phishing**: Saxta email-lər
- **Vishing**: Telefon vasitəsilə aldatma
- **Pretexting**: Saxta ssenari yaratma

## Təhlükəsizlik Prinsipləri

### CIA Triad
1. **Confidentiality** (Məxfilik)
2. **Integrity** (Bütövlük)
3. **Availability** (Əlçatanlıq)

### Defense in Depth
Çoxsəviyyəli müdafiə strategiyası:
- Firewall
- Antivirus
- Encryption
- Access Control
- User Education`,
      type: "TEXT",
      order: 1,
      xp: 10,
      moduleId: itModule4.id,
    },
    {
      title: "Antivirus və Firewall",
      content: `# Antivirus və Firewall

## Antivirus Həlləri

### Windows Defender
**Üstünlükləri:**
- Pulsuz
- Windows-a inteqrasiya
- Yaxşı detection rate

**Konfiqurasiya:**
\`\`\`
Settings → Update & Security → Windows Security
- Real-time protection: ON
- Cloud-delivered protection: ON
- Automatic sample submission: ON
\`\`\`

### 3rd Party Antivirus
- Kaspersky
- Bitdefender
- Norton
- ESET

## Firewall

### Windows Firewall
**Əsas funksiyalar:**
- Inbound/Outbound traffic control
- Application-based rules
- Network profile (Public/Private)

**Konfiqurasiya:**
\`\`\`
Control Panel → System and Security → Windows Defender Firewall
\`\`\`

### Firewall Qaydaları
- **Inbound**: Gələn əlaqələr (default: block)
- **Outbound**: Gedən əlaqələr (default: allow)

## Best Practices
1. Antivirus həmişə aktiv saxlayın
2. Firewall-u söndürməyin
3. Həftəlik full scan
4. Şübhəli faylları scan edin`,
      type: "TEXT",
      order: 2,
      xp: 15,
      moduleId: itModule4.id,
    },
    {
      title: "Şəxsi Təhlükəsizlik və Parol İdarəetməsi",
      content: `# Şəxsi Təhlükəsizlik

## Güclü Parol Yaratma

### Xüsusiyyətlər
- Minimum 12 simvol
- Böyük və kiçik hərflər
- Rəqəmlər və simvollar
- Ümumi sözlərdən istifadə etməyin

### Nümunə
❌ Zəif: password123
✅ Güclü: M@k3$tr0ng!P@ss2024

## Password Manager

### Tövsiyə olunan
- Bitwarden (pulsuz, açıq mənbə)
- 1Password
- LastPass
- KeePass (offline)

### Üstünlükləri
- Bütün parollar bir yerdə
- Güclü parol generator
- Auto-fill funksiyası
- Cross-platform sync

## Two-Factor Authentication (2FA)

### Növləri
1. **SMS** - Ən asan, amma az təhlükəsiz
2. **Authenticator App** - Google/Microsoft Authenticator
3. **Hardware Key** - YubiKey

### Harada istifadə edin?
- Email (Gmail, Outlook)
- Social media
- Banking
- Cloud storage

## Phishing-dən Qorunma

### Diqqət edilməli işarələr
- Şübhəli göndərici email
- Təcili hərəkət tələbi
- Qrammatik səhvlər
- Şübhəli linklər

### Yoxlama
- Link-in üzərinə gəlin (klik etməyin!)
- Domain adını yoxlayın
- HTTPS olduğunu təsdiq edin`,
      type: "TEXT",
      order: 3,
      xp: 15,
      moduleId: itModule4.id,
    },
  ]);

  // ========================================
  // CCNA PREP PATH
  // ========================================
  const ccnaPrep = await prisma.learningPath.upsert({
    where: { slug: "ccna-prep" },
    update: {},
    create: {
      title: "CCNA Prep",
      description:
        "Cisco certification preparation and networking engineering fundamentals.",
      description_az:
        "Cisco sertifikasiyasına hazırlıq və şəbəkə mühəndisliyi əsasları.",
      slug: "ccna-prep",
      level: "Intermediate",
      published: true,
    },
  });

  // Module 1: Networking Basics (OSI Model)
  const ccnaModule1 = await prisma.module.create({
    data: {
      title: "Networking Basics (OSI Model)",
      description: "TCP/IP, Ethernet və şəbəkə topologiyaları",
      order: 1,
      learningPathId: ccnaPrep.id,
    },
  });

  await createLessons([
    {
      title: "OSI Model və Şəbəkə Əsasları",
      content: `# OSI Model

## 7 Səviyyəli Model

### Layer 7 - Application
**Funksiya:** İstifadəçi interfeysi
**Protokollar:** HTTP, FTP, SMTP, DNS
**Nümunə:** Web browser, email client

### Layer 6 - Presentation
**Funksiya:** Data formatlaşdırma, şifrələmə
**Protokollar:** SSL/TLS, JPEG, MPEG

### Layer 5 - Session
**Funksiya:** Əlaqə idarəetməsi
**Protokollar:** NetBIOS, RPC

### Layer 4 - Transport
**Funksiya:** End-to-end əlaqə
**Protokollar:** TCP, UDP
**Port nömrələri:** 0-65535

### Layer 3 - Network
**Funksiya:** Routing, IP ünvanlaşdırma
**Protokollar:** IP, ICMP, OSPF
**Cihazlar:** Router

### Layer 2 - Data Link
**Funksiya:** Frame yaradılması, MAC ünvanlar
**Protokollar:** Ethernet, PPP
**Cihazlar:** Switch, Bridge

### Layer 1 - Physical
**Funksiya:** Fiziki əlaqə
**Media:** Kabel, fiber optik, radio
**Cihazlar:** Hub, Repeater

## TCP/IP Model

4 səviyyəli sadələşdirilmiş model:
1. Application (OSI 5-7)
2. Transport (OSI 4)
3. Internet (OSI 3)
4. Network Access (OSI 1-2)`,
      type: "TEXT",
      order: 1,
      xp: 15,
      moduleId: ccnaModule1.id,
    },
    {
      title: "Ethernet və Şəbəkə Topologiyaları",
      content: `# Ethernet Texnologiyası

## Ethernet Standartları

| Standart | Sürət | Kabel | Məsafə |
|----------|-------|-------|--------|
| 10BASE-T | 10 Mbps | Cat3 | 100m |
| 100BASE-TX | 100 Mbps | Cat5 | 100m |
| 1000BASE-T | 1 Gbps | Cat5e | 100m |
| 10GBASE-T | 10 Gbps | Cat6a | 100m |

## MAC Address

### Format
- 48-bit (6 byte)
- Hexadecimal: 00:1A:2B:3C:4D:5E
- İlk 3 byte: OUI (Vendor)
- Son 3 byte: Unikal identifikator

### Növləri
- **Unicast**: Bir cihaza
- **Broadcast**: Bütün cihazlara (FF:FF:FF:FF:FF:FF)
- **Multicast**: Qrup cihazlara

## Şəbəkə Topologiyaları

### Bus Topology
**Xüsusiyyətlər:**
- Bütün cihazlar bir kabelə bağlı
- Ucuz, asan quraşdırma
- Bir nöqtə xarab olsa, bütün şəbəkə dayanır

### Star Topology
**Xüsusiyyətlər:**
- Mərkəzi switch/hub
- Bir kabel xarab olsa, yalnız o cihaz təsirlənir
- Ən çox istifadə olunan

### Ring Topology
**Xüsusiyyətlər:**
- Dairəvi struktur
- Token passing
- FDDI, SONET

### Mesh Topology
**Xüsusiyyətlər:**
- Hər cihaz bir-birinə bağlı
- Yüksək redundancy
- Bahalı`,
      type: "TEXT",
      order: 2,
      xp: 15,
      moduleId: ccnaModule1.id,
    },
    {
      title: "TCP və UDP Protokolları",
      content: `# Transport Layer Protokolları

## TCP (Transmission Control Protocol)

### Xüsusiyyətlər
- **Connection-oriented**: 3-way handshake
- **Reliable**: Paket itkisini yoxlayır
- **Ordered**: Düzgün ardıcıllıq
- **Flow control**: Window size

### 3-Way Handshake
\`\`\`
Client → Server: SYN
Server → Client: SYN-ACK
Client → Server: ACK
\`\`\`

### İstifadə Sahələri
- HTTP/HTTPS (port 80/443)
- FTP (port 21)
- SSH (port 22)
- SMTP (port 25)

## UDP (User Datagram Protocol)

### Xüsusiyyətlər
- **Connectionless**: Handshake yoxdur
- **Unreliable**: Paket itkisi yoxlanmır
- **Fast**: Overhead azdır
- **No ordering**: Ardıcıllıq təmin edilmir

### İstifadə Sahələri
- DNS (port 53)
- DHCP (port 67/68)
- VoIP
- Video streaming
- Online gaming

## Port Nömrələri

### Well-Known Ports (0-1023)
- 20/21: FTP
- 22: SSH
- 23: Telnet
- 25: SMTP
- 53: DNS
- 80: HTTP
- 443: HTTPS

### Registered Ports (1024-49151)
- 3306: MySQL
- 3389: RDP
- 8080: HTTP alternate

### Dynamic Ports (49152-65535)
- Client tərəfindən istifadə olunur`,
      type: "TEXT",
      order: 3,
      xp: 20,
      moduleId: ccnaModule1.id,
    },
  ]);

  // Upsert Quiz for CCNA Module 1
  await prisma.quiz.upsert({
    where: { moduleId: ccnaModule1.id },
    update: {},
    create: {
      title: "Networking Basics Quiz",
      moduleId: ccnaModule1.id,
      questions: {
        create: [
          {
            text: "OSI modeli neçə səviyyədən ibarətdir?",
            options: JSON.stringify(["4", "5", "7", "9"]),
            correctAnswer: "7",
            points: 20,
          },
          {
            text: "IP ünvanlaşdırma OSI modelinin hansı səviyyəsinə aiddir?",
            options: JSON.stringify([
              "Layer 2 (Data Link)",
              "Layer 3 (Network)",
              "Layer 4 (Transport)",
              "Layer 7 (Application)",
            ]),
            correctAnswer: "Layer 3 (Network)",
            points: 20,
          },
          {
            text: "HTTP protokolu hansı səviyyədə işləyir?",
            options: JSON.stringify([
              "Application",
              "Session",
              "Transport",
              "Network",
            ]),
            correctAnswer: "Application",
            points: 20,
          },
          {
            text: "MAC ünvanı neçə bitdən ibarətdir?",
            options: JSON.stringify(["32", "48", "64", "128"]),
            correctAnswer: "48",
            points: 20,
          },
          {
            text: "Switch cihazı əsasən hansı səviyyədə işləyir?",
            options: JSON.stringify([
              "Layer 1",
              "Layer 2",
              "Layer 3",
              "Layer 4",
            ]),
            correctAnswer: "Layer 2",
            points: 20,
          },
        ],
      },
    },
  });

  // Module 2: IP Addressing & Subnetting
  const ccnaModule2 = await prisma.module.create({
    data: {
      title: "IP Addressing & Subnetting",
      description: "IPv4, IPv6 və alt şəbəkələrin hesablanması",
      order: 2,
      learningPathId: ccnaPrep.id,
    },
  });

  await createLessons([
    {
      title: "IPv4 Ünvanlaşdırma",
      content: `# IPv4 Addressing

## IPv4 Strukturu

### Format
- 32-bit ünvan
- 4 oktet (byte)
- Decimal: 192.168.1.1
- Binary: 11000000.10101000.00000001.00000001

## IP Sinifləri

### Class A
- Range: 1.0.0.0 - 126.255.255.255
- Default mask: 255.0.0.0 (/8)
- Network: 126
- Hosts: 16,777,214

### Class B
- Range: 128.0.0.0 - 191.255.255.255
- Default mask: 255.255.0.0 (/16)
- Network: 16,384
- Hosts: 65,534

### Class C
- Range: 192.0.0.0 - 223.255.255.255
- Default mask: 255.255.255.0 (/24)
- Network: 2,097,152
- Hosts: 254

### Class D (Multicast)
- Range: 224.0.0.0 - 239.255.255.255

### Class E (Reserved)
- Range: 240.0.0.0 - 255.255.255.255

## Private IP Ranges

RFC 1918:
- 10.0.0.0/8 (Class A)
- 172.16.0.0/12 (Class B)
- 192.168.0.0/16 (Class C)

## Special Addresses

- **Loopback**: 127.0.0.1
- **APIPA**: 169.254.0.0/16
- **Broadcast**: 255.255.255.255`,
      type: "TEXT",
      order: 1,
      xp: 15,
      moduleId: ccnaModule2.id,
    },
    {
      title: "Subnetting Əsasları",
      content: `# Subnetting

## Subnet Mask

### CIDR Notation
| Mask | CIDR | Hosts |
|------|------|-------|
| 255.255.255.0 | /24 | 254 |
| 255.255.255.128 | /25 | 126 |
| 255.255.255.192 | /26 | 62 |
| 255.255.255.224 | /27 | 30 |
| 255.255.255.240 | /28 | 14 |
| 255.255.255.248 | /29 | 6 |
| 255.255.255.252 | /30 | 2 |

## Subnetting Hesablama

### Nümunə: 192.168.1.0/24-ü 4 subnet-ə bölmək

**Addımlar:**
1. Lazım olan subnet sayı: 4
2. 2^n ≥ 4 → n=2 (2 bit lazımdır)
3. Yeni mask: /24 + 2 = /26
4. Subnet mask: 255.255.255.192

**Subnet-lər:**
- Subnet 1: 192.168.1.0/26 (0-63)
- Subnet 2: 192.168.1.64/26 (64-127)
- Subnet 3: 192.168.1.128/26 (128-191)
- Subnet 4: 192.168.1.192/26 (192-255)

### Hər Subnet üçün:
- **Network ID**: İlk ünvan
- **Broadcast**: Son ünvan
- **Usable range**: Network+1 to Broadcast-1

## VLSM (Variable Length Subnet Mask)

Fərqli ölçülü subnet-lər yaratmaq:
- Böyük şöbə: /26 (62 host)
- Kiçik şöbə: /28 (14 host)
- Point-to-point: /30 (2 host)`,
      type: "TEXT",
      order: 2,
      xp: 20,
      moduleId: ccnaModule2.id,
    },
    {
      title: "IPv6 Əsasları",
      content: `# IPv6 Addressing

## IPv6 Niyə Lazımdır?

### IPv4 Problemləri
- 4.3 milyard ünvan (tükənmə)
- NAT ehtiyacı
- Routing table böyüməsi

### IPv6 Üstünlükləri
- 340 undecillion ünvan
- Built-in security (IPsec)
- Auto-configuration
- No NAT needed

## IPv6 Format

### Struktur
- 128-bit
- 8 qrup (16-bit hər biri)
- Hexadecimal
- Nümunə: 2001:0db8:85a3:0000:0000:8a2e:0370:7334

### Qısaltma Qaydaları

**Leading zeros:**
\`\`\`
2001:0db8:0000:0042:0000:8a2e:0370:7334
2001:db8:0:42:0:8a2e:370:7334
\`\`\`

**Consecutive zeros (::):**
\`\`\`
2001:db8:0:0:0:0:0:1
2001:db8::1
\`\`\`

## IPv6 Address Növləri

### Unicast
- **Global**: 2000::/3 (internet)
- **Link-local**: fe80::/10 (local segment)
- **Unique local**: fc00::/7 (private)

### Multicast
- ff00::/8
- ff02::1 (all nodes)
- ff02::2 (all routers)

### Anycast
- Ən yaxın cihaz

## IPv6 Subnetting

Standart: /64 subnet
- Network: 64 bit
- Interface ID: 64 bit

**Nümunə:**
\`\`\`
2001:db8:1234::/48 (Organization)
2001:db8:1234:0001::/64 (Subnet 1)
2001:db8:1234:0002::/64 (Subnet 2)
\`\`\``,
      type: "TEXT",
      order: 3,
      xp: 15,
      moduleId: ccnaModule2.id,
    },
  ]);

  // Module 3: Switching & Routing
  const ccnaModule3 = await prisma.module.create({
    data: {
      title: "Switching & Routing",
      description: "VLAN, STP, Statik və Dinamik Routing (OSPF) əsasları",
      order: 3,
      learningPathId: ccnaPrep.id,
    },
  });

  await createLessons([
    {
      title: "VLAN və Trunking",
      content: `# VLAN (Virtual LAN)

## VLAN Nədir?

Fiziki bir switch-də məntiqi şəbəkə seqmentləri yaratmaq.

### Üstünlükləri
- **Broadcast domain** azalması
- **Security** artımı
- **Flexibility** - fiziki yerləşmə vacib deyil
- **Performance** yaxşılaşması

## VLAN Növləri

### Data VLAN
Normal istifadəçi trafikası

### Voice VLAN
VoIP telefonlar üçün

### Management VLAN
Switch idarəetməsi üçün

### Native VLAN
Untagged traffic (default: VLAN 1)

## VLAN Konfiqurasiyası

### Switch-də VLAN Yaratma
\`\`\`
Switch(config)# vlan 10
Switch(config-vlan)# name SALES
Switch(config-vlan)# exit

Switch(config)# vlan 20
Switch(config-vlan)# name IT
\`\`\`

### Port-a VLAN Təyin Etmə
\`\`\`
Switch(config)# interface fa0/1
Switch(config-if)# switchport mode access
Switch(config-if)# switchport access vlan 10
\`\`\`

## Trunking

### 802.1Q
- Industry standard
- VLAN tag əlavə edir (4 byte)
- Native VLAN untagged

### Trunk Konfiqurasiyası
\`\`\`
Switch(config)# interface gi0/1
Switch(config-if)# switchport mode trunk
Switch(config-if)# switchport trunk allowed vlan 10,20,30
Switch(config-if)# switchport trunk native vlan 99
\`\`\`

## Inter-VLAN Routing

### Router-on-a-Stick
\`\`\`
Router(config)# interface gi0/0.10
Router(config-subif)# encapsulation dot1q 10
Router(config-subif)# ip address 192.168.10.1 255.255.255.0
\`\`\``,
      type: "TEXT",
      order: 1,
      xp: 20,
      moduleId: ccnaModule3.id,
    },
    {
      title: "STP (Spanning Tree Protocol)",
      content: `# Spanning Tree Protocol

## STP Nədir?

Layer 2 loop-ların qarşısını alan protokol.

### Problem: Switching Loop
- Broadcast storm
- MAC table instability
- Multiple frame copies

## STP İşləmə Prinsipi

### 1. Root Bridge Seçimi
- Ən aşağı Bridge ID
- Bridge ID = Priority (32768) + MAC

### 2. Root Port Seçimi
- Hər switch-də root bridge-ə ən yaxın port

### 3. Designated Port Seçimi
- Hər segment üçün bir designated port

### 4. Blocking Port
- Qalan portlar blocked state-ə keçir

## Port States

1. **Blocking** - Traffic keçmir, BPDU qəbul edir
2. **Listening** - BPDU göndərir/qəbul edir (15 san)
3. **Learning** - MAC öyrənir (15 san)
4. **Forwarding** - Normal trafik (aktiv)
5. **Disabled** - Administrativ söndürülüb

## STP Versiyaları

### STP (802.1D)
- Orijinal
- Convergence: 50 saniyə
- Per-VLAN deyil

### RSTP (802.1w)
- Rapid convergence: 6 saniyə
- Yeni port roles

### PVST+ (Cisco)
- Per-VLAN STP
- Hər VLAN üçün ayrı topology

## STP Konfiqurasiyası

### Root Bridge Təyin Etmə
\`\`\`
Switch(config)# spanning-tree vlan 10 root primary
\`\`\`

### Priority Dəyişmə
\`\`\`
Switch(config)# spanning-tree vlan 10 priority 4096
\`\`\`

### PortFast (Access portlar üçün)
\`\`\`
Switch(config-if)# spanning-tree portfast
\`\`\``,
      type: "TEXT",
      order: 2,
      xp: 20,
      moduleId: ccnaModule3.id,
    },
    {
      title: "Routing Əsasları və OSPF",
      content: `# Routing Fundamentals

## Static Routing

### Konfiqurasiya
\`\`\`
Router(config)# ip route 192.168.2.0 255.255.255.0 10.0.0.2
\`\`\`

### Default Route
\`\`\`
Router(config)# ip route 0.0.0.0 0.0.0.0 10.0.0.1
\`\`\`

### Üstünlükləri
- Sadə konfiqurasiya
- Az CPU istifadəsi
- Predictable path

### Çatışmazlıqları
- Manual konfiqurasiya
- Scalability problemi
- Failover yoxdur

## Dynamic Routing

### Routing Protokol Növləri

**Distance Vector:**
- RIP (Routing Information Protocol)
- EIGRP (Cisco proprietary)

**Link State:**
- OSPF (Open Shortest Path First)
- IS-IS

## OSPF (Open Shortest Path First)

### Xüsusiyyətlər
- Link-state protokol
- Dijkstra alqoritmi (SPF)
- Fast convergence
- Scalable (areas)
- No hop limit

### OSPF Terminologiya

**Router ID:**
- Unikal identifikator
- Highest loopback IP və ya highest interface IP

**Area:**
- Logical qruplaşdırma
- Area 0 (backbone) məcburidir

**DR/BDR:**
- Designated Router
- Backup Designated Router
- Multi-access network-lər üçün

### OSPF Konfiqurasiyası

**Basic:**
\`\`\`
Router(config)# router ospf 1
Router(config-router)# network 192.168.1.0 0.0.0.255 area 0
Router(config-router)# network 10.0.0.0 0.0.0.3 area 0
\`\`\`

**Router ID:**
\`\`\`
Router(config-router)# router-id 1.1.1.1
\`\`\`

**Passive Interface:**
\`\`\`
Router(config-router)# passive-interface gi0/0
\`\`\`

### OSPF Yoxlama
\`\`\`
show ip ospf neighbor
show ip ospf database
show ip route ospf
\`\`\``,
      type: "TEXT",
      order: 3,
      xp: 25,
      moduleId: ccnaModule3.id,
    },
  ]);

  // Module 4: Network Security & Automation
  const ccnaModule4 = await prisma.module.create({
    data: {
      title: "Network Security & Automation",
      description:
        "Access Control Lists (ACL) və şəbəkə avtomatlaşdırılmasına giriş",
      order: 4,
      learningPathId: ccnaPrep.id,
    },
  });

  await createLessons([
    {
      title: "Access Control Lists (ACL)",
      content: `# Access Control Lists

## ACL Nədir?

Şəbəkə trafikini filter etmək üçün istifadə olunan qaydalar toplusu.

### İstifadə Sahələri
- Security (traffic filtering)
- QoS (traffic classification)
- NAT (address translation)
- VPN (interesting traffic)

## ACL Növləri

### Standard ACL (1-99, 1300-1999)
- Yalnız source IP yoxlayır
- Router-a yaxın yerləşdirilir

### Extended ACL (100-199, 2000-2699)
- Source və destination IP
- Protocol (TCP, UDP, ICMP)
- Port nömrələri
- Source-a yaxın yerləşdirilir

## Standard ACL

### Konfiqurasiya
\`\`\`
Router(config)# access-list 10 permit 192.168.1.0 0.0.0.255
Router(config)# access-list 10 deny any

Router(config)# interface gi0/0
Router(config-if)# ip access-group 10 out
\`\`\`

### Wildcard Mask
- Subnet mask-ın tərsi
- 0 = match
- 1 = ignore

**Nümunələr:**
- 0.0.0.0 = exact match
- 0.0.0.255 = /24 subnet
- 0.0.255.255 = /16 subnet

## Extended ACL

### Konfiqurasiya
\`\`\`
Router(config)# access-list 100 permit tcp 192.168.1.0 0.0.0.255 any eq 80
Router(config)# access-list 100 permit tcp 192.168.1.0 0.0.0.255 any eq 443
Router(config)# access-list 100 deny ip any any

Router(config)# interface gi0/1
Router(config-if)# ip access-group 100 in
\`\`\`

## Named ACL

### Standard Named ACL
\`\`\`
Router(config)# ip access-list standard BLOCK_SALES
Router(config-std-nacl)# deny 192.168.10.0 0.0.0.255
Router(config-std-nacl)# permit any
\`\`\`

### Extended Named ACL
\`\`\`
Router(config)# ip access-list extended WEB_FILTER
Router(config-ext-nacl)# permit tcp any any eq 80
Router(config-ext-nacl)# permit tcp any any eq 443
Router(config-ext-nacl)# deny ip any any
\`\`\`

## ACL Best Practices

1. **Implicit deny** - Sonda həmişə deny any var
2. **Top-down processing** - İlk match-də dayanır
3. **Specific to general** - Daha spesifik qaydalar əvvəldə
4. **Document** - Remark əlavə edin
5. **Test** - Production-da tətbiq etməzdən əvvəl test edin`,
      type: "TEXT",
      order: 1,
      xp: 20,
      moduleId: ccnaModule4.id,
    },
    {
      title: "NAT və Port Forwarding",
      content: `# Network Address Translation

## NAT Nədir?

Private IP-ləri public IP-lərə çevirən mexanizm.

### NAT Növləri

### Static NAT
Bir-birə mapping (1 private = 1 public)

**Konfiqurasiya:**
\`\`\`
Router(config)# ip nat inside source static 192.168.1.10 203.0.113.10

Router(config)# interface gi0/0
Router(config-if)# ip nat inside

Router(config)# interface gi0/1
Router(config-if)# ip nat outside
\`\`\`

### Dynamic NAT
Pool-dan avtomatik təyin

**Konfiqurasiya:**
\`\`\`
Router(config)# ip nat pool PUBLIC_POOL 203.0.113.10 203.0.113.20 netmask 255.255.255.0
Router(config)# access-list 1 permit 192.168.1.0 0.0.0.255
Router(config)# ip nat inside source list 1 pool PUBLIC_POOL
\`\`\`

### PAT (Port Address Translation)
Çox istifadə olunan, NAT overload

**Konfiqurasiya:**
\`\`\`
Router(config)# access-list 1 permit 192.168.1.0 0.0.0.255
Router(config)# ip nat inside source list 1 interface gi0/1 overload
\`\`\`

## Port Forwarding

### Məqsəd
Xarici istifadəçilərin daxili serverə çıxışı

### Konfiqurasiya
\`\`\`
Router(config)# ip nat inside source static tcp 192.168.1.100 80 203.0.113.5 80
Router(config)# ip nat inside source static tcp 192.168.1.100 443 203.0.113.5 443
\`\`\`

## NAT Troubleshooting

### Yoxlama Əmrləri
\`\`\`
show ip nat translations
show ip nat statistics
clear ip nat translation *
debug ip nat
\`\`\``,
      type: "TEXT",
      order: 2,
      xp: 15,
      moduleId: ccnaModule4.id,
    },
    {
      title: "Şəbəkə Avtomatlaşdırılması və Python",
      content: `# Network Automation

## Niyə Avtomatlaşdırma?

### Problemlər
- Manual konfiqurasiya səhvləri
- Vaxt itkisi
- Scalability problemi
- Inconsistency

### Həllər
- **Automation** - Script-lər
- **Orchestration** - Workflow idarəetməsi
- **IaC** - Infrastructure as Code

## Network Automation Alətləri

### Ansible
- Agentless
- YAML-based playbooks
- SSH ilə əlaqə

### Python + Netmiko
- Cisco cihazlar üçün
- SSH library
- Flexible scripting

### NETCONF/RESTCONF
- API-based
- XML/JSON
- Modern cihazlar

## Python ilə Network Automation

### Netmiko Nümunəsi
\`\`\`python
from netmiko import ConnectHandler

# Cihaz məlumatları
cisco_router = {
    'device_type': 'cisco_ios',
    'host': '192.168.1.1',
    'username': 'admin',
    'password': 'cisco123',
}

# Bağlantı
connection = ConnectHandler(**cisco_router)

# Əmr göndərmə
output = connection.send_command('show ip interface brief')
print(output)

# Konfiqurasiya
config_commands = [
    'interface gi0/1',
    'description WAN Link',
    'ip address 10.0.0.1 255.255.255.252',
    'no shutdown'
]
connection.send_config_set(config_commands)

# Bağlantını bağla
connection.disconnect()
\`\`\`

### Çoxlu Cihaz Konfiqurasiyası
\`\`\`python
devices = [
    {'host': '192.168.1.1', 'device_type': 'cisco_ios'},
    {'host': '192.168.1.2', 'device_type': 'cisco_ios'},
    {'host': '192.168.1.3', 'device_type': 'cisco_ios'},
]

for device in devices:
    device['username'] = 'admin'
    device['password'] = 'cisco123'
    
    connection = ConnectHandler(**device)
    output = connection.send_command('show version')
    print(f"Device {device['host']}:")
    print(output)
    connection.disconnect()
\`\`\`

## Ansible Playbook Nümunəsi

\`\`\`yaml
---
- name: Configure Cisco Routers
  hosts: routers
  gather_facts: no
  
  tasks:
    - name: Configure Interface
      ios_config:
        lines:
          - description Configured by Ansible
          - ip address 10.0.0.1 255.255.255.0
          - no shutdown
        parents: interface GigabitEthernet0/1
\`\`\`

## Best Practices

1. **Version Control** - Git istifadə edin
2. **Testing** - Lab mühitində test edin
3. **Backup** - Konfiqurasiyanı backup edin
4. **Documentation** - Script-ləri sənədləşdirin
5. **Error Handling** - Exception handling əlavə edin`,
      type: "TEXT",
      order: 3,
      xp: 20,
      moduleId: ccnaModule4.id,
    },
  ]);

  console.log("✅ Seed completed successfully!");
  console.log(`Created 2 Learning Paths: IT Essentials & CCNA Prep`);
  console.log(`Created 8 Modules (4 per path)`);
  console.log(`Created 25+ Lessons with Azerbaijani content`);
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
