// script.js - Complete updated file with registration verification, reporting system, user management, and fixed dashboard

(function() {
    // ==================== AUTHENTICATION SYSTEM ====================
    let currentUser = null;
    let itemsToDelete = [];
    let currentStudentProfile = null;
    let currentVerificationFilter = 'all';
    let registrationStatusChart = null;
    
    // ==================== STUDENT DATA STORAGE ====================
    let students = JSON.parse(localStorage.getItem('ghartey_students')) || [];
    let complaints = JSON.parse(localStorage.getItem('ghartey_complaints')) || [];
    
    // ==================== KEY TRACKING DATA STORAGE ====================
    let keyMovements = JSON.parse(localStorage.getItem('ghartey_key_movements')) || [];
    
    // User database
    let users = JSON.parse(localStorage.getItem('ghartey_users')) || [
        {
            id: '1',
            name: 'Admin User',
            email: 'admin@ghartey.edu',
            password: 'admin123',
            role: 'admin',
            createdDate: new Date().toISOString()
        },
        {
            id: '2',
            name: 'Normal User',
            email: 'user@ghartey.edu',
            password: 'user123',
            role: 'user',
            createdDate: new Date().toISOString()
        }
    ];

    // Save users to localStorage
    function saveUsers() {
        localStorage.setItem('ghartey_users', JSON.stringify(users));
    }
    
    // Save students to localStorage
    function saveStudents() {
        localStorage.setItem('ghartey_students', JSON.stringify(students));
    }
    
    // Save complaints to localStorage
    function saveComplaints() {
        localStorage.setItem('ghartey_complaints', JSON.stringify(complaints));
    }
    
    // Save key movements to localStorage
    function saveKeyMovements() {
        localStorage.setItem('ghartey_key_movements', JSON.stringify(keyMovements));
    }

    // Show/hide auth modal
    const authModal = document.getElementById('authModal');
    const appContent = document.getElementById('appContent');
    const menuPage = document.getElementById('menuPage');
    const moduleContainer = document.getElementById('moduleContainer');

    function showAuthModal() {
        authModal.style.display = 'flex';
        appContent.style.display = 'none';
    }

    function hideAuthModal() {
        authModal.style.display = 'none';
        appContent.style.display = 'block';
    }

    // Show menu page
    function showMenuPage() {
        menuPage.style.display = 'block';
        moduleContainer.style.display = 'none';
        generateMenuGrid();
    }
    
    // Show module
    function showModule(moduleId) {
        menuPage.style.display = 'none';
        moduleContainer.style.display = 'block';
        
        // Hide all module contents
        const modules = ['inventoryModule', 'studentRecordsModule', 'complaintsManagementModule', 
                         'keyTrackingModuleShared', 'studentRegModule', 'studentComplaintsModule', 
                         'studentNewComplaintModule', 'studentKeyTrackingModule', 'userManagementModule',
                         'registrationReportingModule'];
        modules.forEach(mod => {
            const el = document.getElementById(mod);
            if (el) el.style.display = 'none';
        });
        
        // Show selected module
        const selectedModule = document.getElementById(moduleId);
        if (selectedModule) {
            selectedModule.style.display = 'block';
            // Refresh module data if needed
            if (moduleId === 'studentRecordsModule') loadStudentRecordsTable();
            if (moduleId === 'complaintsManagementModule') loadComplaintsTable();
            if (moduleId === 'keyTrackingModuleShared') {
                populateKeyRoomSelect();
                loadKeyHistoryTable();
                loadKeyStatusTable();
                setCurrentDateTime();
            }
            if (moduleId === 'studentKeyTrackingModule') loadStudentKeyStatus();
            if (moduleId === 'studentComplaintsModule' && currentStudentProfile) 
                loadStudentComplaintsTable(currentStudentProfile.id);
            if (moduleId === 'studentRegModule' && currentStudentProfile) 
                displayStudentProfile(currentStudentProfile);
            if (moduleId === 'userManagementModule' && currentUser && currentUser.role === 'admin') {
                loadUsersManagementTable();
            }
            if (moduleId === 'registrationReportingModule') {
                setTimeout(() => {
                    updateRegistrationReportFixed();
                }, 100);
            }
        }
    }
    
    // Set current date and time automatically for key tracking form
    function setCurrentDateTime() {
        const dateTimeInput = document.getElementById('keyDateTime');
        if (dateTimeInput) {
            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            dateTimeInput.value = `${year}-${month}-${day}T${hours}:${minutes}`;
        }
    }
    
    // Generate menu grid based on user role
    function generateMenuGrid() {
        const menuGrid = document.getElementById('menuGrid');
        if (!menuGrid) return;
        
        let menuItems = [];
        
        if (currentUser.role === 'admin') {
            menuItems = [
                { icon: 'fas fa-warehouse', title: 'INVENTORY', desc: 'Manage stock, search items, analytics', moduleId: 'inventoryModule' },
                { icon: 'fas fa-users', title: 'STUDENT RECORDS', desc: 'View, edit and verify registered students', moduleId: 'studentRecordsModule' },
                { icon: 'fas fa-clipboard-list', title: 'COMPLAINT MANAGEMENT', desc: 'Manage student complaints', moduleId: 'complaintsManagementModule' },
                { icon: 'fas fa-key', title: 'KEY TRACKING', desc: 'Track room key movements', moduleId: 'keyTrackingModuleShared' },
                { icon: 'fas fa-user-cog', title: 'USER MANAGEMENT', desc: 'Create normal users and register students', moduleId: 'userManagementModule' },
                { icon: 'fas fa-chart-line', title: 'REGISTRATION REPORTS', desc: 'View registration verification analytics', moduleId: 'registrationReportingModule' }
            ];
        } else if (currentUser.role === 'user') {
            menuItems = [
                { icon: 'fas fa-warehouse', title: 'INVENTORY', desc: 'View stock and request items', moduleId: 'inventoryModule' },
                { icon: 'fas fa-users', title: 'STUDENT RECORDS', desc: 'View and verify registered students', moduleId: 'studentRecordsModule' },
                { icon: 'fas fa-clipboard-list', title: 'COMPLAINT MANAGEMENT', desc: 'Manage student complaints', moduleId: 'complaintsManagementModule' },
                { icon: 'fas fa-key', title: 'KEY TRACKING', desc: 'Track room key movements', moduleId: 'keyTrackingModuleShared' },
                { icon: 'fas fa-chart-line', title: 'REGISTRATION REPORTS', desc: 'View registration verification analytics', moduleId: 'registrationReportingModule' }
            ];
        } else if (currentUser.role === 'student') {
            menuItems = [
                { icon: 'fas fa-user-graduate', title: 'REGISTRATION', desc: 'View and edit your registration', moduleId: 'studentRegModule' },
                { icon: 'fas fa-list-alt', title: 'MY COMPLAINTS', desc: 'View your complaints status', moduleId: 'studentComplaintsModule' },
                { icon: 'fas fa-plus-circle', title: 'NEW COMPLAINT', desc: 'Report a new issue', moduleId: 'studentNewComplaintModule' },
                { icon: 'fas fa-key', title: 'KEY TRACKING', desc: 'Check room key status', moduleId: 'studentKeyTrackingModule' }
            ];
        }
        
        let menuHtml = '';
        menuItems.forEach(item => {
            menuHtml += `
                <div class="menu-card" onclick="navigateToModule('${item.moduleId}')">
                    <i class="${item.icon}"></i>
                    <h3>${item.title}</h3>
                    <p>${item.desc}</p>
                </div>
            `;
        });
        
        menuGrid.innerHTML = menuHtml;
    }
    
    window.navigateToModule = function(moduleId) {
        showModule(moduleId);
        if (moduleId === 'inventoryModule') {
            setupInventoryModuleTabs();
        }
    };
    
    // Setup inventory module tabs (removed key tracking tab)
    function setupInventoryModuleTabs() {
        const tabBtns = document.querySelectorAll('.inventory-tab-btn');
        const tabContents = document.querySelectorAll('.inventory-tab-content');
        
        tabBtns.forEach(btn => {
            btn.removeEventListener('click', handleInventoryTabClick);
            btn.addEventListener('click', handleInventoryTabClick);
        });
        
        function handleInventoryTabClick(e) {
            const tabId = this.getAttribute('data-tab');
            tabBtns.forEach(btn => btn.classList.remove('active-tab'));
            this.classList.add('active-tab');
            tabContents.forEach(content => content.classList.remove('active-tab-content'));
            
            if (tabId === 'inventory-main') document.getElementById('inventoryMainTab').classList.add('active-tab-content');
            if (tabId === 'item-search') document.getElementById('itemSearchTab').classList.add('active-tab-content');
            if (tabId === 'manage-stock') document.getElementById('manageStockTab').classList.add('active-tab-content');
            if (tabId === 'analytics-dashboard') {
                document.getElementById('analyticsDashboardTab').classList.add('active-tab-content');
                updateAnalytics();
            }
        }
    }
    
    // Back to menu button
    document.getElementById('backToMenuBtn')?.addEventListener('click', () => {
        showMenuPage();
    });
    
    // Dark Mode Toggle
    let isDarkMode = true;
    const toggleDarkModeBtn = document.getElementById('toggleDarkModeBtn');
    
    function toggleDarkMode() {
        isDarkMode = !isDarkMode;
        if (isDarkMode) {
            document.body.classList.remove('light-mode');
            toggleDarkModeBtn.innerHTML = '<i class="fas fa-moon"></i> DARK MODE';
        } else {
            document.body.classList.add('light-mode');
            toggleDarkModeBtn.innerHTML = '<i class="fas fa-sun"></i> LIGHT MODE';
        }
        localStorage.setItem('ghartey_dark_mode', isDarkMode);
    }
    
    toggleDarkModeBtn?.addEventListener('click', toggleDarkMode);
    
    // Load dark mode preference
    const savedDarkMode = localStorage.getItem('ghartey_dark_mode');
    if (savedDarkMode === 'false') {
        isDarkMode = false;
        document.body.classList.add('light-mode');
        toggleDarkModeBtn.innerHTML = '<i class="fas fa-sun"></i> LIGHT MODE';
    }

    // Student Login Form
    function showStudentLogin() {
        document.getElementById('studentLoginForm').classList.add('active');
        document.getElementById('studentRegisterForm').classList.remove('active');
        document.getElementById('staffLoginForm').classList.remove('active');
    }
    
    function showStudentRegister() {
        document.getElementById('studentRegisterForm').classList.add('active');
        document.getElementById('studentLoginForm').classList.remove('active');
        document.getElementById('staffLoginForm').classList.remove('active');
    }
    
    function showStaffLogin() {
        document.getElementById('staffLoginForm').classList.add('active');
        document.getElementById('studentLoginForm').classList.remove('active');
        document.getElementById('studentRegisterForm').classList.remove('active');
    }
    
    window.showStudentLogin = showStudentLogin;
    window.showStudentRegister = showStudentRegister;
    window.showStaffLogin = showStaffLogin;
    window.showLogin = showStaffLogin;
    window.showRegister = function() { showStudentRegister(); };

    // Handle Student Registration (with verification status)
    document.getElementById('studentRegisterForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const pictureFile = document.getElementById('studentRegPicture').files[0];
        const paymentFile = document.getElementById('studentRegPaymentSlip').files[0];
        
        const studentData = {
            id: Date.now().toString(),
            name: document.getElementById('studentRegName').value,
            indexNumber: document.getElementById('studentRegIndex').value,
            gender: document.getElementById('studentRegGender').value,
            roomNumber: document.getElementById('studentRegRoom').value,
            department: document.getElementById('studentRegDepartment').value,
            program: document.getElementById('studentRegProgram').value,
            level: document.getElementById('studentRegLevel').value,
            email: document.getElementById('studentRegEmail').value,
            academicYear: document.getElementById('studentRegAcademicYear').value,
            status: document.getElementById('studentRegStatus').value,
            guardianName: document.getElementById('studentRegGuardianName').value,
            guardianAddress: document.getElementById('studentRegGuardianAddress').value,
            guardianPhone: document.getElementById('studentRegGuardianPhone').value,
            password: document.getElementById('studentRegPassword').value,
            registrationDate: new Date().toISOString(),
            verificationStatus: 'pending',
            disapprovalReason: null,
            verifiedBy: null,
            verifiedAt: null
        };
        
        const processRegistration = () => {
            if (students.some(s => s.indexNumber === studentData.indexNumber)) {
                alert('Student with this index number already registered');
                return;
            }
            
            students.push(studentData);
            saveStudents();
            
            const studentUser = {
                id: 'student_' + studentData.id,
                name: studentData.name,
                email: studentData.email,
                password: studentData.password,
                role: 'student',
                studentId: studentData.id,
                indexNumber: studentData.indexNumber,
                createdDate: new Date().toISOString()
            };
            
            users.push(studentUser);
            saveUsers();
            
            alert('Student registration successful! Your registration is pending approval by admin. You will be notified once verified.');
            showStudentLogin();
            
            document.getElementById('studentRegName').value = '';
            document.getElementById('studentRegIndex').value = '';
            document.getElementById('studentRegPassword').value = '';
        };
        
        if (pictureFile) {
            const reader = new FileReader();
            reader.onload = function(ev) {
                studentData.picture = ev.target.result;
                if (paymentFile) {
                    const paymentReader = new FileReader();
                    paymentReader.onload = function(ev2) {
                        studentData.paymentSlip = ev2.target.result;
                        processRegistration();
                    };
                    paymentReader.readAsDataURL(paymentFile);
                } else {
                    processRegistration();
                }
            };
            reader.readAsDataURL(pictureFile);
        } else {
            if (paymentFile) {
                const paymentReader = new FileReader();
                paymentReader.onload = function(ev2) {
                    studentData.paymentSlip = ev2.target.result;
                    processRegistration();
                };
                paymentReader.readAsDataURL(paymentFile);
            } else {
                processRegistration();
            }
        }
    });

    // Handle Student Login
    document.getElementById('studentLoginForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const indexNumber = document.getElementById('studentIndexNumber').value;
        const password = document.getElementById('studentPassword').value;
        
        const student = students.find(s => s.indexNumber === indexNumber && s.password === password);
        
        if (student) {
            currentUser = {
                id: 'student_' + student.id,
                name: student.name,
                email: student.email,
                role: 'student',
                studentId: student.id,
                indexNumber: student.indexNumber
            };
            currentStudentProfile = student;
            
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
            sessionStorage.setItem('currentStudentProfile', JSON.stringify(student));
            
            updateUIForUser();
            hideAuthModal();
            showMenuPage();
            
            let statusMessage = '';
            if (student.verificationStatus === 'pending') {
                statusMessage = ' (Your registration is pending approval)';
            } else if (student.verificationStatus === 'approved') {
                statusMessage = ' (Your registration has been approved!)';
            } else if (student.verificationStatus === 'disapproved') {
                statusMessage = ` (Your registration was disapproved. Reason: ${student.disapprovalReason || 'Not specified'})`;
            }
            
            showNotification(`Welcome back, ${currentUser.name}!${statusMessage}`, 'success');
        } else {
            alert('Invalid index number or password');
        }
    });

    // Handle Staff Login
    document.getElementById('staffLoginForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const email = document.getElementById('staffLoginEmail').value;
        const password = document.getElementById('staffLoginPassword').value;
        
        const user = users.find(u => u.email === email && u.password === password && u.role !== 'student');
        
        if (user) {
            currentUser = { ...user };
            delete currentUser.password;
            
            sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
            
            updateUIForUser();
            hideAuthModal();
            showMenuPage();
            
            document.getElementById('staffLoginEmail').value = '';
            document.getElementById('staffLoginPassword').value = '';
            
            showNotification(`Welcome back, ${currentUser.name}!`, 'success');
        } else {
            alert('Invalid email or password');
        }
    });

    // Handle Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        currentUser = null;
        currentStudentProfile = null;
        sessionStorage.removeItem('currentUser');
        sessionStorage.removeItem('currentStudentProfile');
        showAuthModal();
        showNotification('Logged out successfully', 'info');
        
        if (html5QrCode) {
            try {
                html5QrCode.stop().catch(err => console.log('Scanner already stopped'));
            } catch (e) {
                console.log('Error stopping scanner:', e);
            }
        }
    });

    // Update UI based on user role
    function updateUIForUser() {
        if (!currentUser) return;
        
        document.getElementById('currentUser').textContent = currentUser.name;
        const roleBadge = document.getElementById('userRole');
        roleBadge.textContent = currentUser.role.toUpperCase();
        roleBadge.setAttribute('data-role', currentUser.role);
        
        // Show/hide inventory module tabs based on role (key tracking removed)
        const manageStockTabBtn = document.getElementById('manageStockTabBtnModule');
        const analyticsTabBtn = document.getElementById('analyticsTabBtnModule');
        const refreshBtn = document.getElementById('refreshDataBtnModule');
        
        if (currentUser.role === 'admin') {
            if (manageStockTabBtn) manageStockTabBtn.style.display = 'inline-flex';
            if (analyticsTabBtn) analyticsTabBtn.style.display = 'inline-flex';
            if (refreshBtn) refreshBtn.style.display = 'inline-flex';
        } else if (currentUser.role === 'user') {
            if (manageStockTabBtn) manageStockTabBtn.style.display = 'none';
            if (analyticsTabBtn) analyticsTabBtn.style.display = 'none';
            if (refreshBtn) refreshBtn.style.display = 'none';
        } else if (currentUser.role === 'student') {
            if (manageStockTabBtn) manageStockTabBtn.style.display = 'none';
            if (analyticsTabBtn) analyticsTabBtn.style.display = 'none';
            if (refreshBtn) refreshBtn.style.display = 'none';
        }
        
        // Load student records if staff
        if (currentUser.role !== 'student') {
            loadStudentRecordsTable();
            loadComplaintsTable();
            loadUsersManagementTable();
        }
        
        // Load student complaints if student
        if (currentUser.role === 'student' && currentStudentProfile) {
            loadStudentComplaintsTable(currentStudentProfile.id);
        }
        
        // Set processed by field for key tracking
        if (document.getElementById('keyProcessedBy') && currentUser) {
            document.getElementById('keyProcessedBy').value = currentUser.name;
        }
    }

    // Display student profile with verification status
    function displayStudentProfile(student) {
        const viewName = document.getElementById('viewStudentName');
        const viewIndex = document.getElementById('viewStudentIndex');
        const viewGender = document.getElementById('viewStudentGender');
        const viewRoom = document.getElementById('viewStudentRoom');
        const viewDept = document.getElementById('viewStudentDept');
        const viewProgram = document.getElementById('viewStudentProgram');
        const viewLevel = document.getElementById('viewStudentLevel');
        const viewEmail = document.getElementById('viewStudentEmail');
        const viewAcademicYear = document.getElementById('viewStudentAcademicYear');
        const viewStatus = document.getElementById('viewStudentStatus');
        const viewGuardianName = document.getElementById('viewStudentGuardianName');
        const viewGuardianAddress = document.getElementById('viewStudentGuardianAddress');
        const viewGuardianPhone = document.getElementById('viewStudentGuardianPhone');
        const viewVerificationStatus = document.getElementById('viewVerificationStatus');
        const viewDisapprovalReason = document.getElementById('viewDisapprovalReason');
        const profileView = document.getElementById('studentProfileView');
        const regForm = document.getElementById('studentRegForm');
        const verificationBanner = document.getElementById('verificationStatusBanner');
        
        if (viewName) viewName.textContent = student.name || '';
        if (viewIndex) viewIndex.textContent = student.indexNumber || '';
        if (viewGender) viewGender.textContent = student.gender || '';
        if (viewRoom) viewRoom.textContent = student.roomNumber || '';
        if (viewDept) viewDept.textContent = student.department || '';
        if (viewProgram) viewProgram.textContent = student.program || '';
        if (viewLevel) viewLevel.textContent = student.level || '';
        if (viewEmail) viewEmail.textContent = student.email || '';
        if (viewAcademicYear) viewAcademicYear.textContent = student.academicYear || '';
        if (viewStatus) viewStatus.textContent = student.status || '';
        if (viewGuardianName) viewGuardianName.textContent = student.guardianName || '';
        if (viewGuardianAddress) viewGuardianAddress.textContent = student.guardianAddress || '';
        if (viewGuardianPhone) viewGuardianPhone.textContent = student.guardianPhone || '';
        
        // Display verification status
        if (viewVerificationStatus) {
            let statusHtml = '';
            if (student.verificationStatus === 'approved') {
                statusHtml = `<span class="status-badge status-success"><i class="fas fa-check-circle"></i> APPROVED</span>`;
            } else if (student.verificationStatus === 'disapproved') {
                statusHtml = `<span class="status-badge status-danger"><i class="fas fa-times-circle"></i> DISAPPROVED</span>`;
            } else {
                statusHtml = `<span class="status-badge status-warning"><i class="fas fa-clock"></i> PENDING APPROVAL</span>`;
            }
            viewVerificationStatus.innerHTML = statusHtml;
        }
        
        if (viewDisapprovalReason) {
            viewDisapprovalReason.textContent = student.disapprovalReason || '—';
        }
        
        // Update verification banner
        if (verificationBanner && student && student.verificationStatus !== 'approved') {
            if (student.verificationStatus === 'pending') {
                verificationBanner.innerHTML = `<div class="glass-panel" style="background: rgba(255, 187, 74, 0.2); border-color: var(--warning-glow);">
                    <p><i class="fas fa-clock"></i> <strong>Registration Pending Approval</strong></p>
                    <p>Your registration is currently under review by the hall administration. You will be notified once approved.</p>
                </div>`;
            } else if (student.verificationStatus === 'disapproved') {
                verificationBanner.innerHTML = `<div class="glass-panel" style="background: rgba(255, 94, 124, 0.2); border-color: var(--danger-glow);">
                    <p><i class="fas fa-exclamation-triangle"></i> <strong>Registration Disapproved</strong></p>
                    <p><strong>Reason:</strong> ${escapeHtml(student.disapprovalReason || 'Not specified')}</p>
                    <p>Please edit your registration with correct details and resubmit.</p>
                    <button id="resubmitRegistrationBtn" class="auth-btn" style="background: var(--glow-blue); margin-top: 10px;"><i class="fas fa-edit"></i> EDIT AND RESUBMIT</button>
                </div>`;
                
                const resubmitBtn = document.getElementById('resubmitRegistrationBtn');
                if (resubmitBtn) {
                    resubmitBtn.addEventListener('click', () => {
                        if (currentStudentProfile) {
                            populateEditFormForResubmit(currentStudentProfile);
                        }
                    });
                }
            }
        } else if (verificationBanner && student) {
            verificationBanner.innerHTML = `<div class="glass-panel" style="background: rgba(0, 229, 176, 0.2); border-color: var(--success-glow);">
                <p><i class="fas fa-check-circle"></i> <strong>Registration Approved!</strong></p>
                <p>Your registration has been verified and approved by the hall administration.</p>
            </div>`;
        }
        
        const photoDiv = document.getElementById('studentProfilePhoto');
        if (photoDiv) {
            if (student.picture) {
                photoDiv.innerHTML = `<img src="${student.picture}" style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover;">`;
            } else {
                photoDiv.innerHTML = '<i class="fas fa-user-circle" style="font-size: 120px; color: var(--glow-blue);"></i>';
            }
        }
        
        if (profileView) profileView.style.display = 'block';
        if (regForm) regForm.style.display = 'none';
    }
    
    // Populate edit form for resubmission after disapproval
    function populateEditFormForResubmit(student) {
        const editName = document.getElementById('editStudentName');
        const editIndex = document.getElementById('editStudentIndex');
        const editGender = document.getElementById('editStudentGender');
        const editRoom = document.getElementById('editStudentRoom');
        const editDepartment = document.getElementById('editStudentDepartment');
        const editProgram = document.getElementById('editStudentProgram');
        const editLevel = document.getElementById('editStudentLevel');
        const editEmail = document.getElementById('editStudentEmail');
        const editAcademicYear = document.getElementById('editStudentAcademicYear');
        const editStatus = document.getElementById('editStudentStatus');
        const editGuardianName = document.getElementById('editStudentGuardianName');
        const editGuardianAddress = document.getElementById('editStudentGuardianAddress');
        const editGuardianPhone = document.getElementById('editStudentGuardianPhone');
        
        if (editName) editName.value = student.name || '';
        if (editIndex) editIndex.value = student.indexNumber || '';
        if (editGender) editGender.value = student.gender || 'Male';
        if (editRoom) editRoom.value = student.roomNumber || '';
        if (editDepartment) editDepartment.value = student.department || '';
        if (editProgram) editProgram.value = student.program || '';
        if (editLevel) editLevel.value = student.level || '100';
        if (editEmail) editEmail.value = student.email || '';
        if (editAcademicYear) editAcademicYear.value = student.academicYear || '';
        if (editStatus) editStatus.value = student.status || 'Residential';
        if (editGuardianName) editGuardianName.value = student.guardianName || '';
        if (editGuardianAddress) editGuardianAddress.value = student.guardianAddress || '';
        if (editGuardianPhone) editGuardianPhone.value = student.guardianPhone || '';
        
        const profileView = document.getElementById('studentProfileView');
        const regForm = document.getElementById('studentRegForm');
        if (profileView) profileView.style.display = 'none';
        if (regForm) regForm.style.display = 'block';
        
        showNotification('Please correct the information and save to resubmit for approval', 'info');
    }
    
    // Edit student registration
    document.getElementById('editStudentRegistrationBtn')?.addEventListener('click', () => {
        if (currentStudentProfile) {
            const editName = document.getElementById('editStudentName');
            const editIndex = document.getElementById('editStudentIndex');
            const editGender = document.getElementById('editStudentGender');
            const editRoom = document.getElementById('editStudentRoom');
            const editDepartment = document.getElementById('editStudentDepartment');
            const editProgram = document.getElementById('editStudentProgram');
            const editLevel = document.getElementById('editStudentLevel');
            const editEmail = document.getElementById('editStudentEmail');
            const editAcademicYear = document.getElementById('editStudentAcademicYear');
            const editStatus = document.getElementById('editStudentStatus');
            const editGuardianName = document.getElementById('editStudentGuardianName');
            const editGuardianAddress = document.getElementById('editStudentGuardianAddress');
            const editGuardianPhone = document.getElementById('editStudentGuardianPhone');
            
            if (editName) editName.value = currentStudentProfile.name || '';
            if (editIndex) editIndex.value = currentStudentProfile.indexNumber || '';
            if (editGender) editGender.value = currentStudentProfile.gender || 'Male';
            if (editRoom) editRoom.value = currentStudentProfile.roomNumber || '';
            if (editDepartment) editDepartment.value = currentStudentProfile.department || '';
            if (editProgram) editProgram.value = currentStudentProfile.program || '';
            if (editLevel) editLevel.value = currentStudentProfile.level || '100';
            if (editEmail) editEmail.value = currentStudentProfile.email || '';
            if (editAcademicYear) editAcademicYear.value = currentStudentProfile.academicYear || '';
            if (editStatus) editStatus.value = currentStudentProfile.status || 'Residential';
            if (editGuardianName) editGuardianName.value = currentStudentProfile.guardianName || '';
            if (editGuardianAddress) editGuardianAddress.value = currentStudentProfile.guardianAddress || '';
            if (editGuardianPhone) editGuardianPhone.value = currentStudentProfile.guardianPhone || '';
            
            const profileView = document.getElementById('studentProfileView');
            const regForm = document.getElementById('studentRegForm');
            if (profileView) profileView.style.display = 'none';
            if (regForm) regForm.style.display = 'block';
        }
    });
    
    // Save student update (resets verification to pending on edit)
    document.getElementById('saveStudentUpdateBtn')?.addEventListener('click', () => {
        if (!currentStudentProfile) return;
        
        const pictureFile = document.getElementById('editStudentPicture').files[0];
        const paymentFile = document.getElementById('editStudentPaymentSlip').files[0];
        
        const updateData = {
            ...currentStudentProfile,
            name: document.getElementById('editStudentName').value,
            indexNumber: document.getElementById('editStudentIndex').value,
            gender: document.getElementById('editStudentGender').value,
            roomNumber: document.getElementById('editStudentRoom').value,
            department: document.getElementById('editStudentDepartment').value,
            program: document.getElementById('editStudentProgram').value,
            level: document.getElementById('editStudentLevel').value,
            email: document.getElementById('editStudentEmail').value,
            academicYear: document.getElementById('editStudentAcademicYear').value,
            status: document.getElementById('editStudentStatus').value,
            guardianName: document.getElementById('editStudentGuardianName').value,
            guardianAddress: document.getElementById('editStudentGuardianAddress').value,
            guardianPhone: document.getElementById('editStudentGuardianPhone').value,
            verificationStatus: 'pending',
            disapprovalReason: null,
            verifiedBy: null,
            verifiedAt: null
        };
        
        const processUpdate = () => {
            const index = students.findIndex(s => s.id === currentStudentProfile.id);
            if (index !== -1) {
                students[index] = updateData;
                saveStudents();
            }
            
            const userIndex = users.findIndex(u => u.studentId === currentStudentProfile.id);
            if (userIndex !== -1) {
                users[userIndex].name = updateData.name;
                users[userIndex].email = updateData.email;
                saveUsers();
            }
            
            currentStudentProfile = updateData;
            sessionStorage.setItem('currentStudentProfile', JSON.stringify(updateData));
            
            displayStudentProfile(updateData);
            showNotification('Profile updated! Your registration is pending approval again.', 'success');
        };
        
        if (pictureFile) {
            const reader = new FileReader();
            reader.onload = (ev) => {
                updateData.picture = ev.target.result;
                if (paymentFile) {
                    const paymentReader = new FileReader();
                    paymentReader.onload = (ev2) => {
                        updateData.paymentSlip = ev2.target.result;
                        processUpdate();
                    };
                    paymentReader.readAsDataURL(paymentFile);
                } else {
                    processUpdate();
                }
            };
            reader.readAsDataURL(pictureFile);
        } else {
            processUpdate();
        }
    });
    
    document.getElementById('cancelStudentEditBtn')?.addEventListener('click', () => {
        if (currentStudentProfile) {
            displayStudentProfile(currentStudentProfile);
        }
    });
    
    // ==================== STUDENT RECORDS MANAGEMENT WITH VERIFICATION ====================
    
    // Load student records table with verification tabs
    function loadStudentRecordsTable() {
        const tbody = document.getElementById('studentRecordsBody');
        const searchInput = document.getElementById('studentSearchInput');
        const searchTerm = searchInput ? searchInput.value.toLowerCase() : '';
        
        let filteredStudents = students;
        
        // Filter by verification status
        if (currentVerificationFilter !== 'all') {
            filteredStudents = students.filter(s => s.verificationStatus === currentVerificationFilter);
        }
        
        if (searchTerm) {
            filteredStudents = filteredStudents.filter(s => 
                (s.name && s.name.toLowerCase().includes(searchTerm)) ||
                (s.indexNumber && s.indexNumber.toLowerCase().includes(searchTerm)) ||
                (s.roomNumber && s.roomNumber.toLowerCase().includes(searchTerm))
            );
        }
        
        let html = '';
        filteredStudents.forEach(student => {
            let verificationBadge = '';
            if (student.verificationStatus === 'approved') {
                verificationBadge = '<span class="status-badge status-success"><i class="fas fa-check-circle"></i> APPROVED</span>';
            } else if (student.verificationStatus === 'disapproved') {
                verificationBadge = '<span class="status-badge status-danger"><i class="fas fa-times-circle"></i> DISAPPROVED</span>';
            } else {
                verificationBadge = '<span class="status-badge status-warning"><i class="fas fa-clock"></i> PENDING</span>';
            }
            
            html += `</tr>
                <td>${student.picture ? `<img src="${student.picture}" style="width: 40px; height: 40px; border-radius: 50%; object-fit: cover;">` : '<i class="fas fa-user-circle" style="font-size: 40px;"></i>'}</td>
                <td><strong>${escapeHtml(student.name || '-')}</strong></td>
                <td>${escapeHtml(student.indexNumber || '-')}</td>
                <td>${escapeHtml(student.gender || '-')}</td>
                <td>${escapeHtml(student.roomNumber || '-')}</td>
                <td>${escapeHtml(student.department || '-')}</td>
                <td>${escapeHtml(student.program || '-')}</td>
                <td>${escapeHtml(student.level || '-')}</td>
                <td>${escapeHtml(student.email || '-')}</td>
                <td><span class="status-badge ${student.status === 'Residential' ? 'status-warning' : 'status-danger'}">${escapeHtml(student.status || '-')}</span></td>
                <td>${verificationBadge}</td>
                <td>${escapeHtml(student.guardianName || '-')}</td>
                <td>${escapeHtml(student.guardianPhone || '-')}</td>
                <td>${student.paymentSlip ? `<a href="${student.paymentSlip}" target="_blank"><i class="fas fa-file-pdf"></i> View</a>` : '-'}</td>
                <td>${student.registrationDate ? new Date(student.registrationDate).toLocaleDateString() : '-'}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="openEditStudentModal('${student.id}')"><i class="fas fa-edit"></i></button>
                    <button class="action-btn verify-btn" onclick="openVerifyStudentModal('${student.id}')" style="color: var(--glow-blue);"><i class="fas fa-check-double"></i> Verify</button>
                    <button class="action-btn delete-btn" onclick="deleteStudentRecord('${student.id}')"><i class="fas fa-trash-alt"></i></button>
                </td>
            </tr>`;
        });
        
        if (filteredStudents.length === 0 && tbody) {
            html = '<tr><td colspan="16" style="text-align: center;">No registered students found in this category</td></tr>';
        }
        
        if (tbody) tbody.innerHTML = html;
    }
    
    // Setup verification filter tabs
    function setupVerificationTabs() {
        const tabBtns = document.querySelectorAll('.verification-tab-btn');
        tabBtns.forEach(btn => {
            btn.removeEventListener('click', handleVerificationTabClick);
            btn.addEventListener('click', handleVerificationTabClick);
        });
        
        function handleVerificationTabClick(e) {
            const status = this.getAttribute('data-verif-status');
            document.querySelectorAll('.verification-tab-btn').forEach(btn => btn.classList.remove('active-verif-tab'));
            this.classList.add('active-verif-tab');
            currentVerificationFilter = status;
            loadStudentRecordsTable();
        }
    }
    
    // Open verify student modal
    window.openVerifyStudentModal = function(studentId) {
        const student = students.find(s => s.id === studentId);
        if (!student) return;
        
        const modal = document.getElementById('verifyStudentModal');
        const nameSpan = document.getElementById('verifyStudentName');
        const statusSelect = document.getElementById('verificationStatusSelect');
        const reasonGroup = document.getElementById('disapproveReasonGroup');
        const reasonTextarea = document.getElementById('disapproveReason');
        
        if (nameSpan) nameSpan.innerHTML = `<strong>${escapeHtml(student.name)}</strong> (${escapeHtml(student.indexNumber)})`;
        if (statusSelect) statusSelect.value = student.verificationStatus === 'approved' ? 'approved' : 
                                                  (student.verificationStatus === 'disapproved' ? 'disapproved' : 'approved');
        
        // Show/hide reason field based on current selection
        if (statusSelect && statusSelect.value === 'disapproved') {
            if (reasonGroup) reasonGroup.style.display = 'block';
        } else {
            if (reasonGroup) reasonGroup.style.display = 'none';
        }
        
        if (reasonTextarea) reasonTextarea.value = student.disapprovalReason || '';
        
        // Store student id for verification
        if (modal) {
            modal.setAttribute('data-student-id', studentId);
            modal.style.display = 'flex';
        }
    };
    
    // Handle status select change
    document.getElementById('verificationStatusSelect')?.addEventListener('change', (e) => {
        const reasonGroup = document.getElementById('disapproveReasonGroup');
        if (reasonGroup) {
            reasonGroup.style.display = e.target.value === 'disapproved' ? 'block' : 'none';
        }
    });
    
    // Submit verification with enhanced student update
    const submitVerificationBtn = document.getElementById('submitVerificationBtn');
    if (submitVerificationBtn) {
        const newBtn = submitVerificationBtn.cloneNode(true);
        submitVerificationBtn.parentNode.replaceChild(newBtn, submitVerificationBtn);
        
        newBtn.addEventListener('click', () => {
            const modal = document.getElementById('verifyStudentModal');
            const studentId = modal ? modal.getAttribute('data-student-id') : null;
            const student = students.find(s => s.id === studentId);
            
            if (student) {
                const statusSelect = document.getElementById('verificationStatusSelect');
                const reasonTextarea = document.getElementById('disapproveReason');
                const newStatus = statusSelect ? statusSelect.value : 'approved';
                const disapprovalReason = newStatus === 'disapproved' && reasonTextarea ? reasonTextarea.value : null;
                
                const previousStatus = student.verificationStatus;
                student.verificationStatus = newStatus;
                student.disapprovalReason = disapprovalReason;
                student.verifiedBy = currentUser ? currentUser.name : 'Admin';
                student.verifiedAt = new Date().toISOString();
                
                saveStudents();
                
                // Close modal
                if (modal) modal.style.display = 'none';
                if (reasonTextarea) reasonTextarea.value = '';
                
                loadStudentRecordsTable();
                updateRegistrationReportFixed();
                
                // Update current student profile if this student is logged in
                if (currentStudentProfile && currentStudentProfile.id === studentId) {
                    currentStudentProfile = student;
                    sessionStorage.setItem('currentStudentProfile', JSON.stringify(student));
                    // Refresh the student registration view if it's currently open
                    const studentRegModule = document.getElementById('studentRegModule');
                    if (studentRegModule && studentRegModule.style.display === 'block') {
                        displayStudentProfile(student);
                    }
                    // Show notification to student about verification status change
                    if (newStatus === 'approved') {
                        showNotification(`Your registration has been APPROVED! You can now access all hall facilities.`, 'success');
                    } else if (newStatus === 'disapproved') {
                        showNotification(`Your registration has been DISAPPROVED. Reason: ${disapprovalReason || 'Not specified'}. Please edit and resubmit.`, 'error');
                    }
                }
                
                showNotification(`Student ${student.name} has been ${newStatus}`, 'success');
            }
        });
    }
    
    document.getElementById('closeVerifyModalBtn')?.addEventListener('click', () => {
        const modal = document.getElementById('verifyStudentModal');
        if (modal) modal.style.display = 'none';
        const reasonTextarea = document.getElementById('disapproveReason');
        if (reasonTextarea) reasonTextarea.value = '';
    });
    
    // Escape HTML to prevent XSS
    function escapeHtml(str) {
        if (!str) return '';
        return str.replace(/[&<>]/g, function(m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    }
    
    // Open edit student modal
    window.openEditStudentModal = function(studentId) {
        const student = students.find(s => s.id === studentId);
        if (!student) return;
        
        document.getElementById('editStudentId').value = student.id;
        document.getElementById('editStudentFullName').value = student.name || '';
        document.getElementById('editStudentIndexNum').value = student.indexNumber || '';
        document.getElementById('editStudentGenderSelect').value = student.gender || 'Male';
        document.getElementById('editStudentRoomNum').value = student.roomNumber || '';
        document.getElementById('editStudentDept').value = student.department || '';
        document.getElementById('editStudentProg').value = student.program || '';
        document.getElementById('editStudentLevelSelect').value = student.level || '100';
        document.getElementById('editStudentEmailAddr').value = student.email || '';
        document.getElementById('editStudentAcadYear').value = student.academicYear || '';
        document.getElementById('editStudentStatusSelect').value = student.status || 'Residential';
        document.getElementById('editStudentGuardName').value = student.guardianName || '';
        document.getElementById('editStudentGuardAddr').value = student.guardianAddress || '';
        document.getElementById('editStudentGuardPhoneNum').value = student.guardianPhone || '';
        
        const modal = document.getElementById('editStudentModal');
        if (modal) modal.style.display = 'flex';
    };
    
    // Save edited student
    document.getElementById('editStudentForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const studentId = document.getElementById('editStudentId').value;
        const studentIndex = students.findIndex(s => s.id === studentId);
        
        if (studentIndex !== -1) {
            const updatedStudent = {
                ...students[studentIndex],
                name: document.getElementById('editStudentFullName').value,
                indexNumber: document.getElementById('editStudentIndexNum').value,
                gender: document.getElementById('editStudentGenderSelect').value,
                roomNumber: document.getElementById('editStudentRoomNum').value,
                department: document.getElementById('editStudentDept').value,
                program: document.getElementById('editStudentProg').value,
                level: document.getElementById('editStudentLevelSelect').value,
                email: document.getElementById('editStudentEmailAddr').value,
                academicYear: document.getElementById('editStudentAcadYear').value,
                status: document.getElementById('editStudentStatusSelect').value,
                guardianName: document.getElementById('editStudentGuardName').value,
                guardianAddress: document.getElementById('editStudentGuardAddr').value,
                guardianPhone: document.getElementById('editStudentGuardPhoneNum').value
            };
            
            students[studentIndex] = updatedStudent;
            saveStudents();
            
            // Update user account if exists
            const userIndex = users.findIndex(u => u.studentId === studentId);
            if (userIndex !== -1) {
                users[userIndex].name = updatedStudent.name;
                users[userIndex].email = updatedStudent.email;
                saveUsers();
            }
            
            const modal = document.getElementById('editStudentModal');
            if (modal) modal.style.display = 'none';
            loadStudentRecordsTable();
            showNotification('Student record updated successfully', 'success');
        }
    });
    
    // Delete student record
    window.deleteStudentRecord = function(studentId) {
        if (confirm('Are you sure you want to delete this student record? This action cannot be undone!')) {
            const studentIndex = students.findIndex(s => s.id === studentId);
            if (studentIndex !== -1) {
                const deletedStudent = students[studentIndex];
                students.splice(studentIndex, 1);
                saveStudents();
                
                // Delete associated user account
                const userIndex = users.findIndex(u => u.studentId === studentId);
                if (userIndex !== -1) {
                    users.splice(userIndex, 1);
                    saveUsers();
                }
                
                // Delete associated complaints
                const remainingComplaints = complaints.filter(c => c.studentId !== studentId);
                complaints.length = 0;
                complaints.push(...remainingComplaints);
                saveComplaints();
                
                loadStudentRecordsTable();
                updateRegistrationReportFixed();
                showNotification(`Student "${deletedStudent.name}" deleted successfully`, 'success');
            }
        }
    };
    
    document.getElementById('closeEditModalBtn')?.addEventListener('click', () => {
        const modal = document.getElementById('editStudentModal');
        if (modal) modal.style.display = 'none';
    });
    
    document.getElementById('studentSearchBtn')?.addEventListener('click', loadStudentRecordsTable);
    document.getElementById('studentSearchInput')?.addEventListener('keyup', loadStudentRecordsTable);
    
    // ==================== REGISTRATION REPORTING SYSTEM (FIXED) ====================
    
    function updateRegistrationReportFixed() {
        const timeRange = document.getElementById('reportTimeRange');
        const period = timeRange ? timeRange.value : 'week';
        
        const now = new Date();
        let startDate;
        
        // Set start date based on period (for filtering by verification date)
        switch(period) {
            case 'day':
                startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                break;
            case 'week':
                startDate = new Date(now);
                startDate.setDate(now.getDate() - now.getDay());
                startDate.setHours(0, 0, 0, 0);
                break;
            case 'month':
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
                break;
            case 'year':
                startDate = new Date(now.getFullYear(), 0, 1);
                break;
            default:
                startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        }
        
        // Filter students by verification date (when they were verified by admin)
        // If no verification date exists, use registration date as fallback
        const filteredStudents = students.filter(s => {
            const verifyDate = s.verifiedAt ? new Date(s.verifiedAt) : new Date(s.registrationDate);
            return verifyDate >= startDate;
        });
        
        const approved = filteredStudents.filter(s => s.verificationStatus === 'approved').length;
        const disapproved = filteredStudents.filter(s => s.verificationStatus === 'disapproved').length;
        const pending = filteredStudents.filter(s => s.verificationStatus === 'pending').length;
        const total = filteredStudents.length;
        
        const approvedEl = document.getElementById('reportApprovedCount');
        const disapprovedEl = document.getElementById('reportDisapprovedCount');
        const pendingEl = document.getElementById('reportPendingCount');
        const totalEl = document.getElementById('reportTotalCount');
        
        if (approvedEl) approvedEl.textContent = approved;
        if (disapprovedEl) disapprovedEl.textContent = disapproved;
        if (pendingEl) pendingEl.textContent = pending;
        if (totalEl) totalEl.textContent = total;
        
        // Update chart
        updateRegistrationStatusChartFixed(approved, disapproved, pending);
        
        // Update recent verification table
        updateRecentVerificationTableFixed();
    }
    
    function updateRegistrationStatusChartFixed(approved, disapproved, pending) {
        const ctx = document.getElementById('registrationStatusChart')?.getContext('2d');
        if (!ctx) return;
        
        // Destroy existing chart if it exists
        if (registrationStatusChart && typeof registrationStatusChart.destroy === 'function') {
            registrationStatusChart.destroy();
        }
        
        registrationStatusChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Approved', 'Disapproved', 'Pending'],
                datasets: [{
                    data: [approved, disapproved, pending],
                    backgroundColor: ['rgba(0, 229, 176, 0.8)', 'rgba(255, 94, 124, 0.8)', 'rgba(255, 187, 74, 0.8)'],
                    borderColor: 'rgba(255, 255, 255, 0.2)',
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { 
                            color: '#f0f3ff',
                            font: { size: 12 }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = approved + disapproved + pending;
                                const percentage = total > 0 ? ((value / total) * 100).toFixed(1) : 0;
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    function updateRecentVerificationTableFixed() {
        const tbody = document.getElementById('recentVerificationBody');
        if (!tbody) return;
        
        // Get students that have been verified (have verifiedAt or verificationStatus not pending)
        const verifiedStudents = students.filter(s => s.verifiedAt || s.verificationStatus !== 'pending')
            .sort((a, b) => {
                const dateA = a.verifiedAt ? new Date(a.verifiedAt) : new Date(a.registrationDate);
                const dateB = b.verifiedAt ? new Date(b.verifiedAt) : new Date(b.registrationDate);
                return dateB - dateA;
            })
            .slice(0, 20);
        
        let html = '';
        verifiedStudents.forEach(student => {
            let statusBadge = '';
            let statusClass = '';
            if (student.verificationStatus === 'approved') {
                statusBadge = 'APPROVED';
                statusClass = 'status-success';
            } else if (student.verificationStatus === 'disapproved') {
                statusBadge = 'DISAPPROVED';
                statusClass = 'status-danger';
            } else {
                statusBadge = 'PENDING';
                statusClass = 'status-warning';
            }
            
            html += `<tr>
                <td><strong>${escapeHtml(student.name)}</strong></td>
                <td>${escapeHtml(student.indexNumber)}</td>
                <td><span class="status-badge ${statusClass}">${statusBadge}</span></td>
                <td>${escapeHtml(student.verifiedBy || '-')}</td>
                <td>${escapeHtml(student.disapprovalReason || '-')}</td>
                <td>${student.verifiedAt ? new Date(student.verifiedAt).toLocaleString() : (student.registrationDate ? new Date(student.registrationDate).toLocaleString() : '-')}</td>
            </tr>`;
        });
        
        if (verifiedStudents.length === 0) {
            html = '<tr><td colspan="6" style="text-align: center;">No verification activity recorded yet</td></tr>';
        }
        
        tbody.innerHTML = html;
    }
    
    // Set up report refresh button
    const refreshReportBtn = document.getElementById('refreshReportBtn');
    if (refreshReportBtn) {
        const newRefreshBtn = refreshReportBtn.cloneNode(true);
        refreshReportBtn.parentNode.replaceChild(newRefreshBtn, refreshReportBtn);
        newRefreshBtn.addEventListener('click', () => {
            updateRegistrationReportFixed();
            showNotification('Report updated', 'success');
        });
    }
    
    const reportTimeRange = document.getElementById('reportTimeRange');
    if (reportTimeRange) {
        const newTimeRange = reportTimeRange.cloneNode(true);
        reportTimeRange.parentNode.replaceChild(newTimeRange, reportTimeRange);
        newTimeRange.addEventListener('change', () => updateRegistrationReportFixed());
    }
    
    // ==================== USER MANAGEMENT SYSTEM (Admin only) ====================
    
    // Load users management table
    function loadUsersManagementTable() {
        const tbody = document.getElementById('usersManagementBody');
        if (!tbody) return;
        
        const nonStudentUsers = users.filter(u => u.role !== 'student');
        
        let html = '';
        nonStudentUsers.forEach(user => {
            if (user.role === 'admin' && currentUser && currentUser.id !== user.id) {
                // Skip other admins from deletion
            }
            html += `<tr>
                <td><strong>${escapeHtml(user.name)}</strong></td>
                <td>${escapeHtml(user.email)}</td>
                <td><span class="status-badge ${user.role === 'admin' ? 'status-success' : 'status-warning'}">${user.role.toUpperCase()}</span></td>
                <td>${user.createdDate ? new Date(user.createdDate).toLocaleDateString() : '-'}</td>
                <td>
                    ${user.role !== 'admin' ? `<button class="action-btn delete-btn" onclick="deleteNormalUser('${user.id}')"><i class="fas fa-trash-alt"></i> Delete</button>` : '<span class="status-badge status-info">System Admin</span>'}
                  </td>
            </tr>`;
        });
        
        if (nonStudentUsers.length === 0) {
            html = '<tr><td colspan="5" style="text-align: center;">No normal users found</td></tr>';
        }
        
        tbody.innerHTML = html;
    }
    
    // Delete normal user
    window.deleteNormalUser = function(userId) {
        if (confirm('Are you sure you want to delete this user? This action cannot be undone!')) {
            const userIndex = users.findIndex(u => u.id === userId && u.role !== 'admin');
            if (userIndex !== -1) {
                const deletedUser = users[userIndex];
                users.splice(userIndex, 1);
                saveUsers();
                loadUsersManagementTable();
                showNotification(`User "${deletedUser.name}" deleted successfully`, 'success');
            } else {
                showNotification('Cannot delete admin user', 'error');
            }
        }
    };
    
    // Create normal user
    document.getElementById('createUserForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('newUserName')?.value.trim();
        const email = document.getElementById('newUserEmail')?.value.trim();
        const password = document.getElementById('newUserPassword')?.value;
        const confirmPassword = document.getElementById('newUserConfirmPassword')?.value;
        const role = document.getElementById('newUserRole')?.value;
        const statusDiv = document.getElementById('createUserStatus');
        
        if (!name || !email || !password) {
            if (statusDiv) {
                statusDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please fill in all fields';
                statusDiv.className = 'request-status error';
                statusDiv.style.display = 'block';
                setTimeout(() => { statusDiv.style.display = 'none'; }, 3000);
            }
            return;
        }
        
        if (password !== confirmPassword) {
            if (statusDiv) {
                statusDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Passwords do not match';
                statusDiv.className = 'request-status error';
                statusDiv.style.display = 'block';
                setTimeout(() => { statusDiv.style.display = 'none'; }, 3000);
            }
            return;
        }
        
        if (users.some(u => u.email === email)) {
            if (statusDiv) {
                statusDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> User with this email already exists';
                statusDiv.className = 'request-status error';
                statusDiv.style.display = 'block';
                setTimeout(() => { statusDiv.style.display = 'none'; }, 3000);
            }
            return;
        }
        
        const newUser = {
            id: Date.now().toString(),
            name: name,
            email: email,
            password: password,
            role: role || 'user',
            createdDate: new Date().toISOString()
        };
        
        users.push(newUser);
        saveUsers();
        
        // Clear form
        document.getElementById('newUserName').value = '';
        document.getElementById('newUserEmail').value = '';
        document.getElementById('newUserPassword').value = '';
        document.getElementById('newUserConfirmPassword').value = '';
        
        loadUsersManagementTable();
        
        if (statusDiv) {
            statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> User created successfully!';
            statusDiv.className = 'request-status success';
            statusDiv.style.display = 'block';
            setTimeout(() => { statusDiv.style.display = 'none'; }, 3000);
        }
        
        showNotification(`User "${name}" created successfully`, 'success');
    });
    
    // Admin register student
    document.getElementById('adminRegisterStudentForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const studentData = {
            id: Date.now().toString(),
            name: document.getElementById('adminStudentName').value,
            indexNumber: document.getElementById('adminStudentIndex').value,
            gender: document.getElementById('adminStudentGender').value,
            roomNumber: document.getElementById('adminStudentRoom').value,
            department: document.getElementById('adminStudentDepartment').value,
            program: document.getElementById('adminStudentProgram').value,
            level: document.getElementById('adminStudentLevel').value,
            email: document.getElementById('adminStudentEmail').value,
            academicYear: document.getElementById('adminStudentAcademicYear').value,
            status: document.getElementById('adminStudentStatus').value,
            guardianName: document.getElementById('adminStudentGuardianName').value,
            guardianAddress: document.getElementById('adminStudentGuardianAddress').value,
            guardianPhone: document.getElementById('adminStudentGuardianPhone').value,
            password: document.getElementById('adminStudentPassword').value,
            registrationDate: new Date().toISOString(),
            verificationStatus: 'approved',
            disapprovalReason: null,
            verifiedBy: currentUser ? currentUser.name : 'Admin',
            verifiedAt: new Date().toISOString()
        };
        
        const statusDiv = document.getElementById('adminRegisterStatus');
        
        if (students.some(s => s.indexNumber === studentData.indexNumber)) {
            if (statusDiv) {
                statusDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Student with this index number already exists';
                statusDiv.className = 'request-status error';
                statusDiv.style.display = 'block';
                setTimeout(() => { statusDiv.style.display = 'none'; }, 3000);
            }
            return;
        }
        
        students.push(studentData);
        saveStudents();
        
        const studentUser = {
            id: 'student_' + studentData.id,
            name: studentData.name,
            email: studentData.email,
            password: studentData.password,
            role: 'student',
            studentId: studentData.id,
            indexNumber: studentData.indexNumber,
            createdDate: new Date().toISOString()
        };
        
        users.push(studentUser);
        saveUsers();
        
        // Clear form
        document.getElementById('adminStudentName').value = '';
        document.getElementById('adminStudentIndex').value = '';
        document.getElementById('adminStudentRoom').value = '';
        document.getElementById('adminStudentDepartment').value = '';
        document.getElementById('adminStudentProgram').value = '';
        document.getElementById('adminStudentEmail').value = '';
        document.getElementById('adminStudentAcademicYear').value = '';
        document.getElementById('adminStudentGuardianName').value = '';
        document.getElementById('adminStudentGuardianAddress').value = '';
        document.getElementById('adminStudentGuardianPhone').value = '';
        
        if (statusDiv) {
            statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> Student registered and approved successfully!';
            statusDiv.className = 'request-status success';
            statusDiv.style.display = 'block';
            setTimeout(() => { statusDiv.style.display = 'none'; }, 3000);
        }
        
        loadStudentRecordsTable();
        updateRegistrationReportFixed();
        showNotification(`Student "${studentData.name}" registered successfully`, 'success');
    });
    
    // ==================== COMPLAINTS SYSTEM ====================
    
    // Submit new complaint (Student)
    document.getElementById('newComplaintForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        if (!currentStudentProfile) {
            showNotification('Please complete your registration first', 'error');
            return;
        }
        
        const newComplaint = {
            id: 'comp_' + Date.now(),
            studentId: currentStudentProfile.id,
            studentName: currentStudentProfile.name,
            studentIndex: currentStudentProfile.indexNumber,
            studentRoom: currentStudentProfile.roomNumber,
            category: document.getElementById('complaintCategory').value,
            location: document.getElementById('complaintLocation').value,
            description: document.getElementById('complaintDescription').value,
            status: 'pending',
            submittedAt: new Date().toISOString(),
            acknowledgedBy: null,
            estimatedFixTime: null,
            updates: [],
            overallStatus: 'pending'
        };
        
        complaints.push(newComplaint);
        saveComplaints();
        
        const submitStatus = document.getElementById('complaintSubmitStatus');
        if (submitStatus) {
            submitStatus.innerHTML = '<i class="fas fa-check-circle"></i> Complaint submitted successfully!';
            submitStatus.className = 'request-status success';
        }
        
        document.getElementById('complaintCategory').value = '';
        document.getElementById('complaintLocation').value = '';
        document.getElementById('complaintDescription').value = '';
        
        setTimeout(() => {
            if (submitStatus) submitStatus.innerHTML = '';
        }, 3000);
        
        showNotification('Complaint submitted successfully', 'success');
        
        if (currentStudentProfile) {
            loadStudentComplaintsTable(currentStudentProfile.id);
        }
    });
    
    document.getElementById('clearComplaintBtn')?.addEventListener('click', () => {
        const categorySelect = document.getElementById('complaintCategory');
        const locationSelect = document.getElementById('complaintLocation');
        const descriptionText = document.getElementById('complaintDescription');
        const submitStatus = document.getElementById('complaintSubmitStatus');
        
        if (categorySelect) categorySelect.value = '';
        if (locationSelect) locationSelect.value = '';
        if (descriptionText) descriptionText.value = '';
        if (submitStatus) submitStatus.innerHTML = '';
    });
    
    // Load complaints table for staff
    function loadComplaintsTable() {
        const tbody = document.getElementById('complaintsBody');
        if (!tbody) return;
        
        let html = '';
        const sortedComplaints = [...complaints].sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt));
        
        sortedComplaints.forEach(complaint => {
            const statusClass = complaint.overallStatus === 'resolved' ? 'status-success' : 
                               complaint.overallStatus === 'in progress' ? 'status-warning' : 
                               complaint.overallStatus === 'acknowledged' ? 'status-info' : 'status-danger';
            const statusText = complaint.overallStatus ? complaint.overallStatus.toUpperCase() : complaint.status.toUpperCase();
            const descriptionShort = complaint.description ? (complaint.description.substring(0, 50) + (complaint.description.length > 50 ? '...' : '')) : '-';
            const updateText = (complaint.updates && complaint.updates.length > 0) ? 
                (complaint.updates[complaint.updates.length-1].message ? complaint.updates[complaint.updates.length-1].message.substring(0, 30) : '-') : '-';
            
            html += `<tr>
                <td>${escapeHtml(complaint.id || '-')}</td>
                <td><strong>${escapeHtml(complaint.studentName || '-')}</strong></td>
                <td>${escapeHtml(complaint.studentIndex || '-')}</td>
                <td>${escapeHtml(complaint.studentRoom || '-')}</td>
                <td><span class="status-badge">${escapeHtml(complaint.category || '-')}</span></td>
                <td>${escapeHtml(descriptionShort)}</td>
                <td>${escapeHtml(complaint.location || '-')}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${complaint.submittedAt ? new Date(complaint.submittedAt).toLocaleString() : '-'}</td>
                <td>${escapeHtml(complaint.acknowledgedBy || '-')}</td>
                <td>${complaint.estimatedFixTime ? new Date(complaint.estimatedFixTime).toLocaleString() : '-'}</td>
                <td>${escapeHtml(updateText)}</td>
                <td><button class="action-btn edit-btn" onclick="openComplaintUpdateModal('${complaint.id}')"><i class="fas fa-pen"></i> Update</button></td>
            </tr>`;
        });
        
        if (complaints.length === 0) {
            html = '<tr><td colspan="13" style="text-align: center;">No complaints submitted yet</td></tr>';
        }
        
        tbody.innerHTML = html;
    }
    
    // Load student complaints for student view
    function loadStudentComplaintsTable(studentId) {
        const tbody = document.getElementById('studentComplaintsBody');
        if (!tbody) return;
        
        const studentComplaints = complaints.filter(c => c.studentId === studentId);
        
        let html = '';
        studentComplaints.sort((a, b) => new Date(b.submittedAt) - new Date(a.submittedAt)).forEach(complaint => {
            const statusClass = complaint.overallStatus === 'resolved' ? 'status-success' : 
                               complaint.overallStatus === 'acknowledged' ? 'status-warning' : 'status-danger';
            const updateText = (complaint.updates && complaint.updates.length > 0) ? 
                (complaint.updates[complaint.updates.length-1].message || '-') : '-';
            
            html += `<tr>
                <td>${escapeHtml(complaint.id || '-')}</td>
                <td>${escapeHtml(complaint.category || '-')}</td>
                <td>${escapeHtml(complaint.description || '-')}</td>
                <td>${escapeHtml(complaint.location || '-')}</td>
                <td><span class="status-badge ${statusClass}">${(complaint.overallStatus || complaint.status).toUpperCase()}</span></td>
                <td>${complaint.submittedAt ? new Date(complaint.submittedAt).toLocaleString() : '-'}</td>
                <td>${escapeHtml(complaint.acknowledgedBy || '-')}</td>
                <td>${complaint.estimatedFixTime ? new Date(complaint.estimatedFixTime).toLocaleString() : '-'}</td>
                <td>${escapeHtml(updateText)}</td>
            </tr>`;
        });
        
        if (studentComplaints.length === 0) {
            html = '<tr><td colspan="9" style="text-align: center;">No complaints submitted yet</td></tr>';
        }
        
        tbody.innerHTML = html;
    }
    
    // Open complaint update modal (Staff)
    window.openComplaintUpdateModal = function(complaintId) {
        const complaint = complaints.find(c => c.id === complaintId);
        if (!complaint) return;
        
        const updateId = document.getElementById('updateComplaintId');
        const acknowledgeSelect = document.getElementById('complaintAcknowledge');
        const overallStatusSelect = document.getElementById('complaintOverallStatus');
        const estFixTimeInput = document.getElementById('complaintEstFixTime');
        const updateMessageText = document.getElementById('complaintUpdateMessage');
        const modal = document.getElementById('complaintUpdateModal');
        
        if (updateId) updateId.value = complaintId;
        if (acknowledgeSelect) acknowledgeSelect.value = complaint.status || 'pending';
        if (overallStatusSelect) overallStatusSelect.value = complaint.overallStatus || complaint.status || 'pending';
        
        if (estFixTimeInput && complaint.estimatedFixTime) {
            estFixTimeInput.value = complaint.estimatedFixTime.slice(0, 16);
        } else if (estFixTimeInput) {
            estFixTimeInput.value = '';
        }
        
        if (updateMessageText) updateMessageText.value = '';
        
        if (modal) modal.style.display = 'flex';
    };
    
    // Submit complaint update
    document.getElementById('submitComplaintUpdateBtn')?.addEventListener('click', () => {
        const complaintId = document.getElementById('updateComplaintId')?.value;
        const complaint = complaints.find(c => c.id === complaintId);
        
        if (complaint) {
            const acknowledgeSelect = document.getElementById('complaintAcknowledge');
            const overallStatusSelect = document.getElementById('complaintOverallStatus');
            const estFixTimeInput = document.getElementById('complaintEstFixTime');
            const updateMessageText = document.getElementById('complaintUpdateMessage');
            
            const newStatus = acknowledgeSelect ? acknowledgeSelect.value : 'pending';
            const overallStatus = overallStatusSelect ? overallStatusSelect.value : 'pending';
            const estFixTime = estFixTimeInput ? estFixTimeInput.value : null;
            const updateMessage = updateMessageText ? updateMessageText.value : '';
            
            complaint.status = newStatus;
            complaint.overallStatus = overallStatus;
            
            if (estFixTime) {
                complaint.estimatedFixTime = estFixTime;
            }
            
            if (newStatus === 'acknowledged' && !complaint.acknowledgedBy && currentUser) {
                complaint.acknowledgedBy = currentUser.name;
                complaint.acknowledgedAt = new Date().toISOString();
            }
            
            if (updateMessage) {
                if (!complaint.updates) complaint.updates = [];
                complaint.updates.push({
                    message: updateMessage,
                    status: overallStatus,
                    updatedBy: currentUser ? currentUser.name : 'Admin',
                    timestamp: new Date().toISOString()
                });
            }
            
            saveComplaints();
            
            const modal = document.getElementById('complaintUpdateModal');
            if (modal) modal.style.display = 'none';
            loadComplaintsTable();
            
            if (currentUser && currentUser.role === 'student' && currentStudentProfile) {
                loadStudentComplaintsTable(currentStudentProfile.id);
            }
            
            showNotification('Complaint updated successfully', 'success');
        }
    });
    
    document.getElementById('closeComplaintModalBtn')?.addEventListener('click', () => {
        const modal = document.getElementById('complaintUpdateModal');
        if (modal) modal.style.display = 'none';
    });
    
    // ==================== KEY TRACKING SYSTEM ====================
    
    // Populate room select dropdown
    function populateKeyRoomSelect() {
        const roomSelect = document.getElementById('keyRoomSelect');
        if (!roomSelect) return;
        
        const uniqueRooms = [...new Set(students.map(s => s.roomNumber))].filter(r => r);
        roomSelect.innerHTML = '<option value="">-- Select Room --</option>';
        uniqueRooms.forEach(room => {
            roomSelect.innerHTML += `<option value="${room}">${room}</option>`;
        });
        
        roomSelect.addEventListener('change', function() {
            const roomNumber = this.value;
            const studentSelect = document.getElementById('keyStudentSelect');
            if (roomNumber) {
                const roomStudents = students.filter(s => s.roomNumber === roomNumber);
                studentSelect.innerHTML = '<option value="">-- Select Student --</option>';
                roomStudents.forEach(student => {
                    studentSelect.innerHTML += `<option value="${student.id}">${student.name} (${student.indexNumber})</option>`;
                });
            } else {
                studentSelect.innerHTML = '<option value="">-- Select Student --</option>';
            }
        });
    }
    
    // Load key history table
    function loadKeyHistoryTable() {
        const tbody = document.getElementById('keyHistoryBody');
        if (!tbody) return;
        
        let html = '';
        const sortedMovements = [...keyMovements].sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime));
        
        sortedMovements.forEach(movement => {
            const student = students.find(s => s.id === movement.studentId);
            const statusClass = movement.actionType === 'collected' ? 'status-warning' : 'status-success';
            const statusText = movement.actionType === 'collected' ? 'COLLECTED' : 'SUBMITTED';
            
            html += `<tr>
                <td><strong>${escapeHtml(student?.name || movement.studentName || '-')}</strong></td>
                <td>${escapeHtml(movement.roomNumber)}</td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${escapeHtml(movement.location)}</td>
                <td>${new Date(movement.dateTime).toLocaleString()}</td>
                <td>${escapeHtml(movement.processedBy)}</td>
                <td>${movement.submissionTime ? new Date(movement.submissionTime).toLocaleString() : '-'}</td>
                <td>${movement.collectionTime ? new Date(movement.collectionTime).toLocaleString() : '-'}</td>
                <td><span class="status-badge ${movement.keyLocation === 'In the Room' ? 'status-success' : 'status-warning'}">${escapeHtml(movement.keyLocation || '-')}</span></td>
            </tr>`;
        });
        
        if (keyMovements.length === 0) {
            html = '<tr><td colspan="9" style="text-align: center;">No key movements logged yet</td></tr>';
        }
        
        tbody.innerHTML = html;
    }
    
    // Load key status table (room-wise)
    function loadKeyStatusTable() {
        const tbody = document.getElementById('keyStatusBody');
        if (!tbody) return;
        
        const uniqueRooms = [...new Set(students.map(s => s.roomNumber))].filter(r => r);
        
        let html = '';
        uniqueRooms.forEach(room => {
            const roomStudents = students.filter(s => s.roomNumber === room);
            const lastMovement = keyMovements.filter(m => m.roomNumber === room).sort((a, b) => new Date(b.dateTime) - new Date(a.dateTime))[0];
            const keyLocation = lastMovement ? lastMovement.keyLocation : 'At the Lodge';
            const lastAction = lastMovement ? (lastMovement.actionType === 'collected' ? 'Collected' : 'Submitted') : 'No activity';
            const lastUpdated = lastMovement ? new Date(lastMovement.dateTime).toLocaleString() : 'Never';
            
            html += `<tr>
                <td><strong>${escapeHtml(room)}</strong></td>
                <td>${roomStudents.map(s => `${escapeHtml(s.name)} (${escapeHtml(s.indexNumber)})`).join(', ')}</td>
                <td><span class="status-badge ${keyLocation === 'In the Room' ? 'status-success' : 'status-warning'}">${escapeHtml(keyLocation)}</span></td>
                <td>${escapeHtml(lastAction)}</td>
                <td>${lastUpdated}</td>
                <td><span class="status-badge ${keyLocation === 'In the Room' ? 'status-success' : 'status-warning'}">${keyLocation === 'In the Room' ? '🔑 Key Inside Room' : '🏢 Key at Lodge'}</span></td>
            </tr>`;
        });
        
        if (uniqueRooms.length === 0) {
            html = '<tr><td colspan="6" style="text-align: center;">No rooms found</tr>';
        }
        
        tbody.innerHTML = html;
    }
    
    // Handle key log form submission
    document.getElementById('keyLogForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const roomNumber = document.getElementById('keyRoomSelect').value;
        const studentId = document.getElementById('keyStudentSelect').value;
        const location = document.getElementById('keyLocationSelect').value;
        const dateTime = document.getElementById('keyDateTime').value;
        const actionType = document.getElementById('keyActionType').value;
        const processedBy = document.getElementById('keyProcessedBy').value;
        const notes = document.getElementById('keyNotes').value;
        const statusDiv = document.getElementById('keyLogStatus');
        
        if (!roomNumber || !studentId || !location || !dateTime || !actionType || !processedBy) {
            if (statusDiv) {
                statusDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please fill in all required fields';
                statusDiv.className = 'request-status error';
                statusDiv.style.display = 'block';
                setTimeout(() => { statusDiv.style.display = 'none'; }, 5000);
            }
            return;
        }
        
        const student = students.find(s => s.id === studentId);
        const now = new Date().toISOString();
        
        let submissionTime = null;
        let collectionTime = null;
        let keyLocation = location;
        
        if (actionType === 'submitted') {
            submissionTime = dateTime;
            keyLocation = 'At the Lodge';
        } else {
            collectionTime = dateTime;
            keyLocation = 'In the Room';
        }
        
        const newMovement = {
            id: 'key_' + Date.now(),
            roomNumber: roomNumber,
            studentId: studentId,
            studentName: student?.name,
            location: location,
            dateTime: dateTime,
            actionType: actionType,
            processedBy: processedBy,
            notes: notes,
            submissionTime: submissionTime,
            collectionTime: collectionTime,
            keyLocation: keyLocation,
            timestamp: now
        };
        
        keyMovements.push(newMovement);
        saveKeyMovements();
        
        // Reset form
        document.getElementById('keyRoomSelect').value = '';
        document.getElementById('keyStudentSelect').innerHTML = '<option value="">-- Select Student --</option>';
        document.getElementById('keyLocationSelect').value = '';
        document.getElementById('keyActionType').value = '';
        document.getElementById('keyNotes').value = '';
        setCurrentDateTime();
        
        loadKeyHistoryTable();
        loadKeyStatusTable();
        
        if (statusDiv) {
            statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> Key movement logged successfully!';
            statusDiv.className = 'request-status success';
            statusDiv.style.display = 'block';
            setTimeout(() => { statusDiv.style.display = 'none'; }, 3000);
        }
        
        showNotification(`Key ${actionType === 'collected' ? 'collected' : 'submitted'} successfully`, 'success');
        
        if (currentUser?.role === 'student' && currentStudentProfile) {
            loadStudentKeyStatus();
        }
    });
    
    // Load student key status view (with which student submitted/collected)
    function loadStudentKeyStatus() {
        const container = document.getElementById('studentKeyStatusDisplay');
        if (!container || !currentStudentProfile) return;
        
        const studentRoom = currentStudentProfile.roomNumber;
        const roomStudents = students.filter(s => s.roomNumber === studentRoom);
        const roomMovements = keyMovements.filter(m => m.roomNumber === studentRoom).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        const currentStatus = roomMovements[0];
        
        // Find which student submitted or collected the key
        const lastActionStudent = currentStatus ? students.find(s => s.id === currentStatus.studentId) : null;
        
        let html = `
            <div class="glass-panel" style="margin-bottom: 20px;">
                <h3 style="color: var(--glow-blue); margin-bottom: 15px;"><i class="fas fa-door-open"></i> Room ${escapeHtml(studentRoom)} Key Status</h3>
                <div class="key-status-card">
                    <p><strong>Current Key Location:</strong> <span class="status-badge ${currentStatus?.keyLocation === 'In the Room' ? 'status-success' : 'status-warning'}">${escapeHtml(currentStatus?.keyLocation || 'At the Lodge')}</span></p>
                    <p><strong>Last Action:</strong> ${currentStatus ? (currentStatus.actionType === 'collected' ? 'Key Collected' : 'Key Submitted') : 'No activity'}</p>
                    <p><strong>Last Action By:</strong> ${lastActionStudent ? escapeHtml(lastActionStudent.name) + ' (' + escapeHtml(lastActionStudent.indexNumber) + ')' : (currentStatus?.studentName || '-')}</p>
                    <p><strong>Last Updated:</strong> ${currentStatus ? new Date(currentStatus.dateTime).toLocaleString() : 'Never'}</p>
                    <p><strong>Processed By:</strong> ${escapeHtml(currentStatus?.processedBy || '-')}</p>
                </div>
            </div>
            <div class="glass-panel">
                <h3 style="color: var(--glow-blue); margin-bottom: 15px;"><i class="fas fa-users"></i> Occupants of Room ${escapeHtml(studentRoom)}</h3>
                <div class="table-wrapper">
                    <table class="inventory-table">
                        <thead><tr><th>Name</th><th>Index Number</th><th>Key Action Status</th></tr></thead>
                        <tbody>
        `;
        
        roomStudents.forEach(student => {
            const isCurrentUser = student.id === currentStudentProfile.id;
            // Find if this student performed any key action
            const studentAction = roomMovements.find(m => m.studentId === student.id);
            let actionDisplay = '-';
            if (studentAction) {
                actionDisplay = `<span class="status-badge ${studentAction.actionType === 'collected' ? 'status-warning' : 'status-success'}">
                    ${studentAction.actionType === 'collected' ? 'Collected the key' : 'Submitted the key'} on ${new Date(studentAction.dateTime).toLocaleDateString()}
                </span>`;
            }
            
            html += `<tr>
                <td>${escapeHtml(student.name)} ${isCurrentUser ? '<span class="status-badge status-success">(You)</span>' : ''}</td>
                <td>${escapeHtml(student.indexNumber)}</td>
                <td>${actionDisplay}</td>
            </tr>`;
        });
        
        html += `</tbody> </table></div></div>`;
        
        container.innerHTML = html;
    }
    
    // ==================== INVENTORY SYSTEM (Existing - Preserved) ====================
    let items = [];
    let currentlySelectedItem = null;
    
    // Chart instances
    let usageTrendsChart = null;
    let categoryChart = null;
    let transactionChart = null;
    let popularItemsChart = null;
    
    let html5QrCode = null;
    
    function dayMin(d) { return d * 24 * 60 * 60000; }
    
    const seedData = () => {
        const now = Date.now();
        const minute = 60 * 1000;
        items = [
            { 
                id: 'i1', name: 'Projector', initial: 4, newIn: 2, returned: 1, takenOut: 3, 
                broughtTime: now - 7 * 24 * 60 * minute, lastInTime: now - 2 * minute, takenOutTime: now - 30 * minute, 
                responsible: 'Dr. Mensah', category: 'Electronics', location: 'Main Hall', lastReason: 'Lecture', lastTakenTo: 'Room 101', history: []
            },
            { 
                id: 'i2', name: 'Whiteboard', initial: 8, newIn: 0, returned: 3, takenOut: 2,
                broughtTime: now - 20 * dayMin(1), lastInTime: now - 120 * minute, takenOutTime: now - 200 * minute, 
                responsible: 'Portia', category: 'Furniture', location: 'Room 101', lastReason: 'Classroom session', lastTakenTo: 'Room 203', history: []
            },
            { 
                id: 'i3', name: 'Conference Desk', initial: 12, newIn: 2, returned: 1, takenOut: 5,
                broughtTime: now - 50 * dayMin(1), lastInTime: now - 15 * minute, takenOutTime: now - 70 * minute, 
                responsible: 'Agyapong', category: 'Furniture', location: 'Conference Room', lastReason: 'Meeting setup', lastTakenTo: 'Conference Hall', history: []
            },
            { 
                id: 'i4', name: 'Laptop', initial: 3, newIn: 2, returned: 1, takenOut: 2,
                broughtTime: now - 3 * dayMin(1), lastInTime: now - 45 * minute, takenOutTime: now - 90 * minute, 
                responsible: 'Esi', category: 'Electronics', location: 'IT Office', lastReason: 'Presentation', lastTakenTo: 'Auditorium', history: []
            }
        ];
    };
    
    function computeNet(item) {
        return item.initial + item.newIn + item.returned - item.takenOut;
    }
    
    function formatTime(timestamp) {
        if (!timestamp) return '—';
        return new Date(timestamp).toLocaleString('en-US', {
            month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit'
        });
    }
    
    function populateEditSelect() {
        const editSelect = document.getElementById('editItemSelect');
        if (!editSelect) return;
        const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name));
        let options = '<option value="">— choose item to edit —</option>';
        sorted.forEach(item => {
            options += `<option value="${item.id}">${item.name} (${item.category || 'General'})</option>`;
        });
        editSelect.innerHTML = options;
    }
    
    function refreshUI() {
        const tbody = document.getElementById('tableBody');
        const tbody2 = document.getElementById('tableBody2');
        const tbody3 = document.getElementById('tableBody3');
        const select = document.getElementById('inOutItemSelect');
        
        if (!tbody) return;
        
        let html = '';
        let globalNet = 0;
        let activeTypes = 0;
        
        const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name));
        
        let options = '<option value="">— choose item —</option>';
        sorted.forEach(item => {
            options += `<option value="${item.id}">${item.name} (net: ${computeNet(item)})</option>`;
        });
        if (select) select.innerHTML = options;
        
        if (currentUser && currentUser.role === 'admin') {
            populateEditSelect();
        }
        
        sorted.forEach(item => {
            const net = computeNet(item);
            globalNet += net;
            if (net > 0) activeTypes++;
            const lastUpdate = formatTime(item.lastInTime || item.broughtTime);
            
            if (currentUser && currentUser.role === 'admin') {
                html += `<tr data-item-id="${item.id}">
                    <td><input type="checkbox" class="item-checkbox" value="${item.id}"></td>
                    <td><strong>${escapeHtml(item.name)}</strong><br><small style="color: var(--text-secondary);">${escapeHtml(item.category || '—')}</small><br><button class="qr-code-btn" onclick="showQRCode('${item.id}')"><i class="fas fa-qrcode"></i> QR</button></td>
                    <td>${item.initial}</td><td>${item.newIn}</td><td>${item.returned}</td><td>${item.takenOut}</td>
                    <td class="highlight-net">${net}</td><td>${lastUpdate}</td>
                    <td><button class="action-btn edit-btn" onclick="editItem('${item.id}')"><i class="fas fa-edit"></i></button><button class="action-btn delete-btn" onclick="deleteItem('${item.id}')"><i class="fas fa-trash-alt"></i></button></td>
                </tr>`;
            } else {
                html += `<tr>
                    <td><strong>${escapeHtml(item.name)}</strong><br><small style="color: var(--text-secondary);">${escapeHtml(item.category || '—')}</small><br><button class="qr-code-btn" onclick="showQRCode('${item.id}')"><i class="fas fa-qrcode"></i> QR</button></td>
                    <td>${item.initial}</td><td>${item.newIn}</td><td>${item.returned}</td><td>${item.takenOut}</td>
                    <td class="highlight-net">${net}</td><td>${lastUpdate}</td>
                </tr>`;
            }
        });
        
        tbody.innerHTML = html;
        if (tbody2) tbody2.innerHTML = html;
        if (tbody3) tbody3.innerHTML = html;
        
        const globalNetValue = document.getElementById('globalNetValue');
        const activeItemCount = document.getElementById('activeItemCount');
        if (globalNetValue) globalNetValue.innerText = globalNet;
        if (activeItemCount) activeItemCount.innerText = activeTypes;
        
        localStorage.setItem('gharteyInventory', JSON.stringify(items));
        
        if (currentlySelectedItem) {
            const updatedItem = items.find(i => i.id === currentlySelectedItem.id);
            if (updatedItem) {
                currentlySelectedItem = updatedItem;
                updateSelectedItemPanel(updatedItem);
            }
        }
    }
    
    function refreshDataFromStorage() {
        const saved = localStorage.getItem('gharteyInventory');
        if (saved) {
            try {
                items = JSON.parse(saved);
                items.forEach(item => {
                    if (!item.history) item.history = [];
                    if (!item.lastReason) item.lastReason = '';
                    if (!item.lastTakenTo) item.lastTakenTo = '';
                });
                refreshUI();
                showNotification('Data refreshed from storage', 'info');
                
                if (currentlySelectedItem) {
                    const updatedItem = items.find(i => i.id === currentlySelectedItem.id);
                    if (updatedItem) {
                        currentlySelectedItem = updatedItem;
                        updateSelectedItemPanel(updatedItem);
                        updateTracker(updatedItem.id);
                    } else {
                        currentlySelectedItem = null;
                        const selectedPanel = document.getElementById('selectedItemPanel');
                        const noSelectionMsg = document.getElementById('noSelectionMessage');
                        if (selectedPanel) selectedPanel.style.display = 'none';
                        if (noSelectionMsg) noSelectionMsg.style.display = 'block';
                        updateTracker(null);
                    }
                }
                
                const analyticsDash = document.getElementById('analyticsDashboardTab');
                if (analyticsDash && analyticsDash.style.display === 'block') {
                    updateAnalytics();
                }
            } catch (e) {
                console.error('Failed to refresh from storage', e);
                showNotification('Error refreshing data', 'error');
            }
        }
    }
    
    function updateSelectedItemPanel(item) {
        const panel = document.getElementById('selectedItemPanel');
        const noSelectionMsg = document.getElementById('noSelectionMessage');
        const statusDiv = document.getElementById('requestStatus');
        
        if (!item) {
            if (panel) panel.style.display = 'none';
            if (noSelectionMsg) noSelectionMsg.style.display = 'block';
            return;
        }
        
        if (panel) panel.style.display = 'block';
        if (noSelectionMsg) noSelectionMsg.style.display = 'none';
        if (statusDiv) statusDiv.innerHTML = '';
        
        const selectedItemName = document.getElementById('selectedItemName');
        const selectedItemCategory = document.getElementById('selectedItemCategory');
        const selectedItemNet = document.getElementById('selectedItemNet');
        const selectedItemLocation = document.getElementById('selectedItemLocation');
        
        if (selectedItemName) selectedItemName.textContent = item.name;
        if (selectedItemCategory) selectedItemCategory.textContent = item.category || 'General';
        if (selectedItemNet) selectedItemNet.textContent = computeNet(item);
        if (selectedItemLocation) selectedItemLocation.textContent = item.location || 'Main Store';
        
        updateTracker(item.id);
    }
    
    function updateTracker(itemId) {
        const item = items.find(i => i.id === itemId);
        const nameSpan = document.getElementById('trackerItemName');
        const trackBrought = document.getElementById('trackBrought');
        const trackLastIn = document.getElementById('trackLastIn');
        const trackTakenOut = document.getElementById('trackTakenOut');
        const trackResponsible = document.getElementById('trackResponsible');
        const trackReason = document.getElementById('trackReason');
        const trackTakenTo = document.getElementById('trackTakenTo');
        
        if (!item) {
            if (nameSpan) nameSpan.innerText = 'not found';
            if (trackBrought) trackBrought.innerText = '—';
            if (trackLastIn) trackLastIn.innerText = '—';
            if (trackTakenOut) trackTakenOut.innerText = '—';
            if (trackResponsible) trackResponsible.innerText = '—';
            if (trackReason) trackReason.innerText = '—';
            if (trackTakenTo) trackTakenTo.innerText = '—';
            return;
        }
        
        if (nameSpan) nameSpan.innerText = `${item.name} (${item.category || 'General'})`;
        if (trackBrought) trackBrought.innerText = formatTime(item.broughtTime);
        if (trackLastIn) trackLastIn.innerText = formatTime(item.lastInTime);
        if (trackTakenOut) trackTakenOut.innerText = formatTime(item.takenOutTime);
        if (trackResponsible) trackResponsible.innerText = item.responsible || '—';
        if (trackReason) trackReason.innerText = item.lastReason || '—';
        if (trackTakenTo) trackTakenTo.innerText = item.lastTakenTo || '—';
    }
    
    document.getElementById('searchBtn')?.addEventListener('click', () => {
        const query = document.getElementById('searchInput').value.trim().toLowerCase();
        if (!query) return;
        
        const matched = items.find(it => 
            it.name.toLowerCase().includes(query) || 
            (it.category && it.category.toLowerCase().includes(query))
        );
        
        if (matched) {
            currentlySelectedItem = matched;
            updateSelectedItemPanel(matched);
            const selectEl = document.getElementById('inOutItemSelect');
            if (selectEl) selectEl.value = matched.id;
            
            const tables = ['#tableBody', '#tableBody2', '#tableBody3'];
            tables.forEach(tableId => {
                const rows = document.querySelectorAll(`${tableId} tr`);
                rows.forEach(row => {
                    row.style.background = 'transparent';
                    if (row.innerText.toLowerCase().includes(matched.name.toLowerCase())) {
                        row.style.background = 'rgba(0, 240, 255, 0.1)';
                    }
                });
            });
            
            showNotification(`Found: ${matched.name}`, 'info');
        } else {
            showNotification('No matching item found', 'error');
        }
    });
    
    document.getElementById('requestTakeOutBtn')?.addEventListener('click', () => {
        if (!currentlySelectedItem) {
            showNotification('Please search and select an item first', 'error');
            return;
        }
        
        const quantity = parseInt(document.getElementById('requestQuantity').value, 10);
        const responsible = document.getElementById('requestResponsible').value.trim();
        const reason = document.getElementById('requestReason') ? document.getElementById('requestReason').value.trim() : '';
        const takeLocation = document.getElementById('requestTakeLocation') ? document.getElementById('requestTakeLocation').value.trim() : '';
        const statusDiv = document.getElementById('requestStatus');
        
        if (!responsible) {
            if (statusDiv) {
                statusDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter your name';
                statusDiv.className = 'request-status error';
            }
            return;
        }
        
        if (currentUser && currentUser.role !== 'admin') {
            if (!reason) {
                if (statusDiv) {
                    statusDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter the reason for taking the item';
                    statusDiv.className = 'request-status error';
                }
                return;
            }
            if (!takeLocation) {
                if (statusDiv) {
                    statusDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter the location where the item is taken to';
                    statusDiv.className = 'request-status error';
                }
                return;
            }
        }
        
        if (isNaN(quantity) || quantity < 1) {
            if (statusDiv) {
                statusDiv.innerHTML = '<i class="fas fa-exclamation-circle"></i> Please enter a valid quantity';
                statusDiv.className = 'request-status error';
            }
            return;
        }
        
        const netAvailable = computeNet(currentlySelectedItem);
        
        if (quantity > netAvailable) {
            if (statusDiv) {
                statusDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> Only ${netAvailable} items available`;
                statusDiv.className = 'request-status error';
            }
            return;
        }
        
        const now = Date.now();
        currentlySelectedItem.takenOut += quantity;
        currentlySelectedItem.takenOutTime = now;
        currentlySelectedItem.responsible = responsible;
        
        if (reason) {
            currentlySelectedItem.lastReason = reason;
        }
        if (takeLocation) {
            currentlySelectedItem.lastTakenTo = takeLocation;
        }
        
        if (!currentlySelectedItem.history) currentlySelectedItem.history = [];
        currentlySelectedItem.history.push({
            type: 'takenOut', quantity: quantity, responsible: responsible,
            timestamp: now, user: currentUser ? currentUser.name : 'User',
            reason: reason || (currentUser && currentUser.role === 'admin' ? 'Admin action' : 'Not specified'),
            takenTo: takeLocation || (currentUser && currentUser.role === 'admin' ? 'Admin location' : 'Not specified')
        });
        
        localStorage.setItem('gharteyInventory', JSON.stringify(items));
        refreshUI();
        
        const newNet = computeNet(currentlySelectedItem);
        if (statusDiv) {
            statusDiv.innerHTML = `<i class="fas fa-check-circle"></i> Success! ${quantity} ${currentlySelectedItem.name} taken out by ${responsible}. New net: ${newNet}`;
            statusDiv.className = 'request-status success';
        }
        
        if (currentUser && currentUser.role === 'admin') {
            const respField = document.getElementById('responsibleField');
            if (respField) respField.value = responsible;
        }
        
        if (document.getElementById('requestReason')) {
            document.getElementById('requestReason').value = '';
        }
        if (document.getElementById('requestTakeLocation')) {
            document.getElementById('requestTakeLocation').value = '';
        }
        
        showNotification(`✓ ${quantity} items taken out`, 'success');
        updateTracker(currentlySelectedItem.id);
        
        const analyticsDash = document.getElementById('analyticsDashboardTab');
        if (analyticsDash && analyticsDash.style.display === 'block') {
            updateAnalytics();
        }
    });
    
    document.getElementById('addNewItemBtn')?.addEventListener('click', () => {
        if (!currentUser || currentUser.role !== 'admin') {
            showNotification('Only admins can add items', 'error');
            return;
        }
        
        const nameInput = document.getElementById('newItemName');
        const initInput = document.getElementById('newItemInit');
        const categoryInput = document.getElementById('newItemCategory');
        const locationInput = document.getElementById('newItemLocation');
        
        const name = nameInput ? nameInput.value.trim() : '';
        let init = initInput ? parseInt(initInput.value, 10) : 0;
        const category = categoryInput ? categoryInput.value.trim() || 'General' : 'General';
        const location = locationInput ? locationInput.value.trim() || 'Main Store' : 'Main Store';
        
        if (!name) { alert('Enter item name'); return; }
        if (isNaN(init) || init < 0) init = 0;
        
        if (items.some(i => i.name.toLowerCase() === name.toLowerCase())) {
            alert('Item with similar name exists');
            return;
        }
        
        const now = Date.now();
        const newItem = {
            id: 'id_' + Date.now() + Math.random().toString(36).substring(2),
            name: name, initial: init, newIn: 0, returned: 0, takenOut: 0,
            broughtTime: now, lastInTime: now, takenOutTime: null,
            responsible: currentUser.name, category: category, location: location,
            lastReason: '', lastTakenTo: '', history: []
        };
        
        items.push(newItem);
        refreshUI();
        currentlySelectedItem = newItem;
        updateSelectedItemPanel(newItem);
        
        if (nameInput) nameInput.value = '';
        if (initInput) initInput.value = 1;
        if (categoryInput) categoryInput.value = 'General';
        if (locationInput) locationInput.value = 'Main Store';
        
        showNotification(`✓ New item "${name}" added`, 'success');
        
        const analyticsDash = document.getElementById('analyticsDashboardTab');
        if (analyticsDash && analyticsDash.style.display === 'block') {
            updateAnalytics();
        }
    });
    
    window.editItem = function(itemId) {
        const item = items.find(i => i.id === itemId);
        if (!item) return;
        
        const editSelect = document.getElementById('editItemSelect');
        if (editSelect) editSelect.value = itemId;
        
        const editFormFields = document.getElementById('editFormFields');
        if (editFormFields) editFormFields.style.display = 'block';
        
        const editItemName = document.getElementById('editItemName');
        const editItemInitial = document.getElementById('editItemInitial');
        const editItemCategory = document.getElementById('editItemCategory');
        const editItemLocation = document.getElementById('editItemLocation');
        
        if (editItemName) editItemName.value = item.name;
        if (editItemInitial) editItemInitial.value = item.initial;
        if (editItemCategory) editItemCategory.value = item.category || 'General';
        if (editItemLocation) editItemLocation.value = item.location || 'Main Store';
        
        const manageStockBtn = document.querySelector('.inventory-tab-btn[data-tab="manage-stock"]');
        if (manageStockBtn) manageStockBtn.click();
        
        if (editFormFields) editFormFields.scrollIntoView({ behavior: 'smooth' });
    };
    
    document.getElementById('editItemSelect')?.addEventListener('change', (e) => {
        const itemId = e.target.value;
        if (!itemId) {
            const editFormFields = document.getElementById('editFormFields');
            if (editFormFields) editFormFields.style.display = 'none';
            return;
        }
        const item = items.find(i => i.id === itemId);
        if (item) {
            const editFormFields = document.getElementById('editFormFields');
            const editItemName = document.getElementById('editItemName');
            const editItemInitial = document.getElementById('editItemInitial');
            const editItemCategory = document.getElementById('editItemCategory');
            const editItemLocation = document.getElementById('editItemLocation');
            
            if (editFormFields) editFormFields.style.display = 'block';
            if (editItemName) editItemName.value = item.name;
            if (editItemInitial) editItemInitial.value = item.initial;
            if (editItemCategory) editItemCategory.value = item.category || 'General';
            if (editItemLocation) editItemLocation.value = item.location || 'Main Store';
        }
    });
    
    document.getElementById('updateItemBtn')?.addEventListener('click', () => {
        const itemId = document.getElementById('editItemSelect')?.value;
        if (!itemId) { alert('Please select an item to edit'); return; }
        
        const item = items.find(i => i.id === itemId);
        if (!item) return;
        
        const newName = document.getElementById('editItemName')?.value.trim();
        const newInitial = parseInt(document.getElementById('editItemInitial')?.value, 10);
        const newCategory = document.getElementById('editItemCategory')?.value.trim();
        const newLocation = document.getElementById('editItemLocation')?.value.trim();
        
        if (!newName) { alert('Item name cannot be empty'); return; }
        
        const nameExists = items.some(i => i.id !== itemId && i.name.toLowerCase() === newName.toLowerCase());
        if (nameExists) { alert('Another item with this name already exists'); return; }
        
        item.name = newName;
        item.initial = isNaN(newInitial) ? item.initial : newInitial;
        item.category = newCategory || 'General';
        item.location = newLocation || 'Main Store';
        
        refreshUI();
        
        if (currentlySelectedItem && currentlySelectedItem.id === itemId) {
            currentlySelectedItem = item;
            updateSelectedItemPanel(item);
        }
        
        showNotification(`✓ Item "${newName}" updated successfully`, 'success');
        
        const analyticsDash = document.getElementById('analyticsDashboardTab');
        if (analyticsDash && analyticsDash.style.display === 'block') {
            updateAnalytics();
        }
    });
    
    window.deleteItem = function(itemId) {
        const item = items.find(i => i.id === itemId);
        if (!item) return;
        
        const deleteModal = document.getElementById('deleteModal');
        const message = document.getElementById('deleteModalMessage');
        if (message) message.textContent = `Are you sure you want to delete "${item.name}"?`;
        
        if (deleteModal) deleteModal.style.display = 'flex';
        itemsToDelete = [itemId];
    };
    
    document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => {
        if (itemsToDelete.length === 0) return;
        
        itemsToDelete.forEach(itemId => {
            const index = items.findIndex(i => i.id === itemId);
            if (index !== -1) {
                const deletedItem = items[index];
                items.splice(index, 1);
                showNotification(`✓ "${deletedItem.name}" deleted successfully`, 'success');
            }
        });
        
        itemsToDelete = [];
        const deleteModal = document.getElementById('deleteModal');
        if (deleteModal) deleteModal.style.display = 'none';
        refreshUI();
        
        if (currentlySelectedItem && itemsToDelete.includes(currentlySelectedItem.id)) {
            currentlySelectedItem = null;
            const selectedPanel = document.getElementById('selectedItemPanel');
            const noSelectionMsg = document.getElementById('noSelectionMessage');
            if (selectedPanel) selectedPanel.style.display = 'none';
            if (noSelectionMsg) noSelectionMsg.style.display = 'block';
        }
        
        const selectAllCheckbox = document.getElementById('selectAllCheckbox');
        if (selectAllCheckbox) selectAllCheckbox.checked = false;
        
        const analyticsDash = document.getElementById('analyticsDashboardTab');
        if (analyticsDash && analyticsDash.style.display === 'block') {
            updateAnalytics();
        }
    });
    
    document.getElementById('cancelDeleteBtn')?.addEventListener('click', () => {
        const deleteModal = document.getElementById('deleteModal');
        if (deleteModal) deleteModal.style.display = 'none';
        itemsToDelete = [];
    });
    
    function handleBulkDelete() {
        const checkboxes = document.querySelectorAll('.item-checkbox:checked');
        if (checkboxes.length === 0) { alert('Please select items to delete'); return; }
        
        itemsToDelete = Array.from(checkboxes).map(cb => cb.value);
        const deleteModal = document.getElementById('deleteModal');
        const message = document.getElementById('deleteModalMessage');
        if (message) message.textContent = `Are you sure you want to delete ${itemsToDelete.length} selected items?`;
        if (deleteModal) deleteModal.style.display = 'flex';
    }
    
    document.getElementById('bulkDeleteBtn')?.addEventListener('click', handleBulkDelete);
    
    document.getElementById('selectAllCheckbox')?.addEventListener('change', (e) => {
        const checkboxes = document.querySelectorAll('.item-checkbox');
        checkboxes.forEach(cb => cb.checked = e.target.checked);
    });
    
    function recordAction(actionType) {
        if (!currentUser || currentUser.role !== 'admin') {
            showNotification('Only admins can modify inventory', 'error');
            return;
        }
        
        const id = document.getElementById('inOutItemSelect')?.value;
        if (!id) { alert('Please select an item from dropdown'); return; }
        
        const qtyInput = document.getElementById('inOutQty');
        let qty = qtyInput ? parseInt(qtyInput.value, 10) : 1;
        if (isNaN(qty) || qty < 1) qty = 1;
        
        const responsible = document.getElementById('responsibleField')?.value.trim() || currentUser.name;
        const item = items.find(i => i.id === id);
        if (!item) return;
        
        const now = Date.now();
        
        switch (actionType) {
            case 'new':
                item.newIn += qty;
                item.lastInTime = now;
                item.responsible = responsible;
                break;
            case 'returned':
                item.returned += qty;
                item.lastInTime = now;
                item.responsible = responsible;
                break;
            case 'takenOut':
                item.takenOut += qty;
                item.takenOutTime = now;
                item.responsible = responsible;
                break;
            default: return;
        }
        
        if (!item.broughtTime) item.broughtTime = now;
        
        if (!item.history) item.history = [];
        item.history.push({ type: actionType, quantity: qty, responsible: responsible, timestamp: now, user: currentUser.name });
        
        refreshUI();
        
        if (currentlySelectedItem && currentlySelectedItem.id === item.id) {
            updateSelectedItemPanel(item);
        }
        
        if (qtyInput) qtyInput.value = 1;
        showNotification(`✓ ${qty} ${item.name} ${actionType}`, 'success');
        updateTracker(item.id);
        
        const analyticsDash = document.getElementById('analyticsDashboardTab');
        if (analyticsDash && analyticsDash.style.display === 'block') {
            updateAnalytics();
        }
    }
    
    // ==================== QR CODE FUNCTIONS ====================
    window.showQRCode = function(itemId) {
        const item = items.find(i => i.id === itemId);
        if (!item) return;
        
        const qrDisplayModal = document.getElementById('qrDisplayModal');
        const qrCodeContainer = document.getElementById('qrCodeContainer');
        const qrItemName = document.getElementById('qrItemName');
        
        if (qrItemName) qrItemName.textContent = `${item.name} (${item.category || 'General'})`;
        if (qrCodeContainer) qrCodeContainer.innerHTML = '';
        
        const qrData = JSON.stringify({
            id: item.id, name: item.name, category: item.category, location: item.location,
            broughtTime: item.broughtTime, lastInTime: item.lastInTime, takenOutTime: item.takenOutTime,
            responsible: item.responsible, lastReason: item.lastReason, lastTakenTo: item.lastTakenTo,
            timestamp: Date.now()
        });
        
        QRCode.toCanvas(qrData, { width: 250, margin: 2 }, function(err, canvas) {
            if (err) {
                console.error('QR Code generation error:', err);
                showNotification('Error generating QR code', 'error');
                return;
            }
            if (qrCodeContainer) qrCodeContainer.appendChild(canvas);
        });
        
        if (qrDisplayModal) qrDisplayModal.style.display = 'flex';
    };
    
    document.getElementById('downloadQRBtn')?.addEventListener('click', () => {
        const canvas = document.querySelector('#qrCodeContainer canvas');
        if (!canvas) return;
        const link = document.createElement('a');
        link.download = `qr-${Date.now()}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        showNotification('QR code downloaded', 'success');
    });
    
    document.getElementById('printQRBtn')?.addEventListener('click', () => {
        const canvas = document.querySelector('#qrCodeContainer canvas');
        if (!canvas) return;
        const printWindow = window.open('', '_blank');
        const qrItemName = document.getElementById('qrItemName')?.textContent || 'QR Code';
        printWindow.document.write(`
            <html><head><title>Print QR Code</title>
            <style>body{text-align:center;padding:50px;}img{max-width:100%;}</style>
            </head><body><h2>${qrItemName}</h2>
            <img src="${canvas.toDataURL('image/png')}"><p>Generated: ${new Date().toLocaleString()}</p>
            </body></html>
        `);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    });
    
    document.getElementById('closeQRDisplayBtn')?.addEventListener('click', () => {
        const modal = document.getElementById('qrDisplayModal');
        if (modal) modal.style.display = 'none';
    });
    
    document.getElementById('scanQRBtnModule')?.addEventListener('click', () => {
        const qrScannerModal = document.getElementById('qrScannerModal');
        if (qrScannerModal) qrScannerModal.style.display = 'flex';
        
        const qrReaderElement = document.getElementById('qr-reader');
        if (qrReaderElement) qrReaderElement.innerHTML = '';
        
        html5QrCode = new Html5Qrcode("qr-reader");
        
        html5QrCode.start(
            { facingMode: "environment" },
            { fps: 10, qrbox: { width: 250, height: 250 } },
            (decodedText) => {
                try {
                    const qrData = JSON.parse(decodedText);
                    const item = items.find(i => i.id === qrData.id);
                    
                    if (item) {
                        html5QrCode.stop().then(() => {
                            if (qrScannerModal) qrScannerModal.style.display = 'none';
                            currentlySelectedItem = item;
                            updateSelectedItemPanel(item);
                            const inOutSelect = document.getElementById('inOutItemSelect');
                            if (inOutSelect) inOutSelect.value = item.id;
                            const searchInput = document.getElementById('searchInput');
                            if (searchInput) searchInput.value = item.name;
                            updateTracker(item.id);
                            
                            const searchTabBtn = document.querySelector('.inventory-tab-btn[data-tab="item-search"]');
                            if (searchTabBtn) searchTabBtn.click();
                            
                            const qrResults = document.getElementById('qr-reader-results');
                            if (qrResults) {
                                qrResults.innerHTML = `<div style="background: rgba(0,240,255,0.1); padding:15px; border-radius:10px;">
                                    <h4 style="color:var(--glow-blue);"><i class="fas fa-check-circle"></i> Item Details</h4>
                                    <div style="display:grid; grid-template-columns:1fr 2fr; gap:8px;">
                                        <span style="color:var(--text-secondary);">Brought In:</span><span>${formatTime(item.broughtTime)}</span>
                                        <span style="color:var(--text-secondary);">Last In:</span><span>${formatTime(item.lastInTime)}</span>
                                        <span style="color:var(--text-secondary);">Last Taken:</span><span>${formatTime(item.takenOutTime)}</span>
                                        <span style="color:var(--text-secondary);">Responsible:</span><span style="color:var(--accent-magenta);">${item.responsible || '—'}</span>
                                    </div>
                                </div>`;
                            }
                            
                            showNotification(`Scanned: ${item.name}`, 'success');
                        }).catch(err => console.log('Error stopping scanner:', err));
                    } else {
                        const qrResults = document.getElementById('qr-reader-results');
                        if (qrResults) {
                            qrResults.innerHTML = `<div style="color:var(--danger-glow); padding:10px; background:rgba(255,94,124,0.2); border-radius:5px;">
                                <i class="fas fa-exclamation-circle"></i> Item not found in inventory
                            </div>`;
                        }
                    }
                } catch (e) {
                    const qrResults = document.getElementById('qr-reader-results');
                    if (qrResults) {
                        qrResults.innerHTML = `<div style="color:var(--danger-glow); padding:10px; background:rgba(255,94,124,0.2); border-radius:5px;">
                            <i class="fas fa-exclamation-circle"></i> Invalid QR code format
                        </div>`;
                    }
                }
            },
            (errorMessage) => {}
        ).catch(err => {
            console.error('Error starting scanner:', err);
            const qrResults = document.getElementById('qr-reader-results');
            if (qrResults) {
                qrResults.innerHTML = `<div style="color:var(--danger-glow); padding:10px; background:rgba(255,94,124,0.2); border-radius:5px;">
                    <i class="fas fa-exclamation-circle"></i> Camera access denied or not available
                </div>`;
            }
        });
    });
    
    document.getElementById('closeScannerBtn')?.addEventListener('click', () => {
        if (html5QrCode) {
            html5QrCode.stop().catch(err => console.log('Error stopping scanner:', err));
        }
        const modal = document.getElementById('qrScannerModal');
        if (modal) modal.style.display = 'none';
        const qrResults = document.getElementById('qr-reader-results');
        if (qrResults) qrResults.innerHTML = '';
    });
    
    window.addEventListener('click', (e) => {
        const qrScannerModal = document.getElementById('qrScannerModal');
        if (e.target === qrScannerModal) {
            if (html5QrCode) html5QrCode.stop().catch(err => console.log('Error stopping scanner:', err));
            if (qrScannerModal) qrScannerModal.style.display = 'none';
            const qrResults = document.getElementById('qr-reader-results');
            if (qrResults) qrResults.innerHTML = '';
        }
        
        const qrDisplayModal = document.getElementById('qrDisplayModal');
        if (e.target === qrDisplayModal && qrDisplayModal) {
            qrDisplayModal.style.display = 'none';
        }
        
        const editStudentModal = document.getElementById('editStudentModal');
        if (e.target === editStudentModal && editStudentModal) {
            editStudentModal.style.display = 'none';
        }
        
        const verifyStudentModal = document.getElementById('verifyStudentModal');
        if (e.target === verifyStudentModal && verifyStudentModal) {
            verifyStudentModal.style.display = 'none';
        }
    });
    
    // ==================== ANALYTICS DASHBOARD FUNCTIONS ====================
    function updateAnalytics() {
        const timeRange = document.getElementById('analyticsTimeRange');
        const days = timeRange ? parseInt(timeRange.value) : 30;
        updateMetrics(days);
        updateLowStockTable();
        updateTopUsersTable();
        updateCharts(days);
    }
    
    function updateMetrics(days) {
        const now = Date.now();
        const cutoffTime = days === 'all' ? 0 : now - (days * 24 * 60 * 60 * 1000);
        
        let totalTransactions = 0, totalTakenOut = 0, totalReturned = 0, totalNewIn = 0, lowStockCount = 0;
        const userActivity = new Map();
        
        items.forEach(item => {
            totalTakenOut += item.takenOut;
            totalReturned += item.returned;
            totalNewIn += item.newIn;
            if (computeNet(item) < 3) lowStockCount++;
            
            if (item.history && item.history.length > 0) {
                const recentHistory = days === 'all' ? item.history : item.history.filter(h => h.timestamp >= cutoffTime);
                totalTransactions += recentHistory.length;
                recentHistory.forEach(h => {
                    if (h.user) {
                        if (!userActivity.has(h.user)) userActivity.set(h.user, { count: 0, taken: 0, returned: 0 });
                        const user = userActivity.get(h.user);
                        user.count++;
                        if (h.type === 'takenOut') user.taken += h.quantity || 1;
                        if (h.type === 'returned') user.returned += h.quantity || 1;
                    }
                });
            }
        });
        
        const totalTransactionsEl = document.getElementById('totalTransactions');
        const totalTakenOutEl = document.getElementById('totalTakenOut');
        const totalReturnedEl = document.getElementById('totalReturned');
        const totalNewInEl = document.getElementById('totalNewIn');
        const lowStockItemsEl = document.getElementById('lowStockItems');
        const activeUsersEl = document.getElementById('activeUsers');
        
        if (totalTransactionsEl) totalTransactionsEl.textContent = totalTransactions;
        if (totalTakenOutEl) totalTakenOutEl.textContent = totalTakenOut;
        if (totalReturnedEl) totalReturnedEl.textContent = totalReturned;
        if (totalNewInEl) totalNewInEl.textContent = totalNewIn;
        if (lowStockItemsEl) lowStockItemsEl.textContent = lowStockCount;
        if (activeUsersEl) activeUsersEl.textContent = userActivity.size;
        
        window.userActivityData = userActivity;
    }
    
    function updateLowStockTable() {
        const tbody = document.getElementById('lowStockTableBody');
        if (!tbody) return;
        
        const lowStockItems = items.filter(item => computeNet(item) < 3).sort((a, b) => computeNet(a) - computeNet(b));
        
        let html = '';
        lowStockItems.forEach(item => {
            const net = computeNet(item);
            const status = net <= 0 ? 'Out of Stock' : 'Low Stock';
            const statusClass = net <= 0 ? 'status-danger' : 'status-warning';
            html += `<tr>
                <td><strong>${escapeHtml(item.name)}</strong></td>
                <td>${escapeHtml(item.category || 'General')}</td>
                <td class="highlight-net">${net}</td>
                <td>${escapeHtml(item.location || 'Main Store')}</td>
                <td><span class="status-badge ${statusClass}">${status}</span></td>
                <td><button class="action-btn view-item-btn" onclick="viewItem('${item.id}')"><i class="fas fa-eye"></i> View</button></td>
            </tr>`;
        });
        if (lowStockItems.length === 0) html = '<tr><td colspan="6" style="text-align: center;">No low stock items</td></tr>';
        tbody.innerHTML = html;
    }
    
    function updateTopUsersTable() {
        const tbody = document.getElementById('topUsersTableBody');
        if (!tbody) return;
        
        const userActivity = window.userActivityData || new Map();
        const userList = Array.from(userActivity.entries()).map(([name, data]) => ({ name, ...data, lastActive: 'Recent' })).sort((a, b) => b.count - a.count).slice(0, 10);
        
        let html = '';
        userList.forEach(user => {
            const foundUser = users.find(u => u.name === user.name);
            html += `<tr>
                <td><strong>${escapeHtml(user.name)}</strong></td>
                <td>${escapeHtml(foundUser?.role || 'User')}</td>
                <td>${user.count}</td>
                <td>${user.taken}</td>
                <td>${user.returned}</td>
                <td>${user.lastActive}</td>
            </tr>`;
        });
        if (userList.length === 0) html = '<tr><td colspan="6" style="text-align: center;">No user activity data</td></tr>';
        tbody.innerHTML = html;
    }
    
    function updateCharts(days) {
        updateUsageTrendsChart(days);
        updateCategoryChart();
        updateTransactionChart(days);
        updatePopularItemsChart();
    }
    
    function updateUsageTrendsChart(days) {
        const ctx = document.getElementById('usageTrendsChart')?.getContext('2d');
        if (!ctx) return;
        const now = Date.now();
        
        const labels = [], takenData = [], returnedData = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date(now - i * 24 * 60 * 60 * 1000);
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            let taken = 0, returned = 0;
            items.forEach(item => {
                if (item.history) {
                    const dayStart = now - i * 24 * 60 * 60 * 1000;
                    const dayEnd = dayStart + 24 * 60 * 60 * 1000;
                    item.history.forEach(h => {
                        if (h.timestamp >= dayStart && h.timestamp < dayEnd) {
                            if (h.type === 'takenOut') taken += h.quantity || 1;
                            if (h.type === 'returned') returned += h.quantity || 1;
                        }
                    });
                }
            });
            takenData.push(taken);
            returnedData.push(returned);
        }
        
        if (usageTrendsChart) usageTrendsChart.destroy();
        usageTrendsChart = new Chart(ctx, {
            type: 'bar',
            data: { labels, datasets: [{ label: 'Taken Out', data: takenData, backgroundColor: 'rgba(255, 94, 124, 0.8)', borderColor: '#ff5e7c', borderWidth: 1 }, { label: 'Returned', data: returnedData, backgroundColor: 'rgba(0, 229, 176, 0.8)', borderColor: '#00e5b0', borderWidth: 1 }] },
            options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#f0f3ff' } } }, scales: { y: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#a9b3d4' } }, x: { grid: { display: false }, ticks: { color: '#a9b3d4' } } } }
        });
    }
    
    function updateCategoryChart() {
        const ctx = document.getElementById('categoryChart')?.getContext('2d');
        if (!ctx) return;
        const categories = {};
        items.forEach(item => {
            const cat = item.category || 'General';
            if (!categories[cat]) categories[cat] = { count: 0, totalNet: 0 };
            categories[cat].count++;
            categories[cat].totalNet += computeNet(item);
        });
        const labels = Object.keys(categories);
        const data = labels.map(cat => categories[cat].totalNet);
        const colors = ['rgba(0, 240, 255, 0.8)', 'rgba(185, 107, 255, 0.8)', 'rgba(255, 75, 160, 0.8)', 'rgba(255, 187, 74, 0.8)', 'rgba(0, 229, 176, 0.8)', 'rgba(42, 212, 227, 0.8)'];
        if (categoryChart) categoryChart.destroy();
        categoryChart = new Chart(ctx, { type: 'doughnut', data: { labels, datasets: [{ data, backgroundColor: colors.slice(0, labels.length), borderColor: 'transparent' }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#f0f3ff' } } } } });
    }
    
    function updateTransactionChart(days) {
        const ctx = document.getElementById('transactionChart')?.getContext('2d');
        if (!ctx) return;
        const now = Date.now();
        const cutoffTime = days === 'all' ? 0 : now - (days * 24 * 60 * 60 * 1000);
        const transactions = [];
        items.forEach(item => {
            if (item.history) {
                item.history.forEach(h => { if (days === 'all' || h.timestamp >= cutoffTime) transactions.push(h); });
            }
        });
        transactions.sort((a, b) => a.timestamp - b.timestamp);
        const dateMap = new Map();
        transactions.forEach(t => {
            const date = new Date(t.timestamp).toLocaleDateString();
            if (!dateMap.has(date)) dateMap.set(date, { date, count: 0 });
            dateMap.get(date).count++;
        });
        const sortedDates = Array.from(dateMap.values()).slice(-20);
        if (transactionChart) transactionChart.destroy();
        transactionChart = new Chart(ctx, { type: 'line', data: { labels: sortedDates.map(d => d.date), datasets: [{ label: 'Transactions', data: sortedDates.map(d => d.count), borderColor: '#b96bff', backgroundColor: 'rgba(185, 107, 255, 0.2)', tension: 0.4, fill: true }] }, options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { labels: { color: '#f0f3ff' } } }, scales: { y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#a9b3d4' } }, x: { grid: { display: false }, ticks: { color: '#a9b3d4', maxRotation: 45 } } } } });
    }
    
    function updatePopularItemsChart() {
        const ctx = document.getElementById('popularItemsChart')?.getContext('2d');
        if (!ctx) return;
        const popularity = items.map(item => ({ name: item.name, score: item.takenOut + (item.history ? item.history.length : 0) })).sort((a, b) => b.score - a.score).slice(0, 8);
        if (popularItemsChart) popularItemsChart.destroy();
        popularItemsChart = new Chart(ctx, { type: 'bar', data: { labels: popularity.map(p => p.name), datasets: [{ label: 'Request Count', data: popularity.map(p => p.score), backgroundColor: 'rgba(0, 240, 255, 0.8)', borderColor: '#00f0ff', borderWidth: 1 }] }, options: { indexAxis: 'y', responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { x: { grid: { color: 'rgba(255,255,255,0.1)' }, ticks: { color: '#a9b3d4' } }, y: { grid: { display: false }, ticks: { color: '#a9b3d4' } } } } });
    }
    
    window.viewItem = function(itemId) {
        const item = items.find(i => i.id === itemId);
        if (item) {
            showMenuPage();
            navigateToModule('inventoryModule');
            setTimeout(() => {
                currentlySelectedItem = item;
                updateSelectedItemPanel(item);
                const inOutSelect = document.getElementById('inOutItemSelect');
                if (inOutSelect) inOutSelect.value = item.id;
                const searchInput = document.getElementById('searchInput');
                if (searchInput) searchInput.value = item.name;
                showNotification(`Viewing: ${item.name}`, 'info');
            }, 100);
        }
    };
    
    document.getElementById('refreshAnalyticsBtn')?.addEventListener('click', () => {
        updateAnalytics();
        showNotification('Analytics updated', 'success');
    });
    
    document.getElementById('analyticsTimeRange')?.addEventListener('change', () => updateAnalytics());
    
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `position:fixed; top:20px; right:20px; background:${type === 'success' ? 'var(--success-glow)' : type === 'error' ? 'var(--danger-glow)' : 'var(--glow-blue)'}; color:#0a0916; padding:12px 24px; border-radius:50px; font-weight:600; z-index:1000; animation:slideIn 0.3s ease,fadeOut 0.3s ease 2.7s; box-shadow:0 0 20px ${type === 'success' ? 'var(--success-glow)' : type === 'error' ? 'var(--danger-glow)' : 'var(--glow-blue)'};`;
        notification.innerText = message;
        document.body.appendChild(notification);
        setTimeout(() => notification.remove(), 3000);
    }
    
    function loadFromStorage() {
        const saved = localStorage.getItem('gharteyInventory');
        if (saved) {
            try {
                items = JSON.parse(saved);
                items.forEach(item => { if (!item.history) item.history = []; if (!item.lastReason) item.lastReason = ''; if (!item.lastTakenTo) item.lastTakenTo = ''; });
            } catch (e) { console.error('Failed to load from storage', e); seedData(); }
        } else { seedData(); }
        
        const savedKeys = localStorage.getItem('ghartey_key_movements');
        if (savedKeys) {
            try {
                keyMovements = JSON.parse(savedKeys);
            } catch (e) { keyMovements = []; }
        }
        
        // Add verification status to existing students if missing
        students.forEach(student => {
            if (!student.verificationStatus) {
                student.verificationStatus = 'approved';
                student.verifiedBy = 'System Migration';
                student.verifiedAt = new Date().toISOString();
            }
        });
        saveStudents();
    }
    
    function exportData() {
        const exportInfo = { students, complaints, inventory: items, users: users.filter(u => u.role !== 'student'), keyMovements };
        const dataStr = JSON.stringify(exportInfo, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `ghartey-export-${new Date().toISOString().slice(0,10)}.json`;
        a.click();
    }
    
    const exportBtn = document.createElement('button');
    exportBtn.innerHTML = '<i class="fas fa-download"></i> EXPORT DATA';
    exportBtn.style.cssText = `background:transparent; border:1px solid var(--glow-purple); color:var(--glow-purple); padding:10px 20px; border-radius:40px; cursor:pointer; margin-top:20px; font-weight:600; transition:all 0.3s;`;
    exportBtn.onmouseover = () => { exportBtn.style.background = 'var(--glow-purple)'; exportBtn.style.color = '#0a0916'; };
    exportBtn.onmouseout = () => { exportBtn.style.background = 'transparent'; exportBtn.style.color = 'var(--glow-purple)'; };
    exportBtn.onclick = exportData;
    const footerNote = document.querySelector('.footer-note');
    if (footerNote) footerNote.appendChild(exportBtn);
    
    function checkSession() {
        const savedUser = sessionStorage.getItem('currentUser');
        const savedStudentProfile = sessionStorage.getItem('currentStudentProfile');
        if (savedUser) {
            currentUser = JSON.parse(savedUser);
            if (currentUser.role === 'student' && savedStudentProfile) {
                currentStudentProfile = JSON.parse(savedStudentProfile);
            }
            updateUIForUser();
            hideAuthModal();
            showMenuPage();
        } else {
            showAuthModal();
        }
    }
    
    // Initialize event listeners for additional buttons
    document.getElementById('newInBtn')?.addEventListener('click', () => recordAction('new'));
    document.getElementById('returnedBtn')?.addEventListener('click', () => recordAction('returned'));
    document.getElementById('takenOutBtn')?.addEventListener('click', () => recordAction('takenOut'));
    
    document.getElementById('inOutItemSelect')?.addEventListener('change', (e) => {
        if (e.target.value) {
            const item = items.find(i => i.id === e.target.value);
            if (item) {
                currentlySelectedItem = item;
                updateSelectedItemPanel(item);
            }
        }
    });
    
    document.getElementById('refreshDataBtnModule')?.addEventListener('click', () => refreshDataFromStorage());
    
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') { e.preventDefault(); const searchInput = document.getElementById('searchInput'); if (searchInput) searchInput.focus(); }
        if (e.key === 'Escape') { const searchInput = document.getElementById('searchInput'); if (searchInput) searchInput.value = ''; }
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') { e.preventDefault(); if (currentUser && currentUser.role === 'admin') refreshDataFromStorage(); }
    });
    
    setInterval(() => refreshUI(), 30000);
    
    window.addEventListener('storage', (e) => {
        if (e.key === 'gharteyInventory' && currentUser && currentUser.role === 'admin') refreshDataFromStorage();
        if (e.key === 'ghartey_complaints' && currentUser) {
            if (currentUser.role !== 'student') loadComplaintsTable();
            else if (currentStudentProfile) loadStudentComplaintsTable(currentStudentProfile.id);
        }
        if (e.key === 'ghartey_students' && currentUser && currentUser.role !== 'student') {
            loadStudentRecordsTable();
            updateRegistrationReportFixed();
        }
        if (e.key === 'ghartey_students' && currentUser && currentUser.role === 'student' && currentStudentProfile) {
            const updatedStudent = students.find(s => s.id === currentStudentProfile.id);
            if (updatedStudent && updatedStudent.verificationStatus !== currentStudentProfile.verificationStatus) {
                currentStudentProfile = updatedStudent;
                sessionStorage.setItem('currentStudentProfile', JSON.stringify(updatedStudent));
                const studentRegModule = document.getElementById('studentRegModule');
                if (studentRegModule && studentRegModule.style.display === 'block') {
                    displayStudentProfile(updatedStudent);
                }
            }
        }
        if (e.key === 'ghartey_key_movements') {
            if (currentUser && currentUser.role !== 'student') {
                loadKeyHistoryTable();
                loadKeyStatusTable();
            } else if (currentStudentProfile) {
                loadStudentKeyStatus();
            }
        }
        if (e.key === 'ghartey_users' && currentUser && currentUser.role === 'admin') {
            loadUsersManagementTable();
        }
    });
    
    // Initialize
    loadFromStorage();
    checkSession();
    refreshUI();
    
    if (items.length > 0) {
        currentlySelectedItem = items[0];
        updateSelectedItemPanel(items[0]);
    }
    
    // Setup verification tabs
    setupVerificationTabs();
    
    // Initial registration report
    setTimeout(() => {
        updateRegistrationReportFixed();
    }, 500);

    // ==================== FIX: REAL-TIME STUDENT VERIFICATION UPDATE ====================

// Override the verification submission to ensure student UI updates immediately
const fixVerificationButton = document.getElementById('submitVerificationBtn');
if (fixVerificationButton) {
    // Remove existing listeners and add enhanced one
    const newVerifyBtn = fixVerificationButton.cloneNode(true);
    fixVerificationButton.parentNode.replaceChild(newVerifyBtn, fixVerificationButton);
    
    newVerifyBtn.addEventListener('click', () => {
        const modal = document.getElementById('verifyStudentModal');
        const studentId = modal ? modal.getAttribute('data-student-id') : null;
        const student = students.find(s => s.id === studentId);
        
        if (student) {
            const statusSelect = document.getElementById('verificationStatusSelect');
            const reasonTextarea = document.getElementById('disapproveReason');
            const newStatus = statusSelect ? statusSelect.value : 'approved';
            const disapprovalReason = newStatus === 'disapproved' && reasonTextarea ? reasonTextarea.value : null;
            
            // Update student record
            student.verificationStatus = newStatus;
            student.disapprovalReason = disapprovalReason;
            student.verifiedBy = currentUser ? currentUser.name : 'Admin';
            student.verifiedAt = new Date().toISOString();
            
            saveStudents();
            
            // Close modal
            if (modal) modal.style.display = 'none';
            if (reasonTextarea) reasonTextarea.value = '';
            
            // Refresh admin tables
            loadStudentRecordsTable();
            updateRegistrationReportFixed();
            
            // CRITICAL FIX: Update the current student profile if this student is logged in
            if (currentStudentProfile && currentStudentProfile.id === studentId) {
                // Deep copy the updated student data
                currentStudentProfile = JSON.parse(JSON.stringify(student));
                sessionStorage.setItem('currentStudentProfile', JSON.stringify(currentStudentProfile));
                
                // Also update the user object in session
                if (currentUser && currentUser.role === 'student') {
                    currentUser.name = currentStudentProfile.name;
                    currentUser.email = currentStudentProfile.email;
                    sessionStorage.setItem('currentUser', JSON.stringify(currentUser));
                }
                
                // Force refresh the student registration view
                const studentRegModule = document.getElementById('studentRegModule');
                if (studentRegModule && studentRegModule.style.display === 'block') {
                    displayStudentProfile(currentStudentProfile);
                }
                
                // Also refresh any other student modules that might be open
                const studentComplaintsModule = document.getElementById('studentComplaintsModule');
                if (studentComplaintsModule && studentComplaintsModule.style.display === 'block') {
                    loadStudentComplaintsTable(currentStudentProfile.id);
                }
                
                const studentKeyModule = document.getElementById('studentKeyTrackingModule');
                if (studentKeyModule && studentKeyModule.style.display === 'block') {
                    loadStudentKeyStatus();
                }
                
                // Show prominent notification
                if (newStatus === 'approved') {
                    showNotification('✓ YOUR REGISTRATION HAS BEEN APPROVED! You can now access all hall facilities.', 'success');
                    // Also create a modal alert for better visibility
                    showAlertModal('Registration Approved', 'Your registration has been approved by the hall administration. You now have full access to all hall facilities.', 'success');
                } else if (newStatus === 'disapproved') {
                    showNotification('✗ YOUR REGISTRATION WAS DISAPPROVED. Reason: ' + (disapprovalReason || 'Not specified'), 'error');
                    showAlertModal('Registration Disapproved', `Your registration has been disapproved.\n\nReason: ${disapprovalReason || 'Not specified'}\n\nPlease edit your registration with correct details and resubmit.`, 'error');
                }
            }
            
            // Also check if there's a student session in localStorage (for multi-tab support)
            const storedStudentProfile = sessionStorage.getItem('currentStudentProfile');
            if (storedStudentProfile && !currentStudentProfile) {
                const parsedProfile = JSON.parse(storedStudentProfile);
                if (parsedProfile.id === studentId) {
                    sessionStorage.setItem('currentStudentProfile', JSON.stringify(student));
                    // If student module is open, refresh it
                    const studentRegModule = document.getElementById('studentRegModule');
                    if (studentRegModule && studentRegModule.style.display === 'block') {
                        location.reload(); // Force reload to refresh all data
                    }
                }
            }
            
            showNotification(`Student ${student.name} has been ${newStatus}`, 'success');
        }
    });
}

// Helper function to show an alert modal for important notifications
function showAlertModal(title, message, type = 'info') {
    // Check if modal already exists, remove if so
    const existingModal = document.getElementById('dynamicAlertModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Create modal element
    const modalDiv = document.createElement('div');
    modalDiv.id = 'dynamicAlertModal';
    modalDiv.className = 'modal';
    modalDiv.style.display = 'flex';
    modalDiv.style.zIndex = '3000';
    
    const bgColor = type === 'success' ? 'var(--success-glow)' : 'var(--danger-glow)';
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-triangle';
    
    modalDiv.innerHTML = `
        <div class="modal-content glass-panel" style="max-width: 400px; text-align: center;">
            <div class="modal-header">
                <h2 style="color: ${bgColor};"><i class="fas ${icon}"></i> ${title}</h2>
            </div>
            <div style="margin: 20px 0;">
                <p style="white-space: pre-line;">${escapeHtml(message)}</p>
            </div>
            <button id="closeAlertModalBtn" class="auth-btn" style="background: ${bgColor}; color: var(--dark-bg);">
                OK
            </button>
        </div>
    `;
    
    document.body.appendChild(modalDiv);
    
    const closeBtn = document.getElementById('closeAlertModalBtn');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            modalDiv.remove();
        });
    }
    
    // Auto close after 10 seconds
    setTimeout(() => {
        if (modalDiv && modalDiv.parentNode) {
            modalDiv.remove();
        }
    }, 10000);
}

// Also add a periodic check for student verification status (every 30 seconds)
// This ensures that if the student is logged in on another tab, updates will be detected
setInterval(() => {
    if (currentUser && currentUser.role === 'student' && currentStudentProfile) {
        const updatedStudent = students.find(s => s.id === currentStudentProfile.id);
        if (updatedStudent && updatedStudent.verificationStatus !== currentStudentProfile.verificationStatus) {
            // Verification status changed
            currentStudentProfile = updatedStudent;
            sessionStorage.setItem('currentStudentProfile', JSON.stringify(currentStudentProfile));
            
            // Update UI if student module is open
            const studentRegModule = document.getElementById('studentRegModule');
            if (studentRegModule && studentRegModule.style.display === 'block') {
                displayStudentProfile(currentStudentProfile);
                
                // Show notification
                if (currentStudentProfile.verificationStatus === 'approved') {
                    showNotification('✓ Your registration has been APPROVED!', 'success');
                } else if (currentStudentProfile.verificationStatus === 'disapproved') {
                    showNotification(`✗ Your registration was DISAPPROVED. Reason: ${currentStudentProfile.disapprovalReason || 'Not specified'}`, 'error');
                }
            }
        }
    }
}, 30000); // Check every 30 seconds

// Override the displayStudentProfile function to ensure it always shows the latest status
const originalDisplayFunction = displayStudentProfile;
window.displayStudentProfile = function(student) {
    // Get the absolute latest student data from the students array
    const latestStudent = students.find(s => s.id === student.id);
    if (latestStudent) {
        student = latestStudent;
        if (currentStudentProfile) {
            currentStudentProfile = latestStudent;
            sessionStorage.setItem('currentStudentProfile', JSON.stringify(latestStudent));
        }
    }
    originalDisplayFunction(student);
};

// Add a manual refresh button to the student registration page
const addRefreshButtonToStudentReg = () => {
    const studentRegModule = document.getElementById('studentRegModule');
    if (studentRegModule && !document.getElementById('manualRefreshRegBtn')) {
        const refreshBtn = document.createElement('button');
        refreshBtn.id = 'manualRefreshRegBtn';
        refreshBtn.innerHTML = '<i class="fas fa-sync-alt"></i> CHECK VERIFICATION STATUS';
        refreshBtn.style.cssText = 'background: var(--glow-blue); color: var(--dark-bg); border: none; padding: 10px 20px; border-radius: 30px; cursor: pointer; margin-top: 15px; font-weight: 600; width: 100%;';
        refreshBtn.onclick = () => {
            if (currentStudentProfile) {
                const latestStudent = students.find(s => s.id === currentStudentProfile.id);
                if (latestStudent) {
                    currentStudentProfile = latestStudent;
                    sessionStorage.setItem('currentStudentProfile', JSON.stringify(currentStudentProfile));
                    displayStudentProfile(currentStudentProfile);
                    if (latestStudent.verificationStatus === 'approved') {
                        showNotification('✓ Your registration is APPROVED!', 'success');
                    } else if (latestStudent.verificationStatus === 'disapproved') {
                        showNotification(`✗ Your registration is DISAPPROVED. Reason: ${latestStudent.disapprovalReason || 'Not specified'}`, 'error');
                    } else {
                        showNotification('⏳ Your registration is still PENDING approval', 'info');
                    }
                }
            }
        };
        
        // Insert after the verification banner
        const verificationBanner = document.getElementById('verificationStatusBanner');
        if (verificationBanner && verificationBanner.parentNode) {
            verificationBanner.parentNode.insertBefore(refreshBtn, verificationBanner.nextSibling);
        }
    }
};

// Call this when student module is shown
const originalShowModuleForStudent = showModule;
window.showModule = function(moduleId) {
    originalShowModuleForStudent(moduleId);
    if (moduleId === 'studentRegModule') {
        setTimeout(addRefreshButtonToStudentReg, 100);
        // Also refresh student data when entering the module
        if (currentStudentProfile) {
            const latestStudent = students.find(s => s.id === currentStudentProfile.id);
            if (latestStudent && latestStudent.verificationStatus !== currentStudentProfile.verificationStatus) {
                currentStudentProfile = latestStudent;
                sessionStorage.setItem('currentStudentProfile', JSON.stringify(currentStudentProfile));
                displayStudentProfile(currentStudentProfile);
            }
        }
    }
};
})();