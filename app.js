/* --- APPLICATION LOGIC --- */
// State Global Sederhana
/* --- BASE64 ASSET LOGO SMK --- */
const store = {
    attendance: JSON.parse(localStorage.getItem('attendanceData')) || [],
    currentPage: 'dashboard', // Set default ke Dashboard
    currentClassTab: 'dashboard',
    currentGuruTab: 'MTS', // BARU: Default tab untuk guru
    openSubmenu: null, // BARU: Menyimpan ID grup menu yang terbuka
    selectedActivity: 'Apel', // Default activity untuk rekap
    selectedActivitySiswa: 'Apel', // Default activity untuk rekap siswa
    capturedPhotos: {} // BARU: Menyimpan foto yang di-capture per ID
}

// Global variables untuk kamera
let currentStream = null;
let currentCanvas = null;
let currentVideo = null;
let lastCapturedPhoto = null; // Menyimpan foto terakhir yang di-capture

// Fungsi untuk membuka kamera
async function openCamera() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        currentStream = stream;

        // Buat modal kamera
        const modal = document.createElement('div');
        modal.id = 'cameraModal';
        modal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.8); z-index: 1000; display: flex;
            justify-content: center; align-items: center;
        `;

        modal.innerHTML = `
            <div style="background: white; padding: 20px; border-radius: 10px; max-width: 500px; width: 90%;">
                <h3 style="margin-bottom: 15px; text-align: center;">Ambil Foto</h3>
                <video id="cameraVideo" autoplay playsinline style="width: 100%; border-radius: 8px;"></video>
                <canvas id="cameraCanvas" style="display: none;"></canvas>
                <div style="display: flex; gap: 10px; margin-top: 15px; justify-content: center;">
                    <button class="btn btn-primary" onclick="capturePhoto()">Ambil Foto</button>
                    <button class="btn btn-danger" onclick="closeCamera()">Tutup</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        currentVideo = document.getElementById('cameraVideo');
        currentCanvas = document.getElementById('cameraCanvas');
        currentVideo.srcObject = stream;
    } catch (error) {
        alert('Tidak dapat mengakses kamera: ' + error.message);
    }
}

// Fungsi untuk mengambil foto
function capturePhoto() {
    if (!currentVideo || !currentCanvas) return;

    const context = currentCanvas.getContext('2d');
    currentCanvas.width = currentVideo.videoWidth;
    currentCanvas.height = currentVideo.videoHeight;
    context.drawImage(currentVideo, 0, 0);

    const dataURL = currentCanvas.toDataURL('image/jpeg');
    lastCapturedPhoto = dataURL; // Simpan foto terakhir yang di-capture
    // Simpan foto dengan key sederhana (misalnya nama guru atau ID)
    // Untuk sementara, gunakan timestamp sebagai key
    const key = Date.now().toString();
    store.capturedPhotos[key] = dataURL;

    // Set ke input file jika ada
    const fileInput = document.getElementById('buktiFoto');
    if (fileInput) {
        // Convert dataURL to File object
        fetch(dataURL)
            .then(res => res.blob())
            .then(blob => {
                const file = new File([blob], 'captured.jpg', { type: 'image/jpeg' });
                const dt = new DataTransfer();
                dt.items.add(file);
                fileInput.files = dt.files;
                closeCamera(); // Tutup kamera setelah file berhasil diset
            });
    } else {
        closeCamera();
    }
}

// Fungsi untuk menutup kamera
function closeCamera() {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
        currentStream = null;
    }

    const modal = document.getElementById('cameraModal');
    if (modal) {
        modal.remove();
    }

    currentVideo = null;
    currentCanvas = null;
}
/* --- CORE FUNCTIONS --- */
// Fungsi baru untuk membuka/menutup sub-menu
window.toggleSubmenu = function(groupId) {
    if (store.openSubmenu === groupId) {
        store.openSubmenu = null; // Tutup jika sudah terbuka
    } else {
        store.openSubmenu = groupId; // Buka menu yang baru
    }
    renderSidebar(); // Render ulang sidebar untuk menerapkan perubahan
}
document.addEventListener('DOMContentLoaded', () => {
    init();
});

function init() {
    renderSidebar();
    updateDate();
    navigateTo('dashboard');
    
    // Event Listeners
    document.getElementById('overlay').addEventListener('click', toggleSidebar);
    document.getElementById('toggleSidebarBtn').addEventListener('click', toggleSidebar);
}

function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('current-date').innerText = new Date().toLocaleDateString('id-ID', options);
}

function toggleSidebar() {
    const sb = document.getElementById('sidebar');
    const overlay = document.getElementById('overlay');
    sb.classList.toggle('open');
    overlay.classList.toggle('active');
}

// Attach navigateTo to window so HTML can access it
window.navigateTo = function(pageId) {
    store.currentPage = pageId;
    
    // Update Active Menu
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const activeLink = document.querySelector(`.nav-item[data-page="${pageId}"]`);
    if(activeLink) activeLink.classList.add('active');

    // Render Content Based on Page ID
    const content = document.getElementById('content-body');
    const header = document.getElementById('page-header');
    
    // Reset Content
    content.innerHTML = ''; 

    // Logic Render Halaman
    switch(pageId) {
        case 'dashboard':
            header.innerText = "Dashboard";
            renderDashboard(content);
            break;
            // --- SUB MENU DATA GURU ---
        case 'view-guru-mts':
            header.innerText = "Data Guru MTS";
            renderSpecificGuruCategory(content, 'MTS'); 
            break;
        case 'view-guru-smk':
            header.innerText = "Data Guru SMK";
            renderSpecificGuruCategory(content, 'SMK'); 
            break;
        case 'view-guru-pramuka':
            header.innerText = "Data Guru Pramuka";
            renderSpecificGuruCategory(content, 'PRAMUKA'); 
            break;
        // --- SUB MENU DATA SISWA (TAMBAHAN BARU) ---
        case 'view-siswa-mts':
            header.innerText = "Data Siswa MTS";
            renderDataSiswaTabbed(content, 'MTS');
            break;
        case 'view-siswa-smk':
            header.innerText = "Data Siswa SMK";
            renderDataSiswaTabbed(content, 'SMK');
            break;
        case 'view-siswa-pramuka':
            header.innerText = "Data Siswa Pramuka";
            renderDataSiswaTabbed(content, 'PRAMUKA');
            break;   
        case 'prog-mts':
            header.innerText = "Program Bulanan Guru MTS";
            renderProgramForm(content, 'MTS');
            break;
        case 'prog-smk':
            header.innerText = "Program Bulanan Guru SMK";
            renderProgramForm(content, 'SMK');
            break;
        case 'prog-pramuka':
            header.innerText = "Program Bulanan Pramuka";
            renderProgramForm(content, 'PRAMUKA');
            break;
        case 'absensi-siswa-terpadu':
            header.innerText = "Absensi Siswa (Terpadu)";
            renderAbsensiSiswaStep1(content);
            break;
        case 'absensi-guru':
            header.innerText = "Absensi Guru";
            renderAbsensiGuruKategori(content);
            break;
        case 'rekap-absensi':
            header.innerText = "Rekap Absensi Siswa Terpadu";
            renderRekapSiswaTerpadu(content);
            break;
        case 'rekap-absensi-mts':
            header.innerText = "Rekap Absensi Formal MTS";
            renderRekap(content, 'MTS');
            break;
        case 'rekap-absensi-smk':
            header.innerText = "Rekap Absensi Formal SMK";
            renderRekap(content, 'SMK');
            break;
        case 'rekap-absensi-pramuka':
            header.innerText = "Rekap Absensi Pramuka";
            renderRekap(content, 'PRAMUKA');
            break;
        case 'surat-izin':
            header.innerText = "Surat Izin Guru & Staff";
            renderSuratIzin(content);
            break;
        case 'laporan-wali':
            header.innerText = "Laporan Mingguan Wali Murid";
            renderLaporanWali(content);
            break;
        case 'laporan-umum':
            header.innerText = "Laporan & Export";
            renderLaporanUmum(content);
            break;
        case 'pembayaran':
            header.innerText = "Pembayaran Administrasi";
            renderPembayaranAdm(content);
            break;
    }

    // Close sidebar on mobile after click
    if(window.innerWidth <= 768) {
        const sb = document.getElementById('sidebar');
        const overlay = document.getElementById('overlay');
        sb.classList.remove('open');
        overlay.classList.remove('active');
    }
}
function renderSidebar() {
    const container = document.getElementById('menu-container');
    let html = '';

    MENUS.forEach(menu => {
        // 1. Jika menu tidak memiliki children (seperti Dashboard)
        if (menu.children.length === 0) {
            const isActive = store.currentPage === menu.id ? 'active' : '';
            html += `
                <div class="nav-item ${isActive}" data-page="${menu.id}" onclick="navigateTo('${menu.id}')">
                    <i class="fa-solid ${menu.icon}"></i>
                    <span>${menu.label}</span>
                </div>
            `;
        } 
        // 2. Jika menu memiliki children (Grup Menu)
        else {
            const isOpen = store.openSubmenu === menu.id;
            const activeGroup = menu.children.some(child => child.id === store.currentPage) ? 'active-group' : '';
            
            // Item Utama (Parent) - bertindak sebagai tombol toggle
            html += `
                <div class="nav-item parent-item ${activeGroup} ${isOpen ? 'open' : ''}" onclick="toggleSubmenu('${menu.id}')">
                    <i class="fa-solid ${menu.icon}"></i>
                    <span>${menu.label}</span>
                    <i class="fa-solid ${isOpen ? 'fa-chevron-up' : 'fa-chevron-down'}" style="margin-left: auto; font-size: 0.7rem;"></i>
                </div>
            `;
            
            // Sub-menu (Children)
            if (isOpen) {
                html += `<div class="submenu-container" id="submenu-${menu.id}">`;
                menu.children.forEach(child => {
                    const isActive = store.currentPage === child.id ? 'active' : '';
                    html += `
                        <div class="nav-item sub-item ${isActive}" data-page="${child.id}" onclick="navigateTo('${child.id}')">
                            <span style="margin-left: 35px;">${child.label}</span>
                        </div>
                    `;
                });
                html += `</div>`;
            }
        }
    });

    container.innerHTML = html;
}

/* --- RENDERERS --- */
function calculateDashboardData() {
    const totalSiswaMTS = Object.values(RAW_DATA.MTS).flat().length;
    const totalSiswaSMK = Object.values(RAW_DATA.SMK).flat().length;
    const totalSiswa = totalSiswaMTS + totalSiswaSMK;
    const totalGuru = RAW_DATA.GURU.MTS.length + RAW_DATA.GURU.SMK.length + RAW_DATA.GURU.PRAMUKA.length;

    const today = new Date().toISOString().split('T')[0]; // Format YYYY-MM-DD

    // Ambil data absensi siswa dari localStorage
    const siswaHistory = JSON.parse(localStorage.getItem('siswaTerpaduAttendanceHistory')) || [];
    const guruHistory = JSON.parse(localStorage.getItem('guruAbsensiFormHistory')) || [];

    // Fungsi untuk menghitung statistik siswa per kategori
    const getSiswaStats = (kategori) => {
        const records = siswaHistory.filter(h => h.date === today && h.category === kategori);
        const allData = records.flatMap(r => r.data);

        let hadir = 0, izin = 0, sakit = 0, alpha = 0;
        const details = [];
        allData.forEach(d => {
            if(d.status === 'H') hadir++;
            else if(d.status === 'I') { izin++; details.push(`${d.nama} (Izin)`); }
            else if(d.status === 'S') { sakit++; details.push(`${d.nama} (Sakit)`); }
            else if(d.status === 'A') { alpha++; details.push(`${d.nama} (Alpha)`); }
        });

        return { hadir, izin, sakit, alpha, details };
    };

    // Fungsi untuk menghitung statistik guru per level
    const getGuruStats = (level) => {
        const records = guruHistory.filter(h => h.tanggal === today && h.level === level);

        let hadir = 0, izin = 0, sakit = 0, alpha = 0;
        const details = [];
        records.forEach(r => {
            if(r.status === 'H') hadir++;
            else if(r.status === 'I') { izin++; details.push(`${r.nama} (Izin)`); }
            else if(r.status === 'S') { sakit++; details.push(`${r.nama} (Sakit)`); }
            else if(r.status === 'A') { alpha++; details.push(`${r.nama} (Alpha)`); }
        });

        return { hadir, izin, sakit, alpha, details };
    };

    // Hitung statistik untuk setiap kategori
    const statsMTS = getSiswaStats('MTS');
    const statsSMK = getSiswaStats('SMK');
    const statsPramukaMTS_Putra = getSiswaStats('Pramuka MTS Putra');
    const statsPramukaMTS_Putri = getSiswaStats('Pramuka MTS Putri');
    const statsPramukaSMK_Putra = getSiswaStats('Pramuka SMK Putra');
    const statsPramukaSMK_Putri = getSiswaStats('Pramuka SMK Putri');

    const statsGuruMTS = getGuruStats('MTS');
    const statsGuruSMK = getGuruStats('SMK');
    const statsGuruPramuka = getGuruStats('PRAMUKA');

    // Gabungkan Pramuka
    const pramukaHadir = statsPramukaMTS_Putra.hadir + statsPramukaMTS_Putri.hadir + statsPramukaSMK_Putra.hadir + statsPramukaSMK_Putri.hadir;
    const pramukaIzin = statsPramukaMTS_Putra.izin + statsPramukaMTS_Putri.izin + statsPramukaSMK_Putra.izin + statsPramukaSMK_Putri.izin;
    const pramukaSakit = statsPramukaMTS_Putra.sakit + statsPramukaMTS_Putri.sakit + statsPramukaSMK_Putra.sakit + statsPramukaSMK_Putri.sakit;
    const pramukaAlpha = statsPramukaMTS_Putra.alpha + statsPramukaMTS_Putri.alpha + statsPramukaSMK_Putra.alpha + statsPramukaSMK_Putri.alpha;
    const pramukaDetails = [
        ...statsPramukaMTS_Putra.details,
        ...statsPramukaMTS_Putri.details,
        ...statsPramukaSMK_Putra.details,
        ...statsPramukaSMK_Putri.details
    ];

    // Gabungkan Guru
    const guruHadir = statsGuruMTS.hadir + statsGuruSMK.hadir + statsGuruPramuka.hadir;
    const guruIzin = statsGuruMTS.izin + statsGuruSMK.izin + statsGuruPramuka.izin;
    const guruSakit = statsGuruMTS.sakit + statsGuruSMK.sakit + statsGuruPramuka.sakit;
    const guruAlpha = statsGuruMTS.alpha + statsGuruSMK.alpha + statsGuruPramuka.alpha;
    const guruDetails = [
        ...statsGuruMTS.details,
        ...statsGuruSMK.details,
        ...statsGuruPramuka.details
    ];

    // Data kehadiran real
    const realKehadiran = {
        siswaMTS: statsMTS.hadir,
        siswaSMK: statsSMK.hadir,
        siswaPramuka: pramukaHadir,
        guru: guruHadir,
    };

    const realKetidakhadiran = {
        siswaMTS: statsMTS.izin + statsMTS.sakit + statsMTS.alpha,
        siswaSMK: statsSMK.izin + statsSMK.sakit + statsSMK.alpha,
        siswaPramuka: pramukaIzin + pramukaSakit + pramukaAlpha,
        guru: guruIzin + guruSakit + guruAlpha,
        detailMTS: statsMTS.details,
        detailSMK: statsSMK.details,
        detailPramuka: pramukaDetails,
        detailGuru: guruDetails,
    };

    return {
        totalSiswa,
        totalGuru,
        totalSiswaMTS,
        totalSiswaSMK,
        mockKehadiran: realKehadiran, // Rename to realKehadiran but keep key for compatibility
        mockKetidakhadiran: realKetidakhadiran,
    };
}

function renderDashboard(container) {
    const data = calculateDashboardData();

    // Fungsi untuk membuat kartu ringkasan
    const createSummaryCard = (title, value, icon, color) => `
        <div class="card" style="flex: 1 1 200px; border-left: 5px solid ${color};">
            <div style="font-size: 0.8rem; color: var(--text-light); margin-bottom: 5px;">${title}</div>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <h2 style="color: ${color}; font-size: 2rem;">${value}</h2>
                <i class="fa-solid ${icon}" style="font-size: 1.8rem; color: ${color}40;"></i>
            </div>
        </div>
    `;

    // Fungsi untuk membuat kartu ketidakhadiran
    const createAbsenceCard = (title, count, details, icon, color) => `
        <div class="card" style="flex: 1 1 300px;">
            <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                <i class="fa-solid ${icon}" style="font-size: 1.2rem; color: ${color};"></i>
                <h4 style="color: ${color};">${title} (${count} Orang)</h4>
            </div>
            <ul style="padding-left: 20px; font-size: 0.9rem; color: var(--text-light);">
                ${details.map(d => `<li>${d}</li>`).join('')}
                ${details.length === 0 ? '<li>Nihil</li>' : ''}
            </ul>
        </div>
    `;

    container.innerHTML = `
        <div style="margin-bottom: 30px;">
            <h2>📊 Ringkasan Data Utama</h2>
            <p style="color: var(--text-light);">Overview cepat mengenai status sekolah.</p>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 20px; margin-bottom: 30px;">
            ${createSummaryCard("TOTAL SISWA", data.totalSiswa, "fa-users", "#6c5ce7")}
            ${createSummaryCard("TOTAL GURU", data.totalGuru, "fa-chalkboard-teacher", "#a29bfe")}
            ${createSummaryCard("HADIR MTS HARI INI", data.mockKehadiran.siswaMTS, "fa-check-circle", "#00b894")}
            ${createSummaryCard("HADIR SMK HARI INI", data.mockKehadiran.siswaSMK, "fa-check-circle", "#00cec9")}
            ${createSummaryCard("HADIR GURU HARI INI", data.mockKehadiran.guru, "fa-check-circle", "#fdcb6e")}
        </div>

        <div>
            <h2>🚨 Ketidak hadiran Hari Ini</h2>
            <p style="color: var(--text-light);">Detail siswa dan guru yang tidak hadir (Izin, Sakit, Alpha, Bolos).</p>
        </div>

        <div style="display: flex; flex-wrap: wrap; gap: 20px; margin-top: 20px;">
            ${createAbsenceCard(
                "MTS Tidak Hadir", 
                data.mockKetidakhadiran.siswaMTS, 
                data.mockKetidakhadiran.detailMTS, 
                "fa-user-times", 
                "#e17055"
            )}
            ${createAbsenceCard(
                "SMK Tidak Hadir", 
                data.mockKetidakhadiran.siswaSMK, 
                data.mockKetidakhadiran.detailSMK, 
                "fa-user-times", 
                "#ff7675"
            )}
            ${createAbsenceCard(
                "Guru Tidak Hadir", 
                data.mockKetidakhadiran.guru, 
                data.mockKetidakhadiran.detailGuru, 
                "fa-user-tie", 
                "#d63031"
            )}
        </div>
    `;
}

/* --- RENDERER DATA SISWA DENGAN TAB (MTS, SMK, PRAMUKA) --- */
function renderDataSiswaTabbed(container, category) {
    let tabs = [];
    let students = [];
    
    // 1. Tentukan Daftar Tab Berdasarkan Kategori
    if (category === 'MTS') {
        tabs = Object.keys(RAW_DATA.MTS); // Mengambil "Kelas 7 Putra" s/d "Kelas 9 Putri"
    } 
    else if (category === 'SMK') {
        tabs = Object.keys(RAW_DATA.SMK); // Mengambil "Kelas 10 OTKP" s/d "Kelas 12 MM"
    } 
    else if (category === 'PRAMUKA') {
        tabs = ['MTS (Putra)', 'MTS (Putri)', 'SMK (Putra/MM)', 'SMK (Putri/OTKP)'];
    }

    // Pastikan ada tab aktif default
    if (!store.currentClassTab || (category !== 'PRAMUKA' && !tabs.includes(store.currentClassTab))) {
        store.currentClassTab = tabs[0];
    } else if (category === 'PRAMUKA' && !tabs.includes(store.currentClassTab)) {
        store.currentClassTab = 'MTS (Putra)';
    }

    // 2. Filter Data Berdasarkan Tab Aktif
    if (category === 'MTS' || category === 'SMK') {
        students = (category === 'MTS' ? RAW_DATA.MTS : RAW_DATA.SMK)[store.currentClassTab] || [];
    } 
    else if (category === 'PRAMUKA') {
        if (store.currentClassTab === 'MTS (Putra)') {
            students = Object.keys(RAW_DATA.MTS).filter(k => k.includes('Putra')).flatMap(k => RAW_DATA.MTS[k]);
        } else if (store.currentClassTab === 'MTS (Putri)') {
            students = Object.keys(RAW_DATA.MTS).filter(k => k.includes('Putri')).flatMap(k => RAW_DATA.MTS[k]);
        } else if (store.currentClassTab === 'SMK (Putra/MM)') {
            students = Object.keys(RAW_DATA.SMK).filter(k => k.includes('MM')).flatMap(k => RAW_DATA.SMK[k]);
        } else if (store.currentClassTab === 'SMK (Putri/OTKP)') {
            students = Object.keys(RAW_DATA.SMK).filter(k => k.includes('OTKP')).flatMap(k => RAW_DATA.SMK[k]);
        }
    }

    // Helper function untuk pindah tab di dalam halaman ini
    window.updateSiswaPage = (newTab) => {
        store.currentClassTab = newTab;
        renderDataSiswaTabbed(container, category);
    };

    // 3. Render HTML
    let tabsHtml = tabs.map(t => `
        <button class="tab-btn ${store.currentClassTab === t ? 'active' : ''}" 
                onclick="updateSiswaPage('${t}')">${t}</button>
    `).join('');

    let rows = students.map((s, i) => `
        <tr>
            <td>${i+1}</td>
            <td>${s}</td>
            <td>${store.currentClassTab}</td>
            <td><span style="color:green; font-weight:bold;">Aktif</span></td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="card">
            <div style="margin-bottom: 20px;">
                <h3 style="margin-bottom: 10px;">Filter Data Kelas:</h3>
                <div class="tabs" style="display:flex; flex-wrap:wrap; gap:5px;">${tabsHtml}</div>
            </div>
            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th width="50">No</th>
                            <th>Nama Lengkap</th>
                            <th>Kategori/Kelas</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows || '<tr><td colspan="4" style="text-align:center;">Data tidak ditemukan</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderDataGuru(container) {
    const guruTabs = ['MTS', 'SMK', 'PRAMUKA'];
    
    // Helper change tab
    window.changeGuruTab = (tab) => {
        store.currentGuruTab = tab;
        navigateTo('data-guru');
    }

    let tabsHtml = guruTabs.map(tab => 
        `<button class="tab-btn ${store.currentGuruTab === tab ? 'active' : ''}" 
          onclick="changeGuruTab('${tab}')">Data ${tab}</button>`
    ).join('');

    // Ambil data berdasarkan Tab aktif
    const listGuru = RAW_DATA.GURU[store.currentGuruTab];

    let rows = listGuru.map((g, i) => `
        <tr>
            <td>${i+1}</td>
            <td>${g.nama}</td>
            <td>${g.jabatan}</td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="card">
            <h3>Master Data Guru</h3>
            <div class="tabs">${tabsHtml}</div>
            <div class="table-container">
                <table>
                    <thead><tr><th>No</th><th>Nama Guru</th><th>Jabatan</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        </div>
    `;
}

function renderProgramForm(container, level) {
    const years = [];
    for(let i=2024; i<=2034; i++) years.push(`${i}-${i+1}`);

    let subjects = RAW_DATA.MAPEL[level] || [];

    let classOptions;
    if(level === 'PRAMUKA') {
        classOptions = Object.keys(RAW_DATA.MTS).concat(Object.keys(RAW_DATA.SMK));
    } else {
        classOptions = Object.keys(RAW_DATA[level] || {});
    }

    const jurusan = ['OTKP', 'MM'];

    let extraFields = '';
    if(level === 'SMK') {
        extraFields = `<div class="form-group"><label>Jurusan</label><select>${jurusan.map(j=>`<option>${j}</option>`).join('')}</select></div>`;
    }

    container.innerHTML = `
        <div class="card" style="max-width: 800px; margin: 0 auto;">
            <div class="form-group">
                <label>Email</label>
                <input type="email" placeholder="jawaban anda">
            </div>
            <div class="form-group">
                <label>Nama Guru</label>
                <select>
                    <option disabled selected>Pilih Guru</option>
                    ${(() => {
                        let guruList;
                        if (level === 'PRAMUKA') {
                            guruList = RAW_DATA.GURU.PRAMUKA;
                        } else {
                            guruList = RAW_DATA.GURU.MTS.concat(RAW_DATA.GURU.SMK);
                        }
                        return guruList.map(g => `<option>${g.nama} (${g.jabatan})</option>`).join('');
                    })()}
                </select>
            </div>
            <div class="form-group">
                <label>Tahun Pengajaran</label>
                <select>${years.map(y=>`<option>${y}</option>`).join('')}</select>
            </div>
            <div class="form-group">
                <label>Mata Pelajaran</label>
                <select>${subjects.map(s=>`<option>${s}</option>`).join('')}</select>
            </div>
            <div class="form-group">
                <label>Kelas</label>
                <select>${classOptions.map(c=>`<option>${c}</option>`).join('')}</select>
            </div>
            ${extraFields}
            <div class="form-group">
                <label>Semester</label>
                <select><option>Ganjil</option><option>Genap</option></select>
            </div>
            <div class="form-group">
                <label>Bulan/Tahun (Contoh: Januari 2025)</label>
                <input type="text" placeholder="Januari 2025">
            </div>
            <button class="btn btn-primary" onclick="alert('Form Disimpan!')">Kirim Program</button>
        </div>
    `;
}

/* --- ABSENSI SISWA TERPADU: STEP 1 (PENGATURAN) --- */
function renderAbsensiSiswaStep1(container) {
    // State awal jika belum diset
    if (!store.absensiSetup) {
        store.absensiSetup = {
            tanggal: new Date().toISOString().split('T')[0],
            kategori: 'MTS',
            kegiatan: 'Apel',
            guru: '',
            mapel: '',
            jurusan: '',
            jam: '',
        };
    }

    const setup = store.absensiSetup;

    // Tentukan list guru & mapel berdasarkan kategori yang dipilih
    let guruGroup = setup.kategori.includes('Pramuka') ? 'PRAMUKA' : (setup.kategori.includes('SMK') ? 'SMK' : 'MTS');
    let listGuru = RAW_DATA.GURU[guruGroup] || [];
    let listMapel = RAW_DATA.MAPEL[guruGroup] || [];

    window.updateSetup = (key, val) => {
        store.absensiSetup[key] = val;
        if (key === 'kategori' && val !== 'SMK') {
            store.absensiSetup.jurusan = '';
        }
        renderAbsensiSiswaStep1(container); // Render ulang untuk update list guru/mapel
    };

    container.innerHTML = `
        <div class="card">
            <h3 style="margin-bottom:15px;"><i class="fa-solid fa-gear"></i> Form Pengaturan Absensi</h3>

            <div class="form-group" style="margin-bottom:15px;">
                <label><strong> Tanggal:</strong></label>
                <input type="date" class="form-control" value="${setup.tanggal}" onchange="updateSetup('tanggal', this.value)">
            </div>

            <div class="form-group" style="margin-bottom:15px;">
                <label><strong> Kategori Siswa:</strong></label>
                <select class="form-control" onchange="updateSetup('kategori', this.value)">
                    <option value="MTS" ${setup.kategori === 'MTS' ? 'selected' : ''}>MTS</option>
                    <option value="SMK" ${setup.kategori === 'SMK' ? 'selected' : ''}>SMK</option>
                    <option value="Pramuka MTS Putra" ${setup.kategori === 'Pramuka MTS Putra' ? 'selected' : ''}>Pramuka MTS Putra</option>
                    <option value="Pramuka MTS Putri" ${setup.kategori === 'Pramuka MTS Putri' ? 'selected' : ''}>Pramuka MTS Putri</option>
                    <option value="Pramuka SMK Putra" ${setup.kategori === 'Pramuka SMK Putra' ? 'selected' : ''}>Pramuka SMK Putra (MM)</option>
                    <option value="Pramuka SMK Putri" ${setup.kategori === 'Pramuka SMK Putri' ? 'selected' : ''}>Pramuka SMK Putri (OTKP)</option>
                </select>
            </div>

            <div class="form-group" style="margin-bottom:15px;">
                <label><strong> Kegiatan:</strong></label>
                <div class="tabs">
                    <button class="tab-btn ${setup.kegiatan === 'Apel' ? 'active' : ''}" onclick="updateSetup('kegiatan', 'Apel')">Apel</button>
                    <button class="tab-btn ${setup.kegiatan === 'Mapel' ? 'active' : ''}" onclick="updateSetup('kegiatan', 'Mapel')">Mapel</button>
                    <button class="tab-btn ${setup.kegiatan === 'Pramuka' ? 'active' : ''}" onclick="updateSetup('kegiatan', 'Pramuka')">Pramuka</button>
                </div>
            </div>

            <div class="form-group" style="margin-bottom:15px;">
                <label><strong> Nama Guru (${guruGroup}):</strong></label>
                <select class="form-control" onchange="updateSetup('guru', this.value)">
                    <option value="">-- Pilih Nama Guru --</option>
                    ${listGuru.map(g => `<option value="${g.nama}" ${setup.guru === g.nama ? 'selected' : ''}>${g.nama}</option>`).join('')}
                </select>
            </div>

            ${setup.kegiatan !== 'Apel' ? `
            <div class="form-group" style="margin-bottom:20px;">
                <label><strong> Mata Pelajaran:</strong></label>
                <select class="form-control" onchange="updateSetup('mapel', this.value)">
                    <option value="">-- Pilih Mata Pelajaran --</option>
                    ${listMapel.map(m => `<option value="${m}" ${setup.mapel === m ? 'selected' : ''}>${m}</option>`).join('')}
                </select>
            </div>
            ` : ''}

            ${setup.kegiatan === 'Mapel' ? `
            <div class="form-group" style="margin-bottom:20px;">
                <label><strong> Jam Ke:</strong></label>
                <select class="form-control" onchange="updateSetup('jam', this.value)">
                    <option value="">-- Pilih Jam Ke --</option>
                    <option value="1" ${setup.jam === '1' ? 'selected' : ''}>1</option>
                    <option value="2" ${setup.jam === '2' ? 'selected' : ''}>2</option>
                    <option value="3" ${setup.jam === '3' ? 'selected' : ''}>3</option>
                    <option value="4" ${setup.jam === '4' ? 'selected' : ''}>4</option>
                </select>
            </div>
            ` : ''}

            <button class="btn btn-primary" style="width:100%; padding:15px; font-weight:bold;" onclick="renderAbsensiSiswaStep2()">
                Berikutnya <i class="fa-solid fa-chevron-right"></i>
            </button>
        </div>
    `;
}

/* --- ABSENSI SISWA TERPADU: STEP 2 (PILIH KELAS & ABSEN) --- */
function renderAbsensiSiswaStep2() {
    const container = document.getElementById('content-body');
    const setup = store.absensiSetup;

    // Validasi
    if (!setup.guru || (setup.kegiatan !== 'Apel' && !setup.mapel)) {
        alert("Mohon lengkapi Guru" + (setup.kegiatan !== 'Apel' ? " dan Mapel" : "") + "!");
        return;
    }

    // Filter Kelas
    let rawSource = setup.kategori.includes('SMK') ? RAW_DATA.SMK : RAW_DATA.MTS;
    let filteredClasses = Object.keys(rawSource).filter(cls => {
        if (setup.kategori === 'Pramuka MTS Putra') return cls.includes('Putra');
        if (setup.kategori === 'Pramuka MTS Putri') return cls.includes('Putri');
        if (setup.kategori === 'Pramuka SMK Putra') return cls.includes('MM');
        if (setup.kategori === 'Pramuka SMK Putri') return cls.includes('OTKP');
        return true;
    });

    if (!store.activeAbsenClass || !filteredClasses.includes(store.activeAbsenClass)) {
        store.activeAbsenClass = filteredClasses[0];
    }

    const students = rawSource[store.activeAbsenClass] || [];

    // Tombol Tab Kelas
    let classTabs = filteredClasses.map(cls => `
        <button class="tab-btn ${store.activeAbsenClass === cls ? 'active' : ''}" 
                onclick="store.activeAbsenClass='${cls}'; renderAbsensiSiswaStep2()">
            ${cls}
        </button>
    `).join('');

    // Baris Tabel Siswa
    let rows = students.map((s, i) => `
        <tr>
            <td>${i+1}</td>
            <td style="font-weight:600;">${s}</td>
            <td>
                <div class="attendance-options">
                    <label class="radio-label h"><input type="radio" name="s-${i}" value="H"> H</label>
                    <label class="radio-label i"><input type="radio" name="s-${i}" value="I"> I</label>
                    <label class="radio-label s"><input type="radio" name="s-${i}" value="S"> S</label>
                    <label class="radio-label a"><input type="radio" name="s-${i}" value="A"> A</label>
                    <label class="radio-label b"><input type="radio" name="s-${i}" value="B"> B</label>
                </div>
            </td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="card" style="background:#f8fafc; border-left:4px solid var(--primary); margin-bottom:15px;">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <div style="font-size:0.85rem;">
                    <strong>Info:</strong> ${setup.kategori} | ${setup.kegiatan} | ${setup.guru} | ${setup.mapel}
                </div>
                <button onclick="renderAbsensiSiswaStep1(document.getElementById('content-body'))" class="btn-text">Ubah</button>
            </div>
        </div>

        <div class="card">
            <label><strong>Pilih Kelas:</strong></label>
            <div class="tabs" style="margin:10px 0;">${classTabs}</div>

            <div class="table-container">
                <table>
                    <thead><tr><th width="40">No</th><th>Nama Siswa</th><th width="150">Status</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
            
            <button class="btn btn-primary" style="width:100%; margin-top:20px;" onclick="saveAbsensiSiswaTerpadu('${store.activeAbsenClass}')">
                <i class="fa-solid fa-save"></i> Simpan Absensi ${store.activeAbsenClass}
            </button>
        </div>
    `;
}

/* --- RENDERER ABSENSI GURU FORM (APEL, MAPEL, PRAMUKA) --- */
function renderAbsensiGuruKategori(container) {
    // Inisialisasi state jika kosong
    if (!store.guruActivity) store.guruActivity = 'Apel';
    if (!store.guruLevel) store.guruLevel = 'MTS';
    if (!store.guruKategori) store.guruKategori = 'Datang'; // BARU: Default kategori Datang

    const subjects = ['B.Indonesia','B.Inggris','Desains grafis','Editing Video','Ekonomi','IPA','Kesektretarisan','Matematika','Nahwu','PAI','PKN','Penjaskes','Perbengkelan','Sejarah','Shorof','Simkomdig','Retorika'];
    const classesMTS = ['VII Putra','VII Putri','VIII Putra','VIII Putri','IX Putra','IX Putri'];
    const classesSMK = ['X','XI','XII'];

    // Fungsi ganti filter
    window.updateGuruView = (key, val) => {
        store[key] = val;
        renderAbsensiGuruKategori(container);
    };

    // Fungsi untuk toggle conditional fields
    window.toggleConditionalFields = () => {
        const activity = document.getElementById('guruActivitySelect').value;
        const level = document.getElementById('guruLevelSelect').value;
        const mapelGroup = document.getElementById('mapelGroup');
        const kelasGroup = document.getElementById('kelasGroup');

        if (activity === 'Mata Pelajaran') {
            mapelGroup.style.display = 'block';
            kelasGroup.style.display = 'block';
            // Update kelas options based on level
            const kelasSelect = document.getElementById('kelasSelect');
            kelasSelect.innerHTML = (level === 'MTS' ? classesMTS : classesSMK).map(c => `<option>${c}</option>`).join('');
        } else {
            mapelGroup.style.display = 'none';
            kelasGroup.style.display = 'none';
        }
    };

    // Update guru options based on level
    const updateGuruOptions = () => {
        const level = document.getElementById('guruLevelSelect').value;
        const guruSelect = document.getElementById('guruSelect');
        const guruList = RAW_DATA.GURU[level] || [];
        guruSelect.innerHTML = `<option disabled selected>Pilih Guru</option>${guruList.map(g => `<option value="${g.nama}">${g.nama} (${g.jabatan})</option>`).join('')}`;
    };

    // Initial render
    setTimeout(() => {
        updateGuruOptions();
        toggleConditionalFields();
    }, 0);

    container.innerHTML = `
        <div class="card" style="max-width: 800px; margin: 0 auto;">
            <div class="form-group">
                <label>Kategori Guru</label>
                <select id="guruLevelSelect" onchange="updateGuruView('guruLevel', this.value); updateGuruOptions(); toggleConditionalFields();">
                    <option value="MTS" ${store.guruLevel === 'MTS' ? 'selected' : ''}>MTS</option>
                    <option value="SMK" ${store.guruLevel === 'SMK' ? 'selected' : ''}>SMK</option>
                    <option value="PRAMUKA" ${store.guruLevel === 'PRAMUKA' ? 'selected' : ''}>PRAMUKA</option>
                </select>
            </div>
            <div class="form-group">
                <label>Kegiatan</label>
                <select id="guruActivitySelect" onchange="updateGuruView('guruActivity', this.value); toggleConditionalFields();">
                    <option value="Apel" ${store.guruActivity === 'Apel' ? 'selected' : ''}>Apel</option>
                    <option value="Mata Pelajaran" ${store.guruActivity === 'Mata Pelajaran' ? 'selected' : ''}>Mata Pelajaran</option>
                    <option value="Pramuka" ${store.guruActivity === 'Pramuka' ? 'selected' : ''}>Pramuka</option>
                </select>
            </div>
            <div class="form-group">
                <label>Kategori Absensi</label>
                <select id="guruKategoriSelect" onchange="updateGuruView('guruKategori', this.value);">
                    <option value="Datang" ${store.guruKategori === 'Datang' ? 'selected' : ''}>Datang</option>
                    <option value="Pulang" ${store.guruKategori === 'Pulang' ? 'selected' : ''}>Pulang</option>
                </select>
            </div>
            <div class="form-group" id="mapelGroup" style="display: none;">
                <label>Mata Pelajaran</label>
                <select id="mapelSelect">${subjects.map(s => `<option>${s}</option>`).join('')}</select>
            </div>
            <div class="form-group" id="kelasGroup" style="display: none;">
                <label>Kelas</label>
                <select id="kelasSelect"></select>
            </div>
            <div class="form-group">
                <label>Nama Guru</label>
                <select id="guruSelect">
                    <option disabled selected>Pilih Guru</option>
                </select>
            </div>
            <div class="form-group">
                <label>Status</label>
                <div class="attendance-options">
                    <label class="radio-label"><input type="radio" name="status" value="H"> H</label>
                    <label class="radio-label"><input type="radio" name="status" value="I"> I</label>
                    <label class="radio-label"><input type="radio" name="status" value="S"> S</label>
                    <label class="radio-label"><input type="radio" name="status" value="A"> A</label>
                </div>
            </div>
            <div class="form-group">
                <label>Bukti Foto</label>
                <button type="button" onclick="openCamera()">Buka Kamera</button>
                <input type="file" accept="image/*" capture="environment" id="buktiFoto" style="display:none;">
            </div>
            <div class="form-group">
                <label>Tanggal</label>
                <input type="date" id="tanggalAbsensi" value="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
                <label>Jam</label>
                <input type="time" id="jamAbsensi" value="${new Date().toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'})}">
            </div>
            <button class="btn btn-primary" onclick="saveAbsensiGuruForm()"><i class="fa-solid fa-save"></i> Simpan Absensi</button>
        </div>
    `;
}

// Fungsi otomatis isi jam
window.autoTime = (id) => {
    const now = new Date();
    document.getElementById(id).innerText = now.getHours().toString().padStart(2, '0') + ':' + 
                                            now.getMinutes().toString().padStart(2, '0');
};

// Fungsi Simpan (Hanya simulasi)
window.saveAbsensiGuru = () => {
    alert(`Absensi ${store.guruActivity} untuk ${store.guruLevel} berhasil disimpan!`);
};

// Function to update the guru table based on selected level
window.updateGuruTable = function() {
    const level = document.getElementById('guruLevelSelect').value;
    const teachers = RAW_DATA.GURU[level];

    let rows = teachers.map((teacher, i) => `
        <tr>
            <td>${i+1}</td>
            <td>${teacher.nama}</td>
            <td>
                <div class="attendance-options">
                    <label class="radio-label"><input type="radio" name="apel-${i}" value="H"> H</label>
                    <label class="radio-label"><input type="radio" name="apel-${i}" value="I"> I</label>
                    <label class="radio-label"><input type="radio" name="apel-${i}" value="S"> S</label>
                    <label class="radio-label"><input type="radio" name="apel-${i}" value="A"> A</label>
                </div>
            </td>
            <td>
                <div class="attendance-options">
                    <label class="radio-label"><input type="radio" name="pramuka-${i}" value="H"> H</label>
                    <label class="radio-label"><input type="radio" name="pramuka-${i}" value="I"> I</label>
                    <label class="radio-label"><input type="radio" name="pramuka-${i}" value="S"> S</label>
                    <label class="radio-label"><input type="radio" name="pramuka-${i}" value="A"> A</label>
                </div>
            </td>
        </tr>
    `).join('');

    document.getElementById('attendanceTableBody').innerHTML = rows;
};

// Function to save the guru attendance form
window.saveAbsensiGuruForm = function() {
    const level = document.getElementById('guruLevelSelect').value;
    const activity = document.getElementById('guruActivitySelect').value;
    const guruSelect = document.getElementById('guruSelect');
    const guruNama = guruSelect.value;
    const guruObj = RAW_DATA.GURU[level].find(g => g.nama === guruNama);
    const status = document.querySelector('input[name="status"]:checked')?.value;
    const buktiFoto = document.getElementById('buktiFoto').files[0];
    const tanggal = document.getElementById('tanggalAbsensi').value;

    if (!guruNama || !status || !tanggal) {
        return alert("Mohon lengkapi semua field yang diperlukan.");
    }

    let additionalData = {};
    if (activity === 'Mata Pelajaran') {
        const mapel = document.getElementById('mapelSelect').value;
        const kelas = document.getElementById('kelasSelect').value;
        if (!mapel || !kelas) {
            return alert("Mohon pilih mata pelajaran dan kelas.");
        }
        additionalData = { mapel, kelas };
    }

    const attendanceData = {
        nama: guruObj.nama,
        jabatan: guruObj.jabatan,
        level: level,
        activity: activity,
        status: status,
        tanggal: tanggal,
        buktiFoto: buktiFoto ? buktiFoto.name : null,
        ...additionalData
    };

    // Save to localStorage
    const history = JSON.parse(localStorage.getItem('guruAbsensiFormHistory')) || [];
    const key = `${tanggal}_${level}_${activity}`;
    const cleanHistory = history.filter(item => !(item.key === key && item.nama === guruNama));

    cleanHistory.push({
        key: key,
        ...attendanceData
    });

    localStorage.setItem('guruAbsensiFormHistory', JSON.stringify(cleanHistory));

    // Send data to server (XAMPP and Google Drive)
    const serverData = {
        type: 'guru_absensi',
        ...attendanceData
    };

    fetch('http://10.28.1.89/Sistem Sekolah/receive_data.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(serverData)
    })
    .then(response => response.json())
    .then(data => {
        console.log('Data sent to server:', data);
        if (data.success) {
            alert(`Absensi Guru ${guruObj.nama} berhasil disimpan dan dikirim ke server!`);
        } else {
            alert('Data disimpan lokal, tetapi gagal dikirim ke server: ' + data.error);
        }
    })
    .catch(error => {
        console.error('Error sending data:', error);
        alert('Data disimpan lokal, tetapi gagal dikirim ke server.');
    });

    navigateTo('dashboard');
};

// Helper untuk mengisi jam otomatis saat klik "H"
window.updateTimestamp = (targetId) => {
    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + 
                    now.getMinutes().toString().padStart(2, '0');
    document.getElementById(targetId).innerText = timeStr;
};

// Fungsi Simpan
window.saveAbsensiGuruGeneric = (kategori, level) => {
    alert(`Absensi Guru ${level} untuk kegiatan ${kategori} berhasil disimpan ke sistem!`);
    navigateTo('dashboard');
};

function renderAbsensiPramuka(container, level, gender) {
    const classSource = level === 'MTS' ? RAW_DATA.MTS : RAW_DATA.SMK;
    
    // LOGIKA FILTER OTOMATIS
    const classKeys = Object.keys(classSource).filter(cls => {
        if (level === 'MTS') {
            // MTS: Mencari kata "Putra" atau "Putri"
            return cls.includes(gender);
        } else {
            // SMK: Putra mengambil "MM", Putri mengambil "OTKP"
            const keyword = (gender === 'Putra') ? 'MM' : 'OTKP';
            return cls.includes(keyword);
        }
    });

    // Menentukan Tab yang aktif saat ini
    let activeTab = classKeys.includes(store.currentClassTab) ? store.currentClassTab : classKeys[0];

    // Fungsi untuk pindah tab kelas
    window.changeAbsensiPramukaTab = (cls, level, gender) => {
        store.currentClassTab = cls;
        navigateTo(`absensi-pramuka-${level.toLowerCase()}-${gender.toLowerCase()}`);
    }

    // Pembuatan Tombol Tab
    let tabsHtml = classKeys.map(cls =>
        `<button class="tab-btn ${activeTab === cls ? 'active' : ''}" 
          onclick="changeAbsensiPramukaTab('${cls}', '${level}', '${gender}')">${cls}</button>`
    ).join('');

    let students = classSource[activeTab] || [];

    let rows = students.map((s, i) => `
        <tr>
            <td>${i+1}</td>
            <td>${s}</td>
            <td>
                <div class="attendance-options">
                    <label class="radio-label"><input type="radio" name="att-pramuka-${i}" value="H"> H</label>
                    <label class="radio-label"><input type="radio" name="att-pramuka-${i}" value="I"> I</label>
                    <label class="radio-label"><input type="radio" name="att-pramuka-${i}" value="S"> S</label>
                    <label class="radio-label"><input type="radio" name="att-pramuka-${i}" value="A"> A</label>
                    <label class="radio-label"><input type="radio" name="att-pramuka-${i}" value="B"> B</label>
                </div>
            </td>
            <td>
                <div class="file-proof-wrapper">
                    <input type="file" accept="image/*" capture="environment" onchange="handleFileSelect(this, 'time-pramuka-${i}')">
                    <span id="time-pramuka-${i}" class="timestamp-badge"></span>
                </div>
            </td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="card">
            <h3>Absensi Pramuka ${level} ${gender}</h3>
            <div style="margin-bottom:15px;">
                <p style="font-size: 0.9rem; color: #666;">Pilih Kelas untuk Absensi:</p>
                <div class="tabs">${tabsHtml}</div>
            </div>
            <div class="table-container">
                <table id="attendanceTablePramuka">
                    <thead>
                        <tr>
                            <th width="50">No</th>
                            <th>Nama Siswa</th>
                            <th>Status (H/I/S/A/B)</th>
                            <th>Bukti Foto (Wajib)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows.length > 0 ? rows : '<tr><td colspan="4" style="text-align:center;">Data kelas tidak tersedia</td></tr>'}
                    </tbody>
                </table>
            </div>
            <div style="margin-top:20px; text-align:right;">
                <button class="btn btn-primary" onclick="saveAttendancePramuka('${activeTab}', '${level}', '${gender}')">
                    <i class="fa-solid fa-save"></i> Simpan Absensi ${activeTab}
                </button>
            </div>
        </div>
    `;
}
function renderLaporanUmum(container) {
    container.innerHTML = `
        <div class="card">
            <h3>Pusat Laporan & Export Data</h3>
            <p>Unduh data absensi dan data siswa dalam format Excel atau PDF.</p>
            <div style="display:flex; gap:15px; margin-top:20px; flex-wrap:wrap;">
                <button class="btn btn-success" onclick="exportToExcel()"><i class="fa-solid fa-file-excel"></i> Export Excel (Siswa)</button>
                <button class="btn btn-danger" onclick="exportToPDF()"><i class="fa-solid fa-file-pdf"></i> Export PDF (Siswa)</button>
            </div>
        </div>
    `;
}

function renderSpecificGuruCategory(container, category) {
    const listGuru = RAW_DATA.GURU[category];

    let rows = listGuru.map((g, i) => `
        <tr>
            <td>${i+1}</td>
            <td>${g.nama}</td>
            <td>${g.jabatan}</td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="card">
            <h3>Data Guru ${category}</h3>
            <div class="table-container">
                <table>
                    <thead><tr><th>No</th><th>Nama Guru</th><th>Jabatan</th></tr></thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        </div>
    `;
}

/* --- RENDERER DATA SISWA PER KATEGORI --- */
function renderSpecificSiswaCategory(container, category) {
    let html = '';
    
    if (category === 'PRAMUKA') {
        // Gabungkan data MTS dan SMK untuk tampilan Pramuka
        const allMTS = Object.values(RAW_DATA.MTS).flat();
        const allSMK = Object.values(RAW_DATA.SMK).flat();
        const totalSiswa = [...allMTS, ...allSMK];

        html = `
            <div class="card">
                <h3>Daftar Seluruh Siswa (Anggota Pramuka)</h3>
                <p style="color: grey; margin-bottom: 15px;">Total: ${totalSiswa.length} Siswa</p>
                <div class="table-container">
                    <table>
                        <thead><tr><th>No</th><th>Nama Siswa</th><th>Status</th></tr></thead>
                        <tbody>
                            ${totalSiswa.map((s, i) => `<tr><td>${i+1}</td><td>${s}</td><td><span class="badge" style="background:#e8f5e9; color:#2e7d32; padding:4px 8px; border-radius:4px;">Aktif</span></td></tr>`).join('')}
                        </tbody>
                    </table>
                </div>
            </div>`;
    } else {
        // Tampilan per Tingkat (MTS atau SMK) dengan pengelompokan kelas
        const source = RAW_DATA[category];
        
        Object.keys(source).forEach(kelas => {
            let rows = source[kelas].map((nama, i) => `
                <tr>
                    <td>${i+1}</td>
                    <td>${nama}</td>
                    <td>${kelas}</td>
                </tr>
            `).join('');

            html += `
                <div class="card" style="margin-bottom: 20px;">
                    <h4 style="color: var(--primary); margin-bottom: 10px; border-bottom: 1px solid #eee; padding-bottom: 5px;">
                        <i class="fa-solid fa-graduation-cap"></i> ${kelas}
                    </h4>
                    <div class="table-container">
                        <table>
                            <thead><tr><th width="50">No</th><th>Nama Lengkap</th><th>Kelas</th></tr></thead>
                            <tbody>${rows}</tbody>
                        </table>
                    </div>
                </div>`;
        });
    }

    container.innerHTML = html;
}
function renderSuratIzin(container) {
    container.innerHTML = `
        <div class="card">
            <h3>Surat Izin Guru & Staff</h3>
            <p>Formulir untuk mengajukan izin atau cuti.</p>
            <div class="form-group">
                <label>Nama Guru/Staff</label>
                <select>
                    <option disabled selected>Pilih Guru/Staff</option>
                    ${RAW_DATA.GURU.MTS.concat(RAW_DATA.GURU.SMK, RAW_DATA.GURU.PRAMUKA).map(g => `<option>${g.nama} (${g.jabatan})</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Jenis Izin</label>
                <select><option>Sakit</option><option>Keluarga</option><option>Dinas</option><option>Lainnya</option></select>
            </div>
            <div class="form-group">
                <label>Tanggal Mulai</label>
                <input type="date">
            </div>
            <div class="form-group">
                <label>Tanggal Selesai</label>
                <input type="date">
            </div>
            <div class="form-group">
                <label>Alasan</label>
                <textarea rows="4" placeholder="Jelaskan alasan izin..."></textarea>
            </div>
            <button class="btn btn-primary" onclick="alert('Surat izin berhasil diajukan!')">Ajukan Izin</button>
        </div>
    `;
}

function renderLaporanWali(container) {
    container.innerHTML = `
        <div class="card">
            <h3>Laporan Mingguan Wali Murid</h3>
            <p>Formulir laporan perkembangan siswa dari wali murid.</p>
            <div class="form-group">
                <label>Nama Siswa</label>
                <input type="text" placeholder="Masukkan nama siswa">
            </div>
            <div class="form-group">
                <label>Kelas</label>
                <select>
                    <option disabled selected>Pilih Kelas</option>
                    ${Object.keys(RAW_DATA.MTS).concat(Object.keys(RAW_DATA.SMK)).map(cls => `<option>${cls}</option>`).join('')}
                </select>
            </div>
            <div class="form-group">
                <label>Minggu Ke-</label>
                <select><option>1</option><option>2</option><option>3</option><option>4</option></select>
            </div>
            <div class="form-group">
                <label>Laporan Perkembangan</label>
                <textarea rows="6" placeholder="Deskripsikan perkembangan siswa selama minggu ini..."></textarea>
            </div>
            <button class="btn btn-primary" onclick="alert('Laporan berhasil dikirim!')">Kirim Laporan</button>
        </div>
    `;
}

/* --- RENDERER PEMBAYARAN ADMINISTRASI --- */
function renderPembayaranAdm(container) {
    // Inisialisasi tab default jika belum ada di store
    if (!store.currentPaymentTab) store.currentPaymentTab = Object.keys(RAW_DATA.PAYMENT_INFO)[0];

    const dataBayar = RAW_DATA.PAYMENT_INFO;
    const current = dataBayar[store.currentPaymentTab];

    // Fungsi untuk berpindah kategori
    window.setPaymentTab = (tab) => {
        store.currentPaymentTab = tab;
        renderPembayaranAdm(container);
    };

    // Generate tabs dynamically from PAYMENT_INFO keys
    const tabsHtml = Object.keys(dataBayar).map(tab =>
        `<button class="tab-btn ${store.currentPaymentTab === tab ? 'active' : ''}" onclick="setPaymentTab('${tab}')">${tab}</button>`
    ).join('');

    container.innerHTML = `
        <div class="card">
            <h3 style="margin-bottom: 20px;"><i class="fa-solid fa-file-invoice-dollar"></i> Pembayaran Administrasi</h3>

            <div class="tabs" style="display: flex; gap: 10px; margin-bottom: 25px; flex-wrap: wrap;">
                ${tabsHtml}
            </div>

            <div class="payment-container" style="background: #ffffff; border: 1px solid #e2e8f0; border-radius: 15px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);">
                <div style="background: var(--primary); color: white; padding: 15px; text-align: center;">
                    <h4 style="margin:0;">${current.kategori.replace(/^\(|\)$/g, '')}</h4>
                </div>

                <div style="padding: 25px; text-align: center;">
                    <i class="fa-solid ${current.icon}" style="font-size: 3rem; color: var(--primary); margin-bottom: 15px;"></i>
                    <p style="color: #64748b; margin-bottom: 5px;">${current.metode}:</p>
                    <h2 style="margin: 0; color: #1e293b;">${current.bank}</h2>

                    <div style="background: #f1f5f9; padding: 20px; border-radius: 10px; margin: 20px 0; border: 2px dashed #cbd5e1;">
                        <span style="font-size: 0.9rem; color: #64748b;">Nomor Rekening / Dana:</span>
                        <div style="font-size: 1.8rem; font-weight: bold; color: #0f172a; margin: 5px 0;">${current.norek}</div>
                        <div style="font-size: 1.1rem; color: #334155;">a.n <strong>${current.penerima}</strong></div>
                    </div>

                    <div style="margin-top: 30px; border-top: 1px solid #e2e8f0; padding-top: 20px;">
                        <p style="font-size: 0.85rem; color: #64748b; margin-bottom: 15px;">Silahkan kirim bukti transfer ke nomor berikut:</p>
                        <a href="https://wa.me/62${current.konfirmasi.substring(1)}?text=Halo%20Admin,%20saya%20ingin%20konfirmasi%20pembayaran%20${current.kategori.replace(/^\(|\)$/g, '')}"
                           target="_blank"
                           class="btn"
                           style="background: #25D366; color: white; padding: 12px 25px; border-radius: 50px; text-decoration: none; display: inline-flex; align-items: center; gap: 10px; font-weight: bold; box-shadow: 0 4px 10px rgba(37, 211, 102, 0.3);">
                            <i class="fa-brands fa-whatsapp" style="font-size: 1.4rem;"></i> Konfirmasi: ${current.konfirmasi}
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `;
}

/* --- UTILITY & EXPORT FUNCTIONS --- */

window.handleFileSelect = function(input, timeSpanId) {
    if (input.files && input.files[0]) {
        const now = new Date();
        const timeString = now.toLocaleDateString() + ' ' + now.toLocaleTimeString();
        document.getElementById(timeSpanId).innerText = "Recorded: " + timeString;
    }
};

window.saveAttendanceGuru = async function() {
    const table = document.querySelector('#attendanceTableGuru tbody');
    if (!table) return alert("Error: Tabel guru tidak ditemukan.");

    const activeTab = store.currentGuruTab;
    const listGuru = RAW_DATA.GURU[activeTab]; // Ambil list guru sesuai tab
    const guruData = [];
    
    listGuru.forEach((guru, i) => {
        const row = table.rows[i];
        if(!row) return;

        const statusDatang = row.querySelector(`input[name="attg-in-${i}"]:checked`)?.value;
        const timeInStamp = row.querySelector(`#time-in-${i}`)?.innerText;
        const timeOutStamp = row.querySelector(`#time-out-${i}`)?.innerText;
        
        if (statusDatang) {
            guruData.push({
                type: `AbsensiGuru_${activeTab}`, // Simpan Tipe Absen Spesifik
                nama: guru.nama,
                jabatan: guru.jabatan,
                status: statusDatang === 'H' ? `Hadir (${timeInStamp})` : statusDatang,
                jam_pulang: timeOutStamp || '-',
                buktiFotoUrl: timeInStamp || 'N/A'
            });
        }
    });

    if (guruData.length === 0) {
        return alert("Mohon isi setidaknya satu status absen datang.");
    }
    
    // SIMPAN KE LOCAL STORAGE (Untuk demo/rekap)
    // Di real app, ini akan dikirim ke Google Sheets
    const history = JSON.parse(localStorage.getItem('guruAttendanceHistory')) || [];
    const today = new Date().toLocaleDateString();
    
    // Hapus data lama hari ini untuk kategori ini agar tidak duplikat
    const cleanHistory = history.filter(item => !(item.date === today && item.category === activeTab));
    
    cleanHistory.push({
        date: today,
        category: activeTab,
        data: guruData
    });
    
    localStorage.setItem('guruAttendanceHistory', JSON.stringify(cleanHistory));
    alert(`Data Absensi Guru ${activeTab} berhasil disimpan!`);
};

window.saveAttendancePramuka = async function(activeTab, level, gender) {
    const table = document.querySelector('#attendanceTablePramuka tbody');
    if (!table) return alert("Error: Tabel pramuka tidak ditemukan.");

    const students = (level === 'MTS' ? RAW_DATA.MTS : RAW_DATA.SMK)[activeTab];
    const attendanceData = [];

    students.forEach((student, i) => {
        const row = table.rows[i];
        if (!row) return;

        const status = row.querySelector(`input[name="att-pramuka-${i}"]:checked`)?.value;
        const timeStamp = row.querySelector(`#time-pramuka-${i}`)?.innerText;

        if (status) {
            attendanceData.push({
                nama: student,
                kelas: activeTab,
                status: status,
                buktiFotoUrl: timeStamp || 'N/A',
                level: level,
                gender: gender
            });
        }
    });

    if (attendanceData.length === 0) {
        return alert("Mohon isi setidaknya satu status absen.");
    }

    // SIMPAN KE LOCAL STORAGE (Untuk demo)
    const history = JSON.parse(localStorage.getItem('pramukaAttendanceHistory')) || [];
    const today = new Date().toLocaleDateString();

    // Hapus data lama hari ini untuk kategori ini agar tidak duplikat
    const cleanHistory = history.filter(item => !(item.date === today && item.category === `${level}_${gender}_${activeTab}`));

    cleanHistory.push({
        date: today,
        category: `${level}_${gender}_${activeTab}`,
        data: attendanceData
    });

    localStorage.setItem('pramukaAttendanceHistory', JSON.stringify(cleanHistory));
    alert(`Data Absensi Pramuka ${level} ${gender} ${activeTab} berhasil disimpan!`);
};

function renderRekap(container, category) {
    // 1. Ambil Data History dari LocalStorage (Absensi Guru Form)
    const history = JSON.parse(localStorage.getItem('guruAbsensiFormHistory')) || [];
    const today = new Date().toISOString().split('T')[0]; // Format YYYY-MM-DD

    // Fungsi untuk update activity
    window.updateRekapActivity = function(activity, cat) {
        store.selectedActivity = activity;
        renderRekap(container, cat);
    };

    // Fungsi untuk menghitung statistik per kategori dan activity
    const getStats = (cat, act) => {
        // Cari data hari ini untuk kategori dan activity tertentu
        const records = history.filter(h => h.tanggal === today && h.level === cat && h.activity === act);

        let hadir = 0, izin = 0, sakit = 0, alpha = 0;
        records.forEach(r => {
            if(r.status === 'H') hadir++;
            else if(r.status === 'I') izin++;
            else if(r.status === 'S') sakit++;
            else if(r.status === 'A') alpha++;
        });

        return { hadir, izin, sakit, alpha, details: records };
    };

    const stats = getStats(category, store.selectedActivity);

    // Hitung guru yang belum absen
    const allTeachers = RAW_DATA.GURU[category].map(g => g.nama);
    const attendedTeachers = new Set(stats.details.map(r => r.nama));
    const notAttendedTeachers = allTeachers.filter(t => !attendedTeachers.has(t));

    // Template HTML untuk Tabel Detail
    const createDetailTable = (cat, stats) => {
        let rows = stats.details.map((r, i) => `
            <tr>
                <td>${i+1}</td>
                <td>${r.nama}</td>
                <td>${r.activity}</td>
                <td><b>${r.status}</b></td>
                <td>${r.mapel || '-'}</td>
                <td>${r.kelas || '-'}</td>
            </tr>
        `).join('');

        return `
            <div class="card" style="margin-top:20px;">
                <h4 style="border-bottom:2px solid var(--primary); padding-bottom:10px;">Rekap Detail: ${cat}</h4>
                <div class="table-container">
                    <table>
                        <thead><tr><th>No</th><th>Nama</th><th>Kegiatan</th><th>Status</th><th>Mata Pelajaran</th><th>Kelas</th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    };

    // Template HTML untuk Guru yang Belum Absen
    const createNotAttendedTable = (notAttendedTeachers) => {
        if (notAttendedTeachers.length === 0) return '';

        let rows = notAttendedTeachers.map((t, i) => `
            <tr>
                <td>${i+1}</td>
                <td>${t}</td>
            </tr>
        `).join('');

        return `
            <div class="card" style="margin-top:20px; background:#ffeaa7; border-left:4px solid #d63031;">
                <h4 style="border-bottom:2px solid #d63031; padding-bottom:10px; color:#d63031;">🚨 Guru yang Belum Absen Hari Ini</h4>
                <div class="table-container">
                    <table>
                        <thead><tr><th width="50">No</th><th>Nama Guru</th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    };

    // Determine background color and title based on category
    let bgColor, titleColor, title;
    if (category === 'MTS') {
        bgColor = '#e3f2fd';
        titleColor = '#1565c0';
        title = 'Guru MTS';
    } else if (category === 'SMK') {
        bgColor = '#f3e5f5';
        titleColor = '#7b1fa2';
        title = 'Guru SMK';
    } else if (category === 'PRAMUKA') {
        bgColor = '#e8f5e9';
        titleColor = '#2e7d32';
        title = 'Pembina Pramuka';
    }

    container.innerHTML = `
        <div class="card">
            <h2>Rekapitulasi Absensi ${title} Hari Ini (${today})</h2>
            <p>Ringkasan kehadiran ${title}.</p>

            <div style="display:flex; gap:15px; flex-wrap:wrap; margin-top:20px;">
                <div style="flex:1; background:${bgColor}; padding:15px; border-radius:12px; min-width:200px;">
                    <h3 style="color:${titleColor};">${title}</h3>
                    <ul style="list-style:none; margin-top:10px;">
                        <li>✅ Hadir: ${stats.hadir}</li>
                        <li>ℹ️ Izin: ${stats.izin}</li>
                        <li>💊 Sakit: ${stats.sakit}</li>
                        <li>❌ Alpha: ${stats.alpha}</li>
                        <li>❓ Belum Absen: ${notAttendedTeachers.length}</li>
                    </ul>
                </div>
            </div>
        </div>

        <div style="margin-top:20px;">
            <h4>Pilih Kegiatan:</h4>
            <div class="tabs">
                <button class="tab-btn ${store.selectedActivity === 'Apel' ? 'active' : ''}" onclick="updateRekapActivity('Apel', '${category}')">APEL</button>
                <button class="tab-btn ${store.selectedActivity === 'Mata Pelajaran' ? 'active' : ''}" onclick="updateRekapActivity('Mata Pelajaran', '${category}')">MATA PELAJARAN</button>
                <button class="tab-btn ${store.selectedActivity === 'Pramuka' ? 'active' : ''}" onclick="updateRekapActivity('Pramuka', '${category}')">PRAMUKA</button>
            </div>
        </div>

        ${createNotAttendedTable(notAttendedTeachers)}
        ${createDetailTable(category, stats)}
    `;
}

window.exportToExcel = function() {
    let data = [];
    Object.keys(RAW_DATA.MTS).forEach(cls => {
        RAW_DATA.MTS[cls].forEach(name => data.push({Nama: name, Kelas: cls, Tingkat: 'MTS'}));
    });
    Object.keys(RAW_DATA.SMK).forEach(cls => {
        RAW_DATA.SMK[cls].forEach(name => data.push({Nama: name, Kelas: cls, Tingkat: 'SMK'}));
    });

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Data Siswa");
    XLSX.writeFile(wb, "Data_Siswa_Sekolah.xlsx");
};

window.exportToPDF = function() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    doc.text("Laporan Data Siswa", 14, 15);

    let bodyData = [];
    Object.keys(RAW_DATA.MTS).forEach(cls => {
        RAW_DATA.MTS[cls].forEach(name => bodyData.push([name, cls, 'MTS']));
    });

    doc.autoTable({
        head: [['Nama Lengkap', 'Kelas', 'Tingkat']],
        body: bodyData,
        startY: 20,
    });

    doc.save("Laporan_Siswa.pdf");
};

// Function to save Siswa Terpadu attendance
window.saveAbsensiSiswaTerpadu = function(activeClass) {
    const table = document.querySelector('#content-body table tbody');
    if (!table) return alert("Error: Tabel siswa tidak ditemukan.");

    const setup = store.absensiSetup;
    const students = (setup.kategori.includes('SMK') ? RAW_DATA.SMK : RAW_DATA.MTS)[activeClass];
    const attendanceData = [];

    students.forEach((student, i) => {
        const row = table.rows[i];
        if (!row) return;

        const status = row.querySelector(`input[name="s-${i}"]:checked`)?.value;

        if (status) {
            attendanceData.push({
                nama: student,
                kelas: activeClass,
                kategori: setup.kategori,
                kegiatan: setup.kegiatan,
                guru: setup.guru,
                mapel: setup.mapel,
                tanggal: setup.tanggal,
                status: status
            });
        }
    });

    if (attendanceData.length === 0) {
        return alert("Mohon isi setidaknya satu status absen.");
    }

    // Save to localStorage
    const history = JSON.parse(localStorage.getItem('siswaTerpaduAttendanceHistory')) || [];
    const today = setup.tanggal;
    const key = `${today}_${setup.kategori}_${activeClass}_${setup.guru}_${setup.mapel}`;

    // Remove existing entry for the same key
    const cleanHistory = history.filter(item => item.key !== key);

    cleanHistory.push({
        key: key,
        date: today,
        category: setup.kategori,
        class: activeClass,
        guru: setup.guru,
        mapel: setup.mapel,
        kegiatan: setup.kegiatan,
        data: attendanceData
    });

    localStorage.setItem('siswaTerpaduAttendanceHistory', JSON.stringify(cleanHistory));
    alert(`Data Absensi Siswa Terpadu ${activeClass} berhasil disimpan!`);
    navigateTo('dashboard');
};

// Function to update rekap activity for siswa
window.updateRekapActivitySiswa = function(activity) {
    store.selectedActivitySiswa = activity;
    renderRekapSiswaTerpadu(document.getElementById('content-body'));
};

// Function to render Rekap Absensi Siswa Terpadu
function renderRekapSiswaTerpadu(container) {
    // Ambil Data History dari LocalStorage
    const history = JSON.parse(localStorage.getItem('siswaTerpaduAttendanceHistory')) || [];
    const today = new Date().toISOString().split('T')[0];

    // Filter history based on selected activity
    const historyFiltered = history.filter(h => h.date === today && (store.selectedActivitySiswa === 'Pramuka' ? h.kegiatan === 'Pramuka' : h.kegiatan === store.selectedActivitySiswa));

    // Fungsi untuk menghitung statistik per kategori
    const getStats = (kategori) => {
        // Cari data hari ini untuk kategori tertentu dari filtered history
        const records = historyFiltered.filter(h => h.category === kategori);
        const allData = records.flatMap(r => r.data);

        let hadir = 0, izin = 0, sakit = 0, alpha = 0;
        allData.forEach(d => {
            if(d.status === 'H') hadir++;
            else if(d.status === 'I') izin++;
            else if(d.status === 'S') sakit++;
            else if(d.status === 'A') alpha++;
            else if(d.status === 'B') alpha++;
        });

        // Total siswa di kategori ini
        const totalSiswa = kategori.includes('SMK') ? Object.values(RAW_DATA.SMK).flat().length : Object.values(RAW_DATA.MTS).flat().length;
        const belumAbsen = totalSiswa - (hadir + izin + sakit + alpha);

        return { hadir, izin, sakit, alpha, belumAbsen, details: allData, records: records };
    };

    const statsMTS = getStats('MTS');
    const statsSMK = getStats('SMK');
    const statsPramukaMTS = getStats('Pramuka MTS Putra');
    const statsPramukaMTS2 = getStats('Pramuka MTS Putri');
    const statsPramukaSMK = getStats('Pramuka SMK Putra');
    const statsPramukaSMK2 = getStats('Pramuka SMK Putri');

    // Template HTML untuk Tabel Detail
    const createDetailTable = (title, stats) => {
        if (stats.records.length === 0) return '';

        let rows = '';
        stats.records.forEach(record => {
            record.data.forEach((d, i) => {
                rows += `
                    <tr>
                        <td>${record.class}</td>
                        <td>${d.nama}</td>
                        <td>${d.kegiatan}</td>
                        <td>${d.guru}</td>
                        <td>${d.mapel}</td>
                        <td><b>${d.status}</b></td>
                    </tr>
                `;
            });
        });

        return `
            <div class="card" style="margin-top:20px;">
                <h4 style="border-bottom:2px solid var(--primary); padding-bottom:10px;">Rekap Detail: ${title}</h4>
                <div class="table-container">
                    <table>
                        <thead><tr><th>Kelas</th><th>Nama</th><th>Kegiatan</th><th>Guru</th><th>Mapel</th><th>Status</th></tr></thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
    };

    container.innerHTML = `
        <div class="card">
            <h2>Rekapitulasi Absensi Siswa Terpadu Hari Ini (${today})</h2>
            <p>Ringkasan kehadiran Siswa MTS, SMK, dan Pramuka.</p>

            <div style="display:flex; gap:15px; flex-wrap:wrap; margin-top:20px;">
                <div style="flex:1; background:#e3f2fd; padding:15px; border-radius:12px; min-width:200px;">
                    <h3 style="color:#1565c0;">Siswa MTS</h3>
                    <ul style="list-style:none; margin-top:10px;">
                        <li>✅ Hadir: ${statsMTS.hadir}</li>
                        <li>ℹ️ Izin: ${statsMTS.izin}</li>
                        <li>💊 Sakit: ${statsMTS.sakit}</li>
                        <li>❌ Alpha: ${statsMTS.alpha}</li>
                        <li>❓ Belum Absen: ${statsMTS.belumAbsen}</li>
                    </ul>
                </div>

                <div style="flex:1; background:#f3e5f5; padding:15px; border-radius:12px; min-width:200px;">
                    <h3 style="color:#7b1fa2;">Siswa SMK</h3>
                    <ul style="list-style:none; margin-top:10px;">
                        <li>✅ Hadir: ${statsSMK.hadir}</li>
                        <li>ℹ️ Izin: ${statsSMK.izin}</li>
                        <li>💊 Sakit: ${statsSMK.sakit}</li>
                        <li>❌ Alpha: ${statsSMK.alpha}</li>
                        <li>❓ Belum Absen: ${statsSMK.belumAbsen}</li>
                    </ul>
                </div>

                <div style="flex:1; background:#e8f5e9; padding:15px; border-radius:12px; min-width:200px;">
                    <h3 style="color:#2e7d32;">Siswa Pramuka</h3>
                    <ul style="list-style:none; margin-top:10px;">
                        <li>✅ Hadir: ${statsPramukaMTS.hadir + statsPramukaMTS2.hadir + statsPramukaSMK.hadir + statsPramukaSMK2.hadir}</li>
                        <li>ℹ️ Izin: ${statsPramukaMTS.izin + statsPramukaMTS2.izin + statsPramukaSMK.izin + statsPramukaSMK2.izin}</li>
                        <li>💊 Sakit: ${statsPramukaMTS.sakit + statsPramukaMTS2.sakit + statsPramukaSMK.sakit + statsPramukaSMK2.sakit}</li>
                        <li>❌ Alpha: ${statsPramukaMTS.alpha + statsPramukaMTS2.alpha + statsPramukaSMK.alpha + statsPramukaSMK2.alpha}</li>
                    </ul>
                </div>
            </div>

        </div>

        <div style="margin-top:20px;">
            <h4>Pilih Kegiatan:</h4>
            <div class="tabs">
                <button class="tab-btn ${store.selectedActivitySiswa === 'Apel' ? 'active' : ''}" onclick="updateRekapActivitySiswa('Apel')">APEL</button>
                <button class="tab-btn ${store.selectedActivitySiswa === 'Mapel' ? 'active' : ''}" onclick="updateRekapActivitySiswa('Mapel')">MAPEL</button>
                <button class="tab-btn ${store.selectedActivitySiswa === 'Pramuka' ? 'active' : ''}" onclick="updateRekapActivitySiswa('Pramuka')">PRAMUKA</button>
            </div>
        </div>

        <div style="margin-top:20px; display:flex; gap:10px;">
            <button class="btn btn-warning" onclick="toggleNotAttendedStudents()">Lihat Siswa Belum Absen</button>
            <button class="btn btn-danger" onclick="toggleNotAttendedTeachers()">Lihat Guru Belum Absen</button>
        </div>

        <div id="notAttendedStudents" style="display:none; margin-top:20px;"></div>
        <div id="notAttendedTeachers" style="display:none; margin-top:20px;"></div>

        ${store.selectedActivitySiswa === 'Apel' || store.selectedActivitySiswa === 'Mapel' ? createDetailTable('MTS', statsMTS) + createDetailTable('SMK', statsSMK) : ''}
        ${store.selectedActivitySiswa === 'Pramuka' ? createDetailTable('Pramuka MTS Putra', statsPramukaMTS) + createDetailTable('Pramuka MTS Putri', statsPramukaMTS2) + createDetailTable('Pramuka SMK Putra', statsPramukaSMK) + createDetailTable('Pramuka SMK Putri', statsPramukaSMK2) : ''}
    `;
}

// Function to toggle display of not attended students
window.toggleNotAttendedStudents = function() {
    const container = document.getElementById('notAttendedStudents');
    if (container.style.display === 'none') {
        container.style.display = 'block';
        // Calculate not attended students
        const history = JSON.parse(localStorage.getItem('siswaTerpaduAttendanceHistory')) || [];
        const today = new Date().toISOString().split('T')[0];
        const historyFiltered = history.filter(h => h.date === today && (store.selectedActivitySiswa === 'Pramuka' ? h.kegiatan === 'Pramuka' : h.kegiatan === store.selectedActivitySiswa));
        // Get all attended students
        const attendedStudents = new Set();
        historyFiltered.forEach(h => {
            h.data.forEach(d => attendedStudents.add(d.nama));
        });
        // Get all students based on activity
        const allStudents = [];
        if (store.selectedActivitySiswa === 'Pramuka') {
            // For Pramuka, include all Pramuka categories
            Object.keys(RAW_DATA.MTS).filter(k => k.includes('Putra') || k.includes('Putri')).forEach(k => {
                RAW_DATA.MTS[k].forEach(s => allStudents.push({nama: s, kategori: 'Pramuka MTS'}));
            });
            Object.keys(RAW_DATA.SMK).filter(k => k.includes('MM') || k.includes('OTKP')).forEach(k => {
                RAW_DATA.SMK[k].forEach(s => allStudents.push({nama: s, kategori: 'Pramuka SMK'}));
            });
        } else {
            // For Apel and Mapel, include MTS and SMK
            Object.values(RAW_DATA.MTS).flat().forEach(s => allStudents.push({nama: s, kategori: 'MTS'}));
            Object.values(RAW_DATA.SMK).flat().forEach(s => allStudents.push({nama: s, kategori: 'SMK'}));
        }
        const notAttended = allStudents.filter(s => !attendedStudents.has(s.nama));
        // Render table
        let rows = notAttended.map((s, i) => `<tr><td>${i+1}</td><td>${s.nama}</td><td>${s.kategori}</td></tr>`).join('');
        container.innerHTML = `
            <div class="card" style="background:#ffeaa7; border-left:4px solid #d63031;">
                <h4 style="border-bottom:2px solid #d63031; padding-bottom:10px; color:#d63031;">🚨 Siswa yang Belum Absen Hari Ini</h4>
                <div class="table-container">
                    <table>
                        <thead><tr><th width="50">No</th><th>Nama Siswa</th><th>Kategori</th></tr></thead>
                        <tbody>${rows || '<tr><td colspan="3" style="text-align:center;">Semua siswa sudah absen</td></tr>'}</tbody>
                    </table>
                </div>
            </div>
        `;
    } else {
        container.style.display = 'none';
    }
};

// Function to toggle display of not attended teachers
window.toggleNotAttendedTeachers = function() {
    const container = document.getElementById('notAttendedTeachers');
    if (container.style.display === 'none') {
        container.style.display = 'block';
        // Calculate not attended teachers
        const history = JSON.parse(localStorage.getItem('guruAbsensiFormHistory')) || [];
        const today = new Date().toISOString().split('T')[0];
        const activityMap = store.selectedActivitySiswa === 'Mapel' ? 'Mata Pelajaran' : store.selectedActivitySiswa;
        const historyFiltered = history.filter(h => h.tanggal === today && h.activity === activityMap);
        const attendedTeachers = new Set(historyFiltered.map(h => h.nama));
        // All teachers
        const allTeachers = RAW_DATA.GURU.MTS.concat(RAW_DATA.GURU.SMK, RAW_DATA.GURU.PRAMUKA).map(g => g.nama);
        const notAttended = allTeachers.filter(t => !attendedTeachers.has(t));
        let rows = notAttended.map((t, i) => `<tr><td>${i+1}</td><td>${t}</td></tr>`).join('');
        container.innerHTML = `
            <div class="card" style="background:#ffeaa7; border-left:4px solid #d63031;">
                <h4 style="border-bottom:2px solid #d63031; padding-bottom:10px; color:#d63031;">🚨 Guru yang Belum Absen Hari Ini</h4>
                <div class="table-container">
                    <table>
                        <thead><tr><th width="50">No</th><th>Nama Guru</th></tr></thead>
                        <tbody>${rows || '<tr><td colspan="2" style="text-align:center;">Semua guru sudah absen</td></tr>'}</tbody>
                    </table>
                </div>
            </div>
        `;
    } else {
        container.style.display = 'none';
    }
};
