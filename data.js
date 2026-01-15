/* --- DATA MASTER SISWA, GURU & CONFIG MENU --- */

const RAW_DATA = {
    MTS: {
        "Kelas 7 Putri": ["Adila Faradisyah","Aisa Pramita","Asri Syabillah Fathona Putri","Celsi Uliasari","Dzakiyyah Abidah","Eza Daneska","Nabila Azzahra","Permata Najwa","Pratiiwi Ramadhona","VEGA MARYANTI","Zulfia Mawaddah","Annisa Safitri","Diana Shavri Wardini","Khayla Latifah","Nurin Nazua Faizah","Merly Aninur Ain'i"],
        "Kelas 8 Putri": ["Arneta Prisillia","Azzahra Syaila","Bais Nauratul Hasanah","Devita Dhini Sefiarani","Elfina Marsya Wijayanti","Fathina Uzma Putri","Juwita Pratiwi Azzahra","Meilia","Nurhidayah BR Panggabean","Nur sopiah Sitompul","Sella Anggraeni","Silvia Ariyanti Ramadhani","Susan Amelya","Ulan Mardiyah"],
        "Kelas 9 Putri": ["Aprilia Wulansari","Aqila Khoirunisa","Arina Dini Subianti","Ayatul Khusna","Ayu Safrini","Divani Gita Az Zuhruf","Dista Vilanda","Imel Aulia Lutvi Az Zahro","Mia Ardianti","Nadia Asyifa","Navela Vidia Arta","Naila Salsabila Al-Fadlillah","Reisya Qori Sefina","Salisa Rahma Nuraeni","Siti Fatimatus Zahro","Zhafira Malinda Putri"],
        "Kelas 7 Putra": ["Abdur Rohim","Muhammad Abdul Karim","Al-Faiz Daniansyah","M. Dimas Abi Nazar","Amsar Dodi Pratama","Bilal Pratama","Fadlan Ramadhon","M. Aska Pratama","Tora Maulana Zikro","Nizam Noval Ghifari. W","Rafa Setiawan","Rafiqi Hamlan","Syarif Hidayatullah","Danes Naufal El-Rafif","M. Zakir  Sujak","Yazidurrohmat Al Kafi","Muhamad Ravi Marjuansyah","M. Isi Al Sabil","M. Hakkul Yakin","Dzaki Abdur Rozak","Ary Yoga Saputra"],
        "Kelas 8 Putra": ["Ahmad Bayu Prayogo","Ahmad Raditya Pratama","Ahmad Rifqi Azhar","Ahzak Pratama","Alif Surya Dinata","Ananda Dwiqi Syaputra","Hasaoran Panggabean","Imam Al Ajilan","M. Fadil Annajmi","Muhammad Rizki Ufadil","Muhammad. Saum Arfaizi","M. Warid Ruzain","M. Raji Amwaludin","Muhammad Fadholi","Muhammad Qhadafi","Nawwa Thohal Arfi","Rafa Putra Pradana","Rahmat Ali Sya'bana","Risky  Anugrah Pratama","Try Elphandi","ALFIAN SHAID MAULANA","REYANSA"],
        "Kelas 9 Putra": ["Afif Fudin","M. Ali Ma'sum","M. Aditya","Muhammad Nur Ilham","Wildan Haikal"]
    },
    SMK: {
        "Kelas 10 OTKP": ["RAHMA GALUH","VIKA AYU"],
        "Kelas 11 OTKP": ["RIKA INAYAH TURROSIDA","DESTIANA IRAMA SAGITA","NAYLA ZAKIA","NURMA FADILA","SYARIFA INAYAH","AULIA NISA SUSANTI","NADA SYIFA","NAYLA SALSABILA","KEYLA AWALLYYAH","VIVI MARVIANA","AMALIA PRIANDINI","DECHA SHEILA MARCIANA","AASNAWATI"],
        "Kelas 12 OTKP": ["siti aminah","Laila Nurhayati","putri dwi aryani","ririn lilia rutpa","halimatul wirda"],
        "Kelas 10 MM": ["M. RIZKY","M. RASEL AL-FADIL","MARCEL","M. IRSYAD ZAKARIYA","M. BAGAS KURNIAWAN","HAFISH MAULANA AHMAD","AHMAD FATIR QODRI","M. MUZAKI FADLU ROSYID"],
        "Kelas 11 MM": ["RIZKI WISNU AJI","AKRIM WILDAN JAGANDI","SAHRIL ROMADON","M.IBNU ZIDANE ARDIANSYAH","TEGAR AVIAN PRATAMA","M. IDHAM JAUHARI","M. ZHAFIF NAZAMZI","AMIRUL SIDIK","YUDA RISKI ABRIANSYAH","REHAN SUKMA MAULANA","EGI RIANTO","RIKAL DANDA AFDAL FIRDAUS","HAJRIYANSA"],
        "Kelas 12 MM": ["Ahmad Ziqri","Muhammad Nur Kholis","Efran Adiwinata","Ahmad Willdan Pratama","Ibnu Delta Erlando","Muhammad Fadhil","Yopika Ardiansa","Al Fajri Chandra Nurrosid","Khanan Maulana Fiqri","Albi Salwi Nasabil","Juliando Praginda","Satria Febrian","April Saputra"]
    },
    
    // STRUKTUR DATA GURU BARU (3 KATEGORI)
    GURU: {
        MTS: [
            // Data Guru Lama
            { nama: "Abdul Karim, S.Pd.I", jabatan: "Guru/Staff" },
            { nama: "Ahmad Afandi, S.Pd.I", jabatan: "Guru/Staff" },
            { nama: "Winta Yulfi kharisna,S.Sos", jabatan: "Guru/Staff" },
            { nama: "Echy Novita Sari, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Fadila Saputra, S.Si", jabatan: "Guru/Staff" },
            { nama: "Hariyah", jabatan: "Guru/Staff" },
            { nama: "Irma Windarti, S. Sos", jabatan: "Guru/Staff" },
            { nama: "Khumaidi, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Luthvana Miftakhul Fu'adah", jabatan: "Guru/Staff" },
            { nama: "Siti Halimah, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Siti Umukulsum, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Suhardi, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Untung Purnomo", jabatan: "Guru/Staff" },
            { nama: "Uswatun Hasanah", jabatan: "Guru/Staff" },
            { nama: "Welly Rahma yuriska", jabatan: "Guru/Staff" },
            { nama: "Yuyun Yuniar, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Zainal Muttaqin, S.Pd.I", jabatan: "Guru/Staff" },
            { nama: "Zuhro Iwatip, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Ghozi, S.Pd.I", jabatan: "Guru/Staff" }
        ],
        SMK: [
            { nama: "Zuhro Iwatip, S.Pd", jabatan: "Kepala Sekolah SMK" },
            { nama: "Khumaidi, S.Pd", jabatan: "Kepala Madrasah MTs" },
            { nama: "Zainal Muttaqin, S.Pd.I", jabatan: "Waka Kesiswaan MTs" },
            { nama: "Muhammad Fatih, S.Pd.I", jabatan: "Tata Usaha" },
            { nama: "Suhardi, S.Pd", jabatan: "Waka Kesiswaan SMK" },
            { nama: "Irma Windarti, S. Sos", jabatan: "Waka Kurikulum SMK" },
            { nama: "Agus Kurniawan", jabatan: "Operator SMK" },
            { nama: "Deva Ariyani, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Echy Novita Sari, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Hariyah", jabatan: "Guru/Staff" },
            { nama: "Winta Yulfi Karisna, S. Sos", jabatan: "Guru/Staff" },
            { nama: "Maryono", jabatan: "Guru/Staff" },
            { nama: "Ina Ambarwati, S.Sos, M.A", jabatan: "Guru/Staff" },
            { nama: "Aidil Pajri, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Abdul Hadi, S.Pd", jabatan: "Guru/Staff" },
            { nama: "Ulul Azmi", jabatan: "Guru/Staff" },
            { nama: "Fadila Saputra, S.Si", jabatan: "Guru/Staff" },
            { nama: "Muhammad Syahrul Mubarok", jabatan: "Guru/Staff" },
            { nama: "Kelvin Ms, S.Pd", jabatan: "Guru/Staff" }
            
            
        ],
        PRAMUKA: [
            { nama: "Untung Purnomo", jabatan: "Pembina Pramuka" },
            { nama: "Dodi Kurniawan", jabatan: "Pembina Pramuka" }
        ]
    },

    PAYMENT_INFO: {
        "Pondok": {
            kategori: "(Bulanan Pondok)",
            metode: "Transfer Bank",
            bank: "BANK BRI",
            norek: "814901002979504",
            penerima: "SRI WAHYUNINGSIH(NENG LULUK)",
            icon: "fa-landmark",
            konfirmasi: "081994945505"
        },
        "SMK": {
            kategori: "(Bulanan SMK)",
            metode: "Transfer Bank",
            bank: "Bank 9 Jambi",
            norek: "3005738503",
            penerima: "Irma Windarti",
            icon: "fa-landmark",
            konfirmasi: "085198378209"
        },
        "MTS": {
            kategori: "(Bulanan MTS)",
            metode: "Transfer Bank",
            bank: "BANK BRI",
            norek: "560401019262539",
            penerima: "SITI HALIMAH",
            icon: "fa-landmark",
            konfirmasi: "082317634435"
        }
    },

    MAPEL: {
        MTS: ["Bahasa Indonesia", "Matematika", "IPA", "IPS", "Bahasa Inggris", "Bahasa Arab", "Quran", "Fiqih", "SKI", "IMLAK" , "AHLAK", "NAHU", "SOROF", "PKN",],
        SMK: ["SEJARAH","PAI", "RETORIKA", "NAHU", "Bahasa Indonesia", "KESEKRETARISAN", "B.Inggris", "EKONOMI", "Matematika", "IPA", "SOROF", "SISKOMDIK", "PENJASKES", "PKN", "DESAIN GRAFIS", "EDITING VIDEO", "PRAKTEK TKR",],
        PRAMUKA: ["Heking", "PBB", "Sandi & Morse", "Semaphore", "Tali Temali"]
    }
};
const MENUS = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fa-tachometer-alt', children: [] },

    { id: 'pembayaran', label: 'Pembayaran Administrasi', icon: 'fa-credit-card', children: [] },

    {
    id: 'data_master_group',
    label: 'Data Guru dan Siswa',
    icon: 'fa-database',
    children: [
        { id: 'view-guru-mts', label: 'Data Guru MTS' },
        { id: 'view-guru-smk', label: 'Data Guru SMK' },
        { id: 'view-guru-pramuka', label: 'Data Guru Pramuka' },
        { id: 'view-siswa-mts', label: 'Data Siswa MTS' },
        { id: 'view-siswa-smk', label: 'Data Siswa SMK' },
        { id: 'view-siswa-pramuka', label: 'Data Siswa Pramuka' }
    ]
    },

    { 
        id: 'program', 
        label: 'Manajemen Program', 
        icon: 'fa-calendar-alt', 
        children: [
            { id: 'prog-mts', label: 'Program Bulanan MTS' },
            { id: 'prog-smk', label: 'Program Bulanan SMK' },
            { id: 'prog-pramuka', label: 'Program Bulanan Pramuka' }
        ]
    },
    
    {
        id: 'absensi',
        label: 'Absensi & Rekap Absensi Siswa dan Guru',
        icon: 'fa-clipboard-user',
        children: [
            // MENU BARU: Menyatukan semua absensi siswa
            { id: 'absensi-siswa-terpadu', label: 'Absensi Siswa' },
            { id: 'absensi-guru', label: 'Absensi Guru' },
            // Menu rekap tetap ada
            { id: 'rekap-absensi', label: 'Rekap Absensi Siswa' },
            { id: 'rekap-absensi-mts', label: 'Rekap Absensi Guru MTS' },
            { id: 'rekap-absensi-smk', label: 'Rekap Absensi Guru SMK' },
            { id: 'rekap-absensi-pramuka', label: 'Rekap Absensi Guru Pramuka'}
        ]
    },
    
    { 
        id: 'laporan', 
        label: 'Administrasi & Laporan', 
        icon: 'fa-file-alt', 
        children: [
            { id: 'surat-izin', label: 'Surat Izin Guru/Staff' },
            { id: 'laporan-wali', label: 'Lap. Mingguan Wali Murid' },
            { id: 'laporan-umum', label: 'Laporan Umum' }
        ]
    }
    
    
];