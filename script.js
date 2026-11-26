// ReliefSync - Simplified Interactive Script
document.addEventListener("DOMContentLoaded", () => {
    // 1. Mobile Navigation Toggle
    const navToggle = document.querySelector(".mobile-nav-toggle");
    const siteNav = document.querySelector(".site-nav");

    if (navToggle && siteNav) {
        navToggle.addEventListener("click", () => {
            const isOpen = siteNav.classList.toggle("open");
            navToggle.setAttribute("aria-expanded", String(isOpen));
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && siteNav.classList.contains("open")) {
                siteNav.classList.remove("open");
                navToggle.setAttribute("aria-expanded", "false");
            }
        });
    }

    // 2. Search & Category Filtering (Resources & Affected Areas)
    const searchInput = document.getElementById("search-filter-input");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const filterableItems = document.querySelectorAll("[data-category]");
    const emptyState = document.getElementById("filter-empty-state");

    if (filterableItems.length > 0 && (searchInput || filterButtons.length > 0)) {
        let activeCategory = "all";

        const applyFilters = () => {
            const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
            let visibleCount = 0;

            filterableItems.forEach((item) => {
                const category = item.getAttribute("data-category") || "";
                const text = item.textContent.toLowerCase();
                const matchesCategory = activeCategory === "all" || category === activeCategory;
                const matchesSearch = !query || text.includes(query);
                const show = matchesCategory && matchesSearch;

                item.style.display = show ? "" : "none";
                if (show) visibleCount++;
            });

            if (emptyState) {
                emptyState.style.display = visibleCount === 0 ? "block" : "none";
            }
        };

        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                filterButtons.forEach((b) => {
                    b.classList.remove("active");
                    b.setAttribute("aria-pressed", "false");
                });
                btn.classList.add("active");
                btn.setAttribute("aria-pressed", "true");
                activeCategory = btn.getAttribute("data-filter") || "all";
                applyFilters();
            });
        });

        if (searchInput) {
            searchInput.addEventListener("input", applyFilters);
        }
    }

    // 3. Pre-select Sector from URL Query Parameter (if provided)
    const sectorSelect = document.getElementById("req-sector");
    if (sectorSelect) {
        const params = new URLSearchParams(window.location.search);
        const requestedSector = params.get("sector");
        if (requestedSector && sectorSelect.querySelector(`option[value="${requestedSector}"]`)) {
            sectorSelect.value = requestedSector;
        }
    }

    // 3b. Indian States & Districts Cascading Selector (Volunteer Page)
    const INDIA_DISTRICTS = {
        "Andhra Pradesh": ["Alluri Sitharama Raju", "Anakapalli", "Anantapur", "Annamayya", "Bapatla", "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur", "Kakinada", "Krishna", "Kurnool", "Nandyal", "NTR", "Palnadu", "Parvathipuram Manyam", "Prakasam", "Sri Potti Sriramulu Nellore", "Sri Sathya Sai", "Srikakulam", "Tirupati", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa"],
        "Arunachal Pradesh": ["Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Kamle", "Kra Daadi", "Kurung Kumey", "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley", "Lower Siang", "Lower Subansiri", "Namsai", "Pakke Kessang", "Papum Pare", "Shi Yomi", "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang"],
        "Assam": ["Bajali", "Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo", "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh", "Dima Hasao", "Goalpara", "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup", "Kamrup Metropolitan", "Karbi Anglong", "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon", "Nagaon", "Nalbari", "Sivasagar", "Sonitpur", "South Salmara-Mankachar", "Tamulpur", "Tinsukia", "Udalguri", "West Karbi Anglong"],
        "Bihar": ["Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar", "Darbhanga", "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali", "West Champaran"],
        "Chhattisgarh": ["Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur", "Dantewada", "Dhamtari", "Durg", "Gariaband", "Gaurela-Pendra-Marwahi", "Janjgir-Champa", "Jashpur", "Kabirdham", "Kanker", "Khairagarh-Chhuikhadan-Gandai", "Kondagaon", "Korba", "Korea", "Mahasamund", "Manendragarh-Chirmiri-Bharatpur", "Mohla-Manpur-Ambagarh Chowki", "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sakti", "Sarangarh-Bilaigarh", "Sukma", "Surajpur", "Surguja"],
        "Goa": ["North Goa", "South Goa"],
        "Gujarat": ["Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar", "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar", "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana", "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot", "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"],
        "Haryana": ["Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar", "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Nuh", "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Yamunanagar"],
        "Himachal Pradesh": ["Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul and Spiti", "Mandi", "Shimla", "Sirmaur", "Solan", "Una"],
        "Jharkhand": ["Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa", "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahibganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"],
        "Karnataka": ["Bagalkot", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban", "Bidar", "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Hassan", "Haveri", "Kalaburagi", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysuru", "Raichur", "Ramanagara", "Shivamogga", "Tumakuru", "Udupi", "Uttara Kannada", "Vijayanagara", "Vijayapura", "Yadgir"],
        "Kerala": ["Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam", "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"],
        "Madhya Pradesh": ["Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind", "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Indore", "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Maihar", "Mandla", "Mandsaur", "Mauganj", "Morena", "Narmadapuram", "Narsinghpur", "Neemuch", "Niwari", "Pandhurna", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni", "Shahdol", "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha"],
        "Maharashtra": ["Ahilyanagar", "Akola", "Amravati", "Beed", "Bhandara", "Buldhana", "Chandrapur", "Chhatrapati Sambhajinagar", "Dharashiv", "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"],
        "Manipur": ["Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam", "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"],
        "Meghalaya": ["East Garo Hills", "East Jaintia Hills", "East Khasi Hills", "Eastern West Khasi Hills", "North Garo Hills", "Ri Bhoi", "South Garo Hills", "South West Garo Hills", "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"],
        "Mizoram": ["Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai", "Lunglei", "Mamit", "Saiha", "Saitual", "Serchhip"],
        "Nagaland": ["Chumoukedima", "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon", "Niuland", "Noklak", "Peren", "Phek", "Shamator", "Tseminyu", "Tuensang", "Wokha", "Zunheboto"],
        "Odisha": ["Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh", "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara", "Kendujhar", "Khordha", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh"],
        "Punjab": ["Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka", "Ferozepur", "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana", "Malerkotla", "Mansa", "Moga", "Pathankot", "Patiala", "Rupnagar", "Sangrur", "SAS Nagar (Mohali)", "Shaheed Bhagat Singh Nagar", "Sri Muktsar Sahib", "Tarn Taran"],
        "Rajasthan": ["Ajmer", "Alwar", "Anupgarh", "Balotra", "Banswara", "Baran", "Barmer", "Beawar", "Bharatpur", "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa", "Deeg", "Dholpur", "Didwana-Kuchaman", "Dudu", "Dungarpur", "Gangapur City", "Hanumangarh", "Jaipur", "Jaipur Rural", "Jaisalmer", "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Jodhpur Rural", "Karauli", "Kekri", "Khairthal-Tijara", "Kota", "Kotputli-Behror", "Nagaur", "Neem Ka Thana", "Pali", "Phalodi", "Pratapgarh", "Rajsamand", "Salumbar", "Sanchore", "Sawai Madhopur", "Shahpura", "Sikar", "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur"],
        "Sikkim": ["Gangtok", "Gyalshing", "Mangan", "Namchi", "Pakyong", "Soreng"],
        "Tamil Nadu": ["Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupattur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram", "Virudhunagar"],
        "Telangana": ["Adilabad", "Bhadradri Kothagudem", "Hanumakonda", "Hyderabad", "Jagtial", "Jangaon", "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam", "Kumuram Bheem Asifabad", "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak", "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Rangareddy", "Sangareddy", "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri"],
        "Tripura": ["Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura", "Unakoti", "West Tripura"],
        "Uttar Pradesh": ["Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya", "Azamgarh", "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki", "Bareilly", "Basti", "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli", "Chitrakoot", "Deoria", "Etah", "Etawah", "Farrukhabad", "Fatehpur", "Firozabad", "Gautam Buddha Nagar", "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur", "Hapur", "Hardoi", "Hathras", "Jalaun", "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat", "Kanpur Nagar", "Kasganj", "Kaushambi", "Kushinagar", "Lakhimpur Kheri", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri", "Mathura", "Mau", "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit", "Pratapgarh", "Prayagraj", "Raebareli", "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar", "Shahjahanpur", "Shamli", "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra", "Sultanpur", "Unnao", "Varanasi"],
        "Uttarakhand": ["Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar", "Nainital", "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal", "Udham Singh Nagar", "Uttarkashi"],
        "West Bengal": ["Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"],
        "Andaman and Nicobar Islands": ["Nicobar", "North and Middle Andaman", "South Andaman"],
        "Chandigarh": ["Chandigarh"],
        "Dadra and Nagar Haveli and Daman and Diu": ["Dadra and Nagar Haveli", "Daman", "Diu"],
        "Delhi": ["Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi", "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi", "West Delhi"],
        "Jammu and Kashmir": ["Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri", "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur"],
        "Ladakh": ["Kargil", "Leh"],
        "Lakshadweep": ["Lakshadweep"],
        "Puducherry": ["Karaikal", "Mahe", "Puducherry", "Yanam"]
    };

    const stateSelect = document.getElementById("vol-state");
    const districtSelect = document.getElementById("vol-district");

    const resetDistrictSelect = () => {
        if (!districtSelect) return;
        districtSelect.replaceChildren();
        const defaultOpt = document.createElement("option");
        defaultOpt.value = "";
        defaultOpt.textContent = "-- Select State / UT First --";
        districtSelect.appendChild(defaultOpt);
        districtSelect.disabled = true;
    };

    if (stateSelect && districtSelect) {
        stateSelect.addEventListener("change", () => {
            const selectedState = stateSelect.value;
            const districts = INDIA_DISTRICTS[selectedState];
            districtSelect.replaceChildren();

            if (!districts) {
                resetDistrictSelect();
                return;
            }

            const promptOpt = document.createElement("option");
            promptOpt.value = "";
            promptOpt.textContent = "-- Select District --";
            districtSelect.appendChild(promptOpt);

            districts.forEach((district) => {
                const option = document.createElement("option");
                option.value = district;
                option.textContent = district;
                districtSelect.appendChild(option);
            });

            districtSelect.disabled = false;
        });
    }

    // 4. Relief Request & Volunteer Form Submission + Confirmation Modal
    const requestForm = document.getElementById("relief-request-form");
    const volunteerForm = document.getElementById("volunteer-form");
    const activeForm = requestForm || volunteerForm;
    const modal = document.getElementById("feedback-modal");
    const modalId = document.getElementById("modal-id");
    const modalMessage = document.getElementById("modal-message");
    const modalCloseBtn = document.getElementById("modal-close-btn");
    const formError = document.getElementById("form-error-msg");

    if (activeForm && modal) {
        let lastFocusedElement = null;

        activeForm.addEventListener("submit", (event) => {
            event.preventDefault();

            if (formError) {
                formError.style.display = "none";
                formError.textContent = "";
            }

            if (!activeForm.checkValidity()) {
                if (formError) {
                    formError.textContent = "Please complete all required fields before submitting.";
                    formError.style.display = "block";
                }
                activeForm.reportValidity();
                return;
            }

            if (requestForm) {
                const selectedNeeds = requestForm.querySelectorAll('input[name="needs[]"]:checked');
                if (selectedNeeds.length === 0) {
                    if (formError) {
                        formError.textContent = "Please select at least one needed supply or assistance type.";
                        formError.style.display = "block";
                    }
                    return;
                }
            }

            const randomCode = Math.floor(100000 + Math.random() * 900000);
            const prefix = requestForm ? "RS-REQ" : "RS-VOL";
            if (modalId) {
                modalId.textContent = `${prefix}-${randomCode}`;
            }

            if (modalMessage) {
                if (requestForm && sectorSelect && sectorSelect.selectedIndex > 0) {
                    const sectorLabel = sectorSelect.options[sectorSelect.selectedIndex].text;
                    modalMessage.textContent = `Your request for ${sectorLabel} has been routed to the Disaster Dispatch Center.`;
                } else if (volunteerForm) {
                    const stateLabel = stateSelect && stateSelect.value ? stateSelect.value : "India";
                    const districtLabel = districtSelect && districtSelect.value ? districtSelect.value : "";
                    const locationLabel = districtLabel ? `${districtLabel}, ${stateLabel}` : stateLabel;
                    modalMessage.textContent = `Your registration for ${locationLabel} has been sent to the District Volunteer Coordinator.`;
                }
            }

            lastFocusedElement = document.activeElement;
            modal.classList.add("open");
            activeForm.reset();
            if (volunteerForm) {
                resetDistrictSelect();
            }
            if (modalCloseBtn) {
                modalCloseBtn.focus();
            }
        });

        const closeModal = () => {
            modal.classList.remove("open");
            if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
                lastFocusedElement.focus();
            }
        };

        if (modalCloseBtn) {
            modalCloseBtn.addEventListener("click", closeModal);
        }

        modal.addEventListener("click", (event) => {
            if (event.target === modal) closeModal();
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && modal.classList.contains("open")) {
                closeModal();
            }
        });
    }
    // 5. Resource card actions: show details before opening an external app or page.
    const resourceModal = document.getElementById("resource-modal");
    const resourceModalTitle = document.getElementById("resource-modal-title");
    const resourceModalMessage = document.getElementById("resource-modal-message");
    const resourceModalActions = document.getElementById("resource-modal-actions");
    const resourceModalClose = document.getElementById("resource-modal-close");

    if (resourceModal && resourceModalTitle && resourceModalMessage && resourceModalActions && resourceModalClose) {
        let resourceLastFocus = null;

        const closeResourceModal = () => {
            resourceModal.classList.remove("open");
            resourceModal.hidden = true;
            resourceModalActions.replaceChildren();
            if (resourceLastFocus && typeof resourceLastFocus.focus === "function") {
                resourceLastFocus.focus();
            }
        };

        document.querySelectorAll(".resource-action").forEach((button) => {
            button.addEventListener("click", () => {
                const card = button.closest(".card");
                if (!card) return;

                const action = button.dataset.action;
                const title = card.querySelector("h3")?.textContent.trim() || "Resource";
                const description = card.querySelector("p")?.textContent.trim() || "";
                const details = Array.from(card.querySelectorAll(".meta-list li"))
                    .map((item) => item.textContent.trim())
                    .join(" ");

                resourceLastFocus = button;
                resourceModalTitle.textContent = title;
                let message = `${description} ${details}`.trim();
                let actionLink = null;

                if (action === "call") {
                    resourceModalTitle.textContent = `Contact ${title}`;
                    message = "To contact the Punjab helpline, use the number below. On a computer, your device may ask which calling app to use.";
                    actionLink = { text: "Call Punjab Helpline: 1070", href: "tel:1070" };
                } else if (action === "contact") {
                    resourceModalTitle.textContent = `Contact Desk — ${title}`;
                    message = "Send an email to the ReliefSync contact desk. Your email application will open.";
                    actionLink = { text: "Email dispatch@reliefsync.org", href: "mailto:dispatch@reliefsync.org" };
                } else if (action === "checkin") {
                    resourceModalTitle.textContent = `Check-in — ${title}`;
                    message = "Continue to the relief request page to submit your location and assistance needs. This demo page does not perform a real shelter check-in.";
                    actionLink = { text: "Open Relief Request", href: "relief-request.html" };
                } else if (action === "pickup") {
                    resourceModalTitle.textContent = `Pickup information — ${title}`;
                    message = `${description} ${details} For current availability, contact the Punjab helpline.`;
                    actionLink = { text: "Call Punjab Helpline: 1070", href: "tel:1070" };
                } else if (action === "details") {
                    resourceModalTitle.textContent = `Station details — ${title}`;
                    message = `${description} ${details} For verified updates, contact the Punjab helpline.`;
                    actionLink = { text: "Call Punjab Helpline: 1070", href: "tel:1070" };
                } else if (action === "route") {
                    resourceModalTitle.textContent = `Route information — ${title}`;
                    message = `${description} ${details} For current route conditions, contact the Punjab helpline.`;
                    actionLink = { text: "Call Punjab Helpline: 1070", href: "tel:1070" };
                }

                resourceModalMessage.textContent = message;
                if (actionLink) {
                    const link = document.createElement("a");
                    link.href = actionLink.href;
                    link.textContent = actionLink.text;
                    resourceModalActions.appendChild(link);
                }

                resourceModal.hidden = false;
                resourceModal.classList.add("open");
                resourceModalClose.focus();
            });
        });

        resourceModalClose.addEventListener("click", closeResourceModal);
        resourceModal.addEventListener("click", (event) => {
            if (event.target === resourceModal) closeResourceModal();
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && resourceModal.classList.contains("open")) {
                closeResourceModal();
            }
        });
    }

});
