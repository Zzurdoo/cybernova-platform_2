"use client";

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
} from "react";

type Language = "AZ" | "EN";

interface Translations {
  nav: {
    home: string;
    learn: string;
    forum: string;
    pricing: string;
    blog: string;
    leaderboard: string;
    dashboard: string;
    tools: string;
    login: string;
    logout: string;
  };
  auth: {
    loginRequired: string;
  };
  hero: {
    title: string;
    subtitle: string;
    cta: string;
    secondaryCta: string;
  };
  learn: {
    title: string;
    subtitle: string;
    allContent: string;
    noContent: string;
    tabs: {
      all: string;
      path: string;
      lessons: string;
      labs: string;
      modules: string;
      quiz: string;
    };
    sidebar: {
      role: string;
      level: string;
      roles: {
        soc: string;
        pen: string;
        network: string;
      };
      levels: {
        beginner: string;
        intermediate: string;
        advanced: string;
      };
    };
    courses: {
      title: string;
      description: string;
    }[];
  };
  quiz: {
    question: string;
    next: string;
    seeResult: string;
    congratulations: string;
    tryAgain: string;
    score: string;
    passCriteria: string;
    completed: string;
    loading: string;
  };
  pricing: {
    title: string;
    subtitle: string;
    monthly: string;
    yearly: string;
    popular: string;
    startWith: string;
    month: string;
    year: string;
    features: string;
    tiers: {
      name: string;
      price: string;
      description: string;
      features: string[];
    }[];
  };
  dashboard: {
    welcome: string;
    pickUpWhereLeft: string;
    browseCatalog: string;
    continueLearning: string;
    editProfile: string;
    stats: {
      coursesCompleted: string;
      learningHours: string;
      streak: string;
      achievements: string;
      xp: string;
      badges: string;
      rank: string;
    };
    coursesInProgress: string;
    latestAchievements: string;
    activity: {
      thisWeek: string;
      streak: string;
      streakUnit: string;
    };
    history: {
      title: string;
      completed: string;
      joined: string;
      empty: string;
    };
    progress: string;
    readyToLevelUp: string;
    myCourses: {
      title: string;
      empty: {
        title: string;
        description: string;
        browse: string;
      };
    };
  };
  home: {
    features: {
      title: string;
      description: string;
    }[];
    highlights: {
      title: string;
      items: {
        title: string;
        level: string;
        modules: string;
        description: string;
        link?: string;
        icon?: string;
      }[];
    };
    whyChooseUs: {
      title: string;
      subtitle: string;
      items: {
        title: string;
        description: string;
      }[];
    };
    communitySection: {
      discord: {
        title: string;
        description: string;
        button: string;
        chat: {
          user1: string;
          message1: string;
          user2: string;
          message2: string;
        };
      };
      linkedin: {
        title: string;
        description: string;
        button: string;
        successStory: {
          name: string;
          message: string;
          reply: string;
        };
      };
    };
  };
  common: {
    viewDetails: string;
    startLearning: string;
    popular: string;
    modules: string;
    levels: {
      beginner: string;
      intermediate: string;
      advanced: string;
      expert: string;
    };
    lessons: string;
    partOf: string;
    comingSoon: string;
  };
  forum: {
    title: string;
    subtitle: string;
    emptyTitle: string;
    emptyDescription: string;
  };
  blog: {
    title: string;
    subtitle: string;
    noArticles: string;
  };
  footer: {
    contact: {
      whatsapp: {
        title: string;
        value: string;
      };
      email: {
        title: string;
        value: string;
      };
    };
    brand: {
      slogan: string;
      mission: string;
    };
    columns: {
      courses: {
        title: string;
        items: {
          itEssentials: string;
          ccnaPrep: string;
          allCourses: string;
        };
      };
      company: {
        title: string;
        items: {
          about: string;
          contact: string;
          blog: string;
          careers: string;
        };
      };
      support: {
        title: string;
        items: {
          help: string;
          faq: string;
          privacy: string;
          terms: string;
        };
      };
    };
    copyright: string;
    scrollToTop: string;
  };
  leaderboard: {
    title: string;
    subtitle: string;
    rank: string;
    user: string;
    xp: string;
    streak: string;
    badges: string;
    yours: string;
    ranks: {
      novice: string;
      apprentice: string;
      specialist: string;
      elite: string;
    };
  };
  tools: {
    title: string;
    ipv4: {
      title: string;
      ipAddress: string;
      cidr: string;
      calculate: string;
      results: {
        network: string;
        broadcast: string;
        first: string;
        last: string;
        hosts: string;
        mask: string;
        wildcard: string;
        binary: string;
      };
    };
    ipv6: {
      title: string;
      address: string;
      prefix: string;
      calculate: string;
      expand: string;
      compress: string;
      results: {
        expanded: string;
        compressed: string;
        prefix: string;
        interfaceId: string;
      };
    };
  };
  settings: {
    title: string;
    displayName: string;
    avatarUrl: string;
    save: string;
    saving: string;
    success: string;
    error: string;
  };
}

const translations: Record<Language, Translations> = {
  AZ: {
    forum: {
      title: "İcma Mərkəzi",
      subtitle:
        "Müzakirələrə qoşulun, biliklərinizi paylaşın və ekspertlərdən öyrənin",
      emptyTitle: "Hələ heç bir mövzu yoxdur",
      emptyDescription: "Müzakirəni ilk başladan siz olun!",
    },
    blog: {
      title: "Mühəndislik Görüşləri",
      subtitle:
        "Ekspertlərdən dərin texniki məqalələr, dərsliklər və ən yaxşı təcrübələr",
      noArticles: "Hələ heç bir məqalə yayımlanmayıb.",
    },
    footer: {
      contact: {
        whatsapp: {
          title: "WHATSAPP",
          value: "+994 50 123 45 67",
        },
        email: {
          title: "E-POÇT",
          value: "info@nextgen.edu.az",
        },
      },
      brand: {
        slogan: "Gələcəyin texnologiya liderlərini yetişdiririk.",
        mission:
          "Təcrübi təlimlər, real laboratoriyalar və sənayedə tanınan sertifikatlar vasitəsilə növbəti nəsil kibertəhlükəsizlik mütəxəssislərini gücləndirin. Gələcəyinizi möhkəmləndirmək üçün bizə qoşulun.",
      },
      columns: {
        courses: {
          title: "Kurslar",
          items: {
            itEssentials: "IT Essentials",
            ccnaPrep: "CCNA Hazırlığı",
            allCourses: "Bütün Kurslar",
          },
        },
        company: {
          title: "Şirkət",
          items: {
            about: "Haqqımızda",
            contact: "Bizimlə Əlaqə",
            blog: "Bloq",
            careers: "Karyeralar",
          },
        },
        support: {
          title: "Dəstək",
          items: {
            help: "Yardım Mərkəzi",
            faq: "Tez-tez verilən suallar",
            privacy: "Məxfilik Siyasəti",
            terms: "Xidmət Şərtləri",
          },
        },
      },
      copyright: "© 2026 NextGen IT Academy. Bütün hüquqlar qorunur.",
      scrollToTop: "Yuxarı",
    },
    leaderboard: {
      title: "Liderlər Lövhəsi",
      subtitle: "Ən fəal tələbələrimiz və onların nailiyyətləri",
      rank: "Yer",
      user: "İstifadəçi",
      xp: "XP",
      streak: "Gün",
      badges: "Nişanlar",
      yours: "Siz",
      ranks: {
        novice: "Yeni Başlayan",
        apprentice: "Həvəskar",
        specialist: "Mütəxəssis",
        elite: "Elit Analitik",
      },
    },
    tools: {
      title: "Şəbəkə Alətləri",
      ipv4: {
        title: "IPv4 Kalkulyatoru",
        ipAddress: "IP Ünvanı",
        cidr: "CIDR / Prefiks",
        calculate: "Hesabla",
        results: {
          network: "Şəbəkə Ünvanı",
          broadcast: "Yayımı (Broadcast)",
          first: "İlk Host",
          last: "Son Host",
          hosts: "Cəmi Hostlar",
          mask: "Alt Şəbəkə Maskası",
          wildcard: "Wildcard Maskası",
          binary: "İkili Görünüş",
        },
      },
      ipv6: {
        title: "IPv6 Kalkulyatoru",
        address: "IPv6 Ünvanı",
        prefix: "Prefiks Uzunluğu",
        calculate: "Hesabla",
        expand: "Genişləndir",
        compress: "Sıxışdır",
        results: {
          expanded: "Tam Forma",
          compressed: "Qısa Forma",
          prefix: "Şəbəkə Prefiksi",
          interfaceId: "İnterfeys ID",
        },
      },
    },
    settings: {
      title: "Profil Tənzimləmələri",
      displayName: "Ad Soyad",
      avatarUrl: "Profil Şəkli URL",
      save: "Yadda Saxla",
      saving: "Yadda saxlanılır...",
      success: "Profil uğurla yeniləndi!",
      error: "Yeniləmə alınmadı",
    },
    nav: {
      home: "Ana Səhifə",
      learn: "Tədris",
      forum: "Forum",
      pricing: "Qiymətlər",
      blog: "Bloq",
      leaderboard: "Liderlər",
      dashboard: "İdarə Paneli",
      tools: "Alətlər",
      login: "Daxil ol",
      logout: "Çıxış",
    },
    dashboard: {
      welcome: "Xoş gəldin,",
      pickUpWhereLeft: "Kəsildiyin yerdən davam et.",
      browseCatalog: "Kataloqa bax",
      continueLearning: "Öyrənməyə Davam Et",
      editProfile: "Profilə Düzəliş Et",
      stats: {
        coursesCompleted: "Bitirilən Kurslar",
        learningHours: "Tədris Saatı",
        streak: "Gün Ardıcıllığı",
        achievements: "Nailiyyətlər",
        xp: "Ümumi XP",
        badges: "Qazanılan Nişanlar",
        rank: "Cari Rütbə",
      },
      coursesInProgress: "Davam Edən Kurslar",
      latestAchievements: "Son Nailiyyətlər",
      activity: {
        thisWeek: "Bu Həftə",
        streak: "gün ardıcıllıq",
        streakUnit: "Gün",
      },
      history: {
        title: "Fəaliyyət Tarixçəsi",
        completed: "Tamamladı",
        joined: "Yola Qoşuldu",
        empty: "Hələ fəaliyyət yoxdur. Başlayın!",
      },
      progress: "İrəliləyiş",
      readyToLevelUp: "Bacarıqlarınızı artırmağa hazırsınız?",
      myCourses: {
        title: "Mənim Kurslarım",
        empty: {
          title: "Hələ heç bir kursda qeydiyyatdan keçməmisiniz",
          description:
            "Öyrənmə səyahətinizə başlamaq üçün kurslarımıza göz atın",
          browse: "Kursları Gör",
        },
      },
    },
    auth: {
      loginRequired: "Kursa qoşulmaq üçün hesabınıza daxil olun",
    },
    hero: {
      title: "Gələcəyin İT Mütəxəssisi Ol",
      subtitle: "Ən son texnologiyaları öyrən, təcrübə qazan və karyeranı qur.",
      cta: "İndi Başla",
      secondaryCta: "Daha Ətraflı",
    },
    learn: {
      title: "Tədris Mərkəzi",
      subtitle: "Tədris yolunuzu seçin və kibertəhlükəsizlik səyahətinizə başlayın",
      allContent: "Bütün Məzmun",
      noContent: "Bu kateqoriyada hələlik məzmun yoxdur.",
      tabs: {
        all: "Hamısı",
        path: "Tədris Yolu",
        lessons: "Dərslər",
        labs: "Laboratoriyalar",
        modules: "Modullar",
        quiz: "Test",
      },
      sidebar: {
        role: "Vəzifə",
        level: "Səviyyə",
        roles: {
          soc: "IT Mütəxəssisi",
          pen: "Şəbəkə Mühəndisi",
          network: "Sistem İnzibatçısı",
        },
        levels: {
          beginner: "Başlanğıc",
          intermediate: "Orta",
          advanced: "İrəli",
        },
      },
      courses: [
        {
          title: "IT Essentials",
          description:
            "Yeni başlayanlar üçün Hardware və Əməliyyat Sistemləri əsaslarını əhatə edən tam fundamental kurs.",
        },
        {
          title: "CCNA Prep",
          description:
            "Cisco sertifikasiyasına hazırlıq və şəbəkə mühəndisliyi əsasları.",
        },
      ],
    },
    quiz: {
      question: "Sual",
      next: "Növbəti",
      seeResult: "Nəticəni Gör",
      congratulations: "Təbriklər!",
      tryAgain: "Yenidən cəhd et",
      score: "Nəticə",
      passCriteria: "Keçid balı: 80%",
      completed: "Test Tamamlandı",
      loading: "Yüklənir...",
    },
    pricing: {
      title: "Yolunuzu Seçin",
      subtitle: "Gələcəyinizə investisiya edin",
      monthly: "Aylıq",
      yearly: "İllik",
      popular: "Ən Populyar",
      startWith: "Başlayın",
      month: "ay",
      year: "il",
      features: "Xüsusiyyətlər",
      tiers: [
        {
          name: "Başlanğıc",
          price: "0",
          description: "Kibertəhlükəsizliği araşdıranlar üçün idealdır.",
          features: [
            "5 giriş kursuna çıxış",
            "İcma forumuna çıxış",
            "Əsas laboratoriyalar",
            "Mobil tətbiq çıxışı",
          ],
        },
        {
          name: "Pro",
          price: "29",
          description: "Bacarıqlarını artırmaq istəyənlər üçün.",
          features: [
            "Bütün kurslara limitsiz çıxış",
            "Qabaqcıl laboratoriyalar",
            "Bitirmə sertifikatı",
            "Prioritet dəstək",
            "Oflayn yükləmə",
          ],
        },
        {
          name: "Komanda",
          price: "99",
          description: "Komandalar və təşkilatlar üçün.",
          features: [
            "5 Pro hesabı",
            "Komanda inkişaf izləmə",
            "Admin paneli",
            "Xüsusi tədris yolları",
            "API çıxışı",
          ],
        },
      ],
    },

    home: {
      features: [
        {
          title: "Virtual Laboratoriyalar",
          description:
            "Öz infrastrukturunuzu qurmadan real mühitlərdə təcrübə keçin.",
        },
        {
          title: "Ekspert Məzmunu",
          description:
            "Sənaye veteranları və aparıcı mühəndislər tərəfindən hazırlanmış tədris yolları.",
        },
        {
          title: "İcma Dəstəyi",
          description: "Bilik və kod paylaşan mühəndislər icmasına qoşulun.",
        },
      ],
      highlights: {
        title: "Tədris Yolları",
        items: [
          {
            title: "IT-Essentials",
            level: "Beginner",
            modules: "Fundament",
            description:
              "İT dünyasına ilk addım. Kompüter avadanlığı, proqram təminatı və şəbəkə əsaslarını sıfırdan öyrənin.",
            link: "/courses/it-essentials",
            icon: "Monitor",
          },
          {
            title: "CCNA Prep",
            level: "Intermediate",
            modules: "Sertifikasiya",
            description:
              "Cisco avadanlıqları ilə peşəkar şəbəkə mühəndisliyinə hazırlıq. Routing, Switching və kibertəhlükəsizlik əsasları.",
            link: "/courses/ccna-prep",
            icon: "Network",
          },
        ],
      },
      whyChooseUs: {
        title: "Niyə Biz?",
        subtitle: "Şəbəkə mühəndisliyi təhsilinin gələcəyini bu gün yaşayın.",
        items: [
          {
            title: "Real Layihə Təcrübəsi",
            description:
              "Laboratoriyalarımızda real həyat ssenariləri ilə işləyərək praktiki təcrübə qazanın.",
          },
          {
            title: "Peşəkar Mentor Dəstəyi",
            description:
              "Süni zəka mentorumuz və sənaye ekspertlərindən 7/24 dəstək alın.",
          },
          {
            title: "Beynəlxalq Sertifikasiya",
            description:
              "CCNA və CCNP kimi sənaye standartı sertifikatlarına tam hazırlaşın.",
          },
        ],
      },
      communitySection: {
        discord: {
          title: "Tək Təhsil Almayın.",
          description:
            "Discord laboratoriyalarımıza qoşulun və həmkarlarınızla real vaxt rejimində əməkdaşlıq edin.",
          button: "İcma Laboratoriyalarına Qoşulun",
          chat: {
            user1: "NetNinja",
            message1:
              "Kimsə Laboratoriya Otağı 3-də OSPF konfiqurasiyamı yoxlaya bilərmi?",
            user2: "Admin_Bot",
            message2: "@NetNinja Dəstək bileti yaradıldı. Təlimatçı yoldadır!",
          },
        },
        linkedin: {
          title: "Peşəkar şəkildə əlaqə saxlayın.",
          description:
            "LinkedIn-də sənaye mütəxəssisləri və məzunlarla şəbəkə qurun.",
          button: "LinkedIn-də izləyin",
          successStory: {
            name: "Sara Çen",
            message:
              "CCNA imtahanımdan yeni keçdim! NextGen Akademiyasının möhtəşəm laboratoriyaları sayəsində.",
            reply: "Təbriklər Sara! 🎉 Zəhmətin öz bəhrəsini verdi!",
          },
        },
      },
    },
    common: {
      viewDetails: "Ətraflı bax",
      startLearning: "Başla",
      popular: "Populyar",
      modules: "Modul",
      levels: {
        beginner: "Başlanğıc",
        intermediate: "Orta səviyyə",
        advanced: "İrəli səviyyə",
        expert: "Ekspert",
      },
      lessons: "Dərs",
      partOf: "Hissəsi:",
      comingSoon: "Bu bölmə tezliklə aktiv olacaq",
    },
  },
  EN: {
    forum: {
      title: "Community Hub",
      subtitle: "Join discussions, share knowledge, and learn from experts",
      emptyTitle: "No topics yet",
      emptyDescription: "Be the first to start a discussion!",
    },
    blog: {
      title: "Engineering Insights",
      subtitle:
        "In-depth technical articles, tutorials, and best practices from industry experts",
      noArticles: "No articles published yet.",
    },
    footer: {
      contact: {
        whatsapp: {
          title: "WHATSAPP",
          value: "+994 50 123 45 67",
        },
        email: {
          title: "E-MAIL",
          value: "info@nextgen.edu.az",
        },
      },
      brand: {
        slogan: "Empowering the next generation of tech leaders.",
        mission:
          "Empower the next generation of cybersecurity professionals through hands-on training, real-world labs, and industry-recognized certifications. Join us to secure your future.",
      },
      columns: {
        courses: {
          title: "Courses",
          items: {
            itEssentials: "IT Essentials",
            ccnaPrep: "CCNA Prep",
            allCourses: "All Courses",
          },
        },
        company: {
          title: "Company",
          items: {
            about: "About Us",
            contact: "Contact Us",
            blog: "Blog",
            careers: "Careers",
          },
        },
        support: {
          title: "Support",
          items: {
            help: "Help Center",
            faq: "FAQ",
            privacy: "Privacy Policy",
            terms: "Terms of Service",
          },
        },
      },
      copyright: "© 2026 NextGen IT Academy. All rights reserved.",
      scrollToTop: "Scroll to top",
    },
    nav: {
      home: "Home",
      learn: "Learn",
      forum: "Forum",
      pricing: "Pricing",
      blog: "Blog",
      leaderboard: "Leaderboard",
      dashboard: "Dashboard",
      tools: "Tools",
      login: "Login",
      logout: "Logout",
    },
    dashboard: {
      welcome: "Welcome back,",
      pickUpWhereLeft: "Pick up right where you left off.",
      browseCatalog: "Browse Catalog",
      continueLearning: "Continue Learning",
      editProfile: "Edit Profile",
      stats: {
        coursesCompleted: "Courses Completed",
        learningHours: "Learning Hours",
        streak: "Day Streak",
        achievements: "Achievements",
        xp: "Total XP",
        badges: "Badges Earned",
        rank: "Current Rank",
      },
      coursesInProgress: "Courses in Progress",
      latestAchievements: "Latest Achievements",
      activity: {
        thisWeek: "This Week",
        streak: "day streak",
        streakUnit: "Days",
      },
      history: {
        title: "Activity History",
        completed: "Completed",
        joined: "Joined Path",
        empty: "No activity yet. Start learning!",
      },
      progress: "Progress",
      readyToLevelUp: "Ready to level up your skills?",
      myCourses: {
        title: "My Courses",
        empty: {
          title: "You haven't enrolled in any courses yet",
          description: "Browse our courses to start your learning journey",
          browse: "Browse Courses",
        },
      },
    },
    auth: {
      loginRequired: "Login to your account to join the course",
    },
    hero: {
      title: "Become a Future IT Expert",
      subtitle:
        "Learn the latest technologies, gain experience, and build your career.",
      cta: "Start Now",
      secondaryCta: "Learn More",
    },
    learn: {
      title: "Learning Center",
      subtitle: "Choose your learning path and start your cybersecurity journey",
      allContent: "All Content",
      noContent: "No content found for this category yet.",
      tabs: {
        all: "All",
        path: "Learning Path",
        lessons: "Lessons",
        labs: "Labs",
        modules: "Modules",
        quiz: "Quiz",
      },
      sidebar: {
        role: "Role",
        level: "Level",
        roles: {
          soc: "IT Specialist",
          pen: "Network Engineer",
          network: "System Admin",
        },
        levels: {
          beginner: "Beginner",
          intermediate: "Intermediate",
          advanced: "Advanced",
        },
      },
      courses: [
        {
          title: "IT Essentials",
          description:
            "Complete fundamentals for beginners covering Hardware and Operating Systems.",
        },
        {
          title: "CCNA Prep",
          description:
            "Cisco certification preparation and networking engineering fundamentals.",
        },
      ],
    },
    quiz: {
      question: "Question",
      next: "Next",
      seeResult: "See Result",
      congratulations: "Congratulations!",
      tryAgain: "Try Again",
      score: "Score",
      passCriteria: "Pass Criteria: 80%",
      completed: "Quiz Completed",
      loading: "Loading...",
    },
    pricing: {
      title: "Choose Your Path",
      subtitle: "Invest in your future with our flexible pricing plans",
      monthly: "Monthly",
      yearly: "Yearly",
      popular: "Most Popular",
      startWith: "Start with",
      month: "month",
      year: "year",
      features: "Features",
      tiers: [
        {
          name: "Starter",
          price: "0",
          description: "Perfect for beginners exploring cybersecurity.",
          features: [
            "Access to 5 intro courses",
            "Community forum access",
            "Basic labs",
            "Mobile app access",
          ],
        },
        {
          name: "Pro",
          price: "29",
          description: "For serious learners ready to skill up.",
          features: [
            "Unlimited access to all courses",
            "Advanced labs",
            "Certificate of completion",
            "Priority support",
            "Offline downloads",
          ],
        },
        {
          name: "Team",
          price: "99",
          description: "For teams and organizations.",
          features: [
            "5 Pro accounts",
            "Team progress tracking",
            "Admin dashboard",
            "Custom learning paths",
            "API access",
          ],
        },
      ],
    },
    settings: {
      title: "Profile Settings",
      displayName: "Display Name",
      avatarUrl: "Profile Image URL",
      save: "Save Changes",
      saving: "Saving...",
      success: "Profile updated successfully!",
      error: "Failed to update profile",
    },

    home: {
      features: [
        {
          title: "Virtual Labs",
          description:
            "Practice in real-time environments without setting up your own infrastructure.",
        },
        {
          title: "Expert Content",
          description:
            "Curated learning paths designed by industry veterans and principal engineers.",
        },
        {
          title: "Community Support",
          description:
            "Join a thriving community of engineers sharing knowledge and code.",
        },
      ],
      highlights: {
        title: "Learning Paths",
        items: [
          {
            title: "IT-Essentials",
            level: "Beginner",
            modules: "Fundamentals",
            description:
              "First step into the world of IT. Learn the basics of computer hardware, software and networking from scratch.",
            link: "/courses/it-essentials",
            icon: "Monitor",
          },
          {
            title: "CCNA Prep",
            level: "Intermediate",
            modules: "Certification",
            description:
              "Preparation for professional network engineering with Cisco equipment. Fundamentals of Routing, Switching and cybersecurity.",
            link: "/courses/ccna-prep",
            icon: "Network",
          },
        ],
      },
      whyChooseUs: {
        title: "Why Choose Us?",
        subtitle: "Experience the future of network engineering education.",
        items: [
          {
            title: "Real-World Experience",
            description:
              "Gain hands-on experience by working with real-life scenarios in our labs.",
          },
          {
            title: "Professional Mentor Support",
            description:
              "Get 24/7 support from our AI mentor and industry experts anytime you need it.",
          },
          {
            title: "International Certification",
            description:
              "Prepare thoroughly for industry-standard certifications like CCNA and CCNP.",
          },
        ],
      },
      communitySection: {
        discord: {
          title: "Don't Study Alone.",
          description:
            "Join our Discord labs and collaborate with peers in real-time.",
          button: "Join Community Labs",
          chat: {
            user1: "NetNinja",
            message1: "Can someone check my OSPF config in Lab Room 3?",
            user2: "Admin_Bot",
            message2:
              "@NetNinja Support ticket created. Instructor is on the way!",
          },
        },
        linkedin: {
          title: "Connect Professionally.",
          description: "Network with industry experts and alumni on LinkedIn.",
          button: "Follow on LinkedIn",
          successStory: {
            name: "Sara Chen",
            message:
              "Just passed my CCNA exam! Thanks to NextGen Academy's amazing labs.",
            reply: "Congrats Sara! 🎉 Hard work pays off!",
          },
        },
      },
    },
    common: {
      viewDetails: "View Details",
      startLearning: "Start Learning",
      popular: "Popular",
      modules: "Modules",
      levels: {
        beginner: "Beginner",
        intermediate: "Intermediate",
        advanced: "Advanced",
        expert: "Expert",
      },
      lessons: "Lessons",
      partOf: "Part of:",
      comingSoon: "This section will be active soon",
    },
    leaderboard: {
      title: "Leaderboard",
      subtitle: "Our top students and their achievements",
      rank: "Rank",
      user: "User",
      xp: "XP",
      streak: "Streak",
      badges: "Badges",
      yours: "You",
      ranks: {
        novice: "Novice",
        apprentice: "Apprentice",
        specialist: "Specialist",
        elite: "Elite Analyst",
      },
    },
    tools: {
      title: "Network Tools",
      ipv4: {
        title: "IPv4 Calculator",
        ipAddress: "IP Address",
        cidr: "CIDR / Prefix",
        calculate: "Calculate",
        results: {
          network: "Network Address",
          broadcast: "Broadcast Address",
          first: "First Host",
          last: "Last Host",
          hosts: "Total Hosts",
          mask: "Subnet Mask",
          wildcard: "Wildcard Mask",
          binary: "Binary View",
        },
      },
      ipv6: {
        title: "IPv6 Calculator",
        address: "IPv6 Address",
        prefix: "Prefix Length",
        calculate: "Calculate",
        expand: "Expand",
        compress: "Compress",
        results: {
          expanded: "Expanded Form",
          compressed: "Compressed Form",
          prefix: "Network Prefix",
          interfaceId: "Interface ID",
        },
      },
    },
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  getLocalizedLevel: (level: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("AZ");

  useEffect(() => {
    // Only run on client side to avoid hydration mismatch
    const stored = localStorage.getItem("language") as Language;
    if (stored && (stored === "AZ" || stored === "EN")) {
      // Use setTimeout to avoid "setState synchronously in effect" warning
      setTimeout(() => setLanguage(stored), 0);
    }
  }, []);

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("language", lang);
  };

  const getLocalizedLevel = (level: string) => {
    const t = translations[language];
    const key = level.toLowerCase() as keyof typeof t.common.levels;
    return t.common.levels[key] || level;
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage: handleSetLanguage,
        t: translations[language],
        getLocalizedLevel,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
