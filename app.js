// AgriScan Vision / AgriTwin - Navigation, Multilingual & Pan-India State Controller

let currentLang = 'en';
let currentTheme = 'light';
let activeScreen = 'home';
let resourceMap = null;
let resourceCircle = null;
let resourceMarkers = [];
let isModelUnavailable = false;
let currentRadiusKm = 50;

// Pan-India Regional Farming Database
const INDIA_REGIONS = {
  "Punjab": {
    lat: 30.9010, lng: 75.8573,
    districts: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda", "Sangrur", "Firozpur"],
    defaultSoil: "Loam (Alluvial)",
    crops: ["Wheat (PBW 725)", "Basmati Rice (Pusa 1121)", "BT Cotton (RCH 650)", "Maize (PMH 1)", "Mustard", "Sugarcane"],
    kvk: [
      { name: "ICAR Krishi Vigyan Kendra Samrala (PAU Ludhiana)", dist: 14, service: "Crop Disease & Soil Diagnostics", contact: "+91 161 240 1960", lat: 30.840, lng: 76.020, address: "Samrala Road, Ludhiana, Punjab" },
      { name: "ICAR-KVK Bathinda Extension Center", dist: 38, service: "Cotton & Wheat Pest Advisory", contact: "+91 164 221 2345", lat: 30.210, lng: 74.950, address: "Dabwali Road, Bathinda" }
    ],
    transport: [
      { name: "Punjab Kisan Grain Logistics & Truck Hub", dist: 11, service: "10-Ton Grain Transport Fleet", contact: "+91 98142 99001", lat: 30.930, lng: 75.870 }
    ],
    apmc: [
      { name: "Ludhiana Grain APMC Mandi", dist: 8, crop: "Wheat", price: "₹2,275 / qtl", status: "Open Now", lat: 30.915, lng: 75.865 },
      { name: "Bathinda Cotton & Grain Mandi", dist: 18, crop: "BT Cotton", price: "₹7,250 / qtl", status: "Open Now", lat: 30.880, lng: 75.830 }
    ],
    machinery: [
      { name: "Punjab Harvester & Tractor Hub", dist: 5, service: "Combine Harvester & Rotavator", contact: "+91 98140 11223", lat: 30.920, lng: 75.840 }
    ],
    coldStorage: [
      { name: "AgriCold Logistics Ludhiana", dist: 12, capacity: "5,000 MT Cold Storage", contact: "+91 98720 44556", lat: 30.870, lng: 75.880 }
    ],
    services: [
      { name: "PAU Soil & Seed Diagnostic Lab", dist: 6, service: "NPK & Micronutrient Diagnostics", contact: "+91 98150 99887", lat: 30.905, lng: 75.810 }
    ],
    seeds: [
      { name: "Punjab Farmers Certified Seed Depot", dist: 9, service: "Certified Wheat & Basmati Seeds", contact: "+91 98145 66778", lat: 30.890, lng: 75.890 }
    ]
  },
  "Gujarat": {
    lat: 22.3094, lng: 72.1362,
    districts: ["Rajkot", "Anand", "Ahmedabad", "Surat", "Junagadh", "Kheda", "Vadodara", "Jamnagar"],
    defaultSoil: "Black Soil (Regur)",
    crops: ["Groundnut (GG 20)", "BT Cotton (Hybrid 6)", "Wheat", "Sesame", "Mustard", "Castor", "Cumin (Jeera)"],
    kvk: [
      { name: "ICAR-KVK Ambereti (AAU Anand)", dist: 12, service: "Crop Disease & Soil Diagnostics", contact: "+91 2692 261310", lat: 22.320, lng: 72.150, address: "AAU Campus, Anand" },
      { name: "ICAR Krishi Vigyan Kendra Junagadh", dist: 45, service: "Groundnut & Cotton Advisory", contact: "+91 285 267 0140", lat: 21.520, lng: 70.450, address: "JAU Campus, Junagadh" }
    ],
    transport: [
      { name: "Saurashtra Agro Produce Logistics Fleet", dist: 16, service: "Refrigerated & Open Agri Trucks", contact: "+91 98251 88990", lat: 22.290, lng: 72.120 }
    ],
    apmc: [
      { name: "Rajkot APMC Market Yard (Bedi)", dist: 10, crop: "Groundnut", price: "₹6,850 / qtl", status: "Open Now", lat: 22.320, lng: 72.150 },
      { name: "Anand APMC Cotton Mandi", dist: 14, crop: "BT Cotton", price: "₹7,100 / qtl", status: "Open Now", lat: 22.280, lng: 72.110 }
    ],
    machinery: [
      { name: "Saurashtra Tractor Rental & Implements", dist: 7, service: "Drip System & Power Tiller", contact: "+91 98250 33445", lat: 22.330, lng: 72.120 }
    ],
    coldStorage: [
      { name: "Gujarat Krishi Cold Storage Kheda", dist: 15, capacity: "8,000 MT Potato & Produce", contact: "+91 98980 55667", lat: 22.270, lng: 72.160 }
    ],
    services: [
      { name: "Anand Agricultural University Testing", dist: 9, service: "Soil & Water Quality Lab", contact: "+91 98240 77889", lat: 22.310, lng: 72.170 }
    ],
    seeds: [
      { name: "Gujarat State Seeds Corp Depot", dist: 11, service: "Certified Groundnut & Cotton Seeds", contact: "+91 98255 11990", lat: 22.290, lng: 72.140 }
    ]
  },
  "Maharashtra": {
    lat: 19.7515, lng: 75.7139,
    districts: ["Nashik", "Pune", "Nagpur", "Aurangabad", "Solapur", "Kolhapur", "Satara", "Amravati"],
    defaultSoil: "Black Soil (Regur)",
    crops: ["BT Cotton", "Sugarcane (Co 86032)", "Soybean (JS 335)", "Onion (Nashik Red)", "Turmeric", "Paddy/Rice", "Grapes"],
    kvk: [
      { name: "ICAR-KVK Babhaleshwar (Ahmednagar)", dist: 18, service: "Sugarcane & Grape Disease Clinic", contact: "+91 2422 252414", lat: 19.800, lng: 75.740, address: "Babhaleshwar, Ahmednagar" },
      { name: "ICAR Krishi Vigyan Kendra Baramati", dist: 42, service: "Precision Agro & Pest Helpline", contact: "+91 2112 255227", lat: 18.150, lng: 74.580, address: "Sharadanagar, Baramati" }
    ],
    transport: [
      { name: "Maha Express Kisan Transport Syndicate", dist: 14, service: "Cold Chain & Grain Haulage", contact: "+91 98222 44332", lat: 19.740, lng: 75.690 }
    ],
    apmc: [
      { name: "Lasalgaon Onion APMC Mandi", dist: 11, crop: "Onion", price: "₹2,450 / qtl", status: "Open Now", lat: 19.770, lng: 75.730 },
      { name: "Solapur Cotton & Grain APMC", dist: 16, crop: "BT Cotton", price: "₹7,320 / qtl", status: "Open Now", lat: 19.730, lng: 75.690 }
    ],
    machinery: [
      { name: "Maha Agri Machinery Rental Pool", dist: 6, service: "Sugarcane Harvester & Sprayer", contact: "+91 98220 12345", lat: 19.760, lng: 75.680 }
    ],
    coldStorage: [
      { name: "Nashik Grape & Produce Cold Storage", dist: 13, capacity: "6,500 MT Controlled Atmosphere", contact: "+91 98230 67890", lat: 19.720, lng: 75.740 }
    ],
    services: [
      { name: "MPKV Rahuri Soil Advisory Station", dist: 8, service: "Soil Health & Pest Advisory", contact: "+91 98210 54321", lat: 19.780, lng: 75.700 }
    ],
    seeds: [
      { name: "Mahabeej Certified Seed Center", dist: 10, service: "Soybean & Cotton Certified Seeds", contact: "+91 98225 33221", lat: 19.740, lng: 75.720 }
    ]
  },
  "West Bengal": {
    lat: 22.9868, lng: 87.8550,
    districts: ["Burdwan", "Hooghly", "Nadia", "Murshidabad", "Darjeeling", "Malda", "24 Parganas"],
    defaultSoil: "Loam (Alluvial)",
    crops: ["Paddy/Rice (Swarna)", "Jute (TD 5)", "Tea", "Potato (Jyoti)", "Sugarcane", "Mustard", "Vegetables"],
    kvk: [
      { name: "ICAR-KVK Burdwan (BU Campus)", dist: 15, service: "Paddy & Jute Pest Diagnostic Center", contact: "+91 342 265 6271", lat: 23.010, lng: 87.880, address: "Burdwan University, Golapbag" },
      { name: "ICAR Krishi Vigyan Kendra Nimpith", dist: 48, service: "Soil Salinity & Crop Care Desk", contact: "+91 3218 226001", lat: 22.150, lng: 88.420, address: "Nimpith Ashram, South 24 Parganas" }
    ],
    transport: [
      { name: "Bengal Paddy & Potato Truck Carriers", dist: 10, service: "5-15 Ton Agri Carriers", contact: "+91 98302 11445", lat: 22.970, lng: 87.840 }
    ],
    apmc: [
      { name: "Burdwan Rice & Jute Mandi", dist: 9, crop: "Paddy/Rice", price: "₹2,180 / qtl", status: "Open Now", lat: 23.000, lng: 87.870 },
      { name: "Hooghly Potato APMC Yard", dist: 12, crop: "Potato", price: "₹1,420 / qtl", status: "Open Now", lat: 22.960, lng: 87.830 }
    ],
    machinery: [
      { name: "Bengal Paddy Transplanter Services", dist: 4, service: "Rice Transplanter & Tiller", contact: "+91 98300 23456", lat: 22.990, lng: 87.840 }
    ],
    coldStorage: [
      { name: "Burdwan Potato Cold Storage Ltd", dist: 10, capacity: "10,000 MT Capacity", contact: "+91 98310 78901", lat: 22.950, lng: 87.880 }
    ],
    services: [
      { name: "BCKV Mohanpur Soil Diagnostic Lab", dist: 7, service: "Soil & Water Diagnostic Lab", contact: "+91 98320 45678", lat: 22.970, lng: 87.860 }
    ],
    seeds: [
      { name: "West Bengal State Seeds Corp Depot", dist: 8, service: "High Yield Paddy & Mustard Seeds", contact: "+91 98305 66778", lat: 22.980, lng: 87.890 }
    ]
  },
  "Rajasthan": {
    lat: 26.9124, lng: 75.7873,
    districts: ["Jaipur", "Jodhpur", "Bikaner", "Nagaur", "Kota", "Barmer", "Sri Ganganagar", "Udaipur"],
    defaultSoil: "Arid / Desert Soil",
    crops: ["Bajra (Pearl Millet)", "Mustard (Giriraj)", "Moong Pulses", "Wheat", "Cumin (Jeera)", "Guar"],
    kvk: [
      { name: "ICAR-KVK Durgapura (Jaipur)", dist: 11, service: "Arid Soil & Crop Pest Advisory", contact: "+91 141 254 9832", lat: 26.850, lng: 75.790, address: "Durgapura Research Station, Jaipur" },
      { name: "ICAR Krishi Vigyan Kendra Jodhpur", dist: 52, service: "Bajra & Cumin Expert Helpline", contact: "+91 291 274 0534", lat: 26.230, lng: 73.010, address: "CAZRI Campus, Jodhpur" }
    ],
    transport: [
      { name: "Marwar Desert Kisan Grain Transport", dist: 13, service: "Bulk Grain & Spice Logistics", contact: "+91 98291 77665", lat: 26.900, lng: 75.760 }
    ],
    apmc: [
      { name: "Jaipur Grain & Spices APMC Mandi", dist: 7, crop: "Bajra", price: "₹2,350 / qtl", status: "Open Now", lat: 26.930, lng: 75.800 },
      { name: "Nagaur Cumin & Spices Mandi", dist: 22, crop: "Cumin (Jeera)", price: "₹24,500 / qtl", status: "Open Now", lat: 26.880, lng: 75.760 }
    ],
    machinery: [
      { name: "Marwar Desert Tractor & Thresher Rental", dist: 8, service: "Thresher & Solar Pump Sets", contact: "+91 98290 11447", lat: 26.920, lng: 75.750 }
    ],
    coldStorage: [
      { name: "Jaipur Spices & Agro Cold Storage", dist: 14, capacity: "4,000 MT Capacity", contact: "+91 98280 88990", lat: 26.890, lng: 75.810 }
    ],
    services: [
      { name: "CAZRI Arid Research Soil Lab", dist: 11, service: "Drought & Soil Health Advisory", contact: "+91 98270 33221", lat: 26.940, lng: 75.770 }
    ],
    seeds: [
      { name: "RSSC Certified Seeds Depot Jaipur", dist: 10, service: "Drought Resistant Bajra & Moong", contact: "+91 98295 44332", lat: 26.900, lng: 75.790 }
    ]
  },
  "Kerala": {
    lat: 10.8505, lng: 76.2711,
    districts: ["Idukki", "Wayanad", "Kottayam", "Palakkad", "Thrissur", "Ernakulam", "Kollam"],
    defaultSoil: "Laterite Soil",
    crops: ["Black Pepper", "Cardamom", "Natural Rubber", "Coconut", "Coffee (Robusta)", "Paddy/Rice", "Tea"],
    kvk: [
      { name: "ICAR-KVK Ambalavayal (Wayanad)", dist: 16, service: "Spices & Plantation Disease Desk", contact: "+91 4936 260401", lat: 11.620, lng: 76.210, address: "Ambalavayal, Wayanad" },
      { name: "ICAR Krishi Vigyan Kendra Cardamom Center", dist: 35, service: "Pepper & Cardamom Advisory", contact: "+91 4868 272234", lat: 9.850, lng: 77.100, address: "Santhanpara, Idukki" }
    ],
    transport: [
      { name: "Kerala Plantation Logistics & Freight", dist: 12, service: "Spice & Rubber Transporters", contact: "+91 98471 33221", lat: 10.840, lng: 76.250 }
    ],
    apmc: [
      { name: "Idukki Spices APMC Market", dist: 8, crop: "Black Pepper", price: "₹560 / kg", status: "Open Now", lat: 10.870, lng: 76.290 },
      { name: "Kottayam Rubber & Produce Market", dist: 13, crop: "Rubber RSS4", price: "₹182 / kg", status: "Open Now", lat: 10.830, lng: 76.250 }
    ],
    machinery: [
      { name: "Kerala Plantation Machinery Pool", dist: 5, service: "Brush Cutter & Coconut Climber", contact: "+91 98470 55667", lat: 10.860, lng: 76.240 }
    ],
    coldStorage: [
      { name: "Spice Park Cold Storage Idukki", dist: 9, capacity: "2,500 MT Spices Storage", contact: "+91 98460 11223", lat: 10.820, lng: 76.280 }
    ],
    services: [
      { name: "KAU Spices & Soil Diagnostic Lab", dist: 6, service: "Soil Acid pH Correction Lab", contact: "+91 98450 77889", lat: 10.880, lng: 76.260 }
    ],
    seeds: [
      { name: "Kerala Agro Seeds & Saplings Center", dist: 7, service: "High Yield Pepper & Coconut Hybrid", contact: "+91 98475 22110", lat: 10.840, lng: 76.300 }
    ]
  },
  "Karnataka": {
    lat: 15.3173, lng: 75.7139,
    districts: ["Belagavi", "Chikmagalur", "Mysuru", "Davangere", "Shimoga", "Tumakuru", "Haveri"],
    defaultSoil: "Red & Yellow Soil",
    crops: ["Arabica Coffee", "Arecanut", "Maize", "BT Cotton", "Sugarcane", "Paddy/Rice", "Spices"],
    kvk: [
      { name: "ICAR-KVK Dharwad (UAS Campus)", dist: 14, service: "Soil Micronutrients & Crop Care", contact: "+91 836 244 4250", lat: 15.480, lng: 75.010, address: "UAS Campus, Dharwad" },
      { name: "ICAR Krishi Vigyan Kendra Shimoga", dist: 46, service: "Arecanut & Coffee Pest Helpline", contact: "+91 8182 267332", lat: 13.930, lng: 75.570, address: "Navule, Shimoga" }
    ],
    transport: [
      { name: "Karnataka Ryot Haulage & Transport Pool", dist: 15, service: "10-Ton Grain & Produce Trucks", contact: "+91 98442 55667", lat: 15.300, lng: 75.700 }
    ],
    apmc: [
      { name: "Davangere Grain APMC Mandi", dist: 11, crop: "Maize", price: "₹2,150 / qtl", status: "Open Now", lat: 15.330, lng: 75.730 },
      { name: "Chikmagalur Coffee Auction Yard", dist: 15, crop: "Coffee", price: "₹210 / kg", status: "Open Now", lat: 15.290, lng: 75.690 }
    ],
    machinery: [
      { name: "Karnataka Ryot Machinery Center", dist: 6, service: "Arecanut Harvester & Sprayer", contact: "+91 98440 99887", lat: 15.320, lng: 75.680 }
    ],
    coldStorage: [
      { name: "Malnad Cold Logistics Davangere", dist: 12, capacity: "4,500 MT Capacity", contact: "+91 98450 22334", lat: 15.280, lng: 75.740 }
    ],
    services: [
      { name: "UAS Dharwad Soil Diagnostic Center", dist: 8, service: "Soil Micronutrient & Testing", contact: "+91 98430 44556", lat: 15.340, lng: 75.700 }
    ],
    seeds: [
      { name: "KSSC Certified Seed Depot Belagavi", dist: 9, service: "Hybrid Maize & Paddy Seeds", contact: "+91 98445 77665", lat: 15.300, lng: 75.720 }
    ]
  },
  "Uttar Pradesh": {
    lat: 26.8467, lng: 80.9462,
    districts: ["Lakhimpur Kheri", "Muzaffarnagar", "Meerut", "Varanasi", "Gorakhpur", "Agra", "Bareilly"],
    defaultSoil: "Loam (Alluvial)",
    crops: ["Sugarcane (Co 0238)", "Wheat (HD 2967)", "Paddy/Rice", "Potato", "Mango (Dasheri)", "Mustard", "Pulses"],
    kvk: [
      { name: "ICAR-KVK Lucknow (IISR Campus)", dist: 12, service: "Sugarcane & Wheat Pest Clinic", contact: "+91 522 248 0726", lat: 26.880, lng: 80.960, address: "IISR Campus, Dilkusha, Lucknow" },
      { name: "ICAR Krishi Vigyan Kendra Muzaffarnagar", dist: 40, service: "Crop Disease & Soil Health Desk", contact: "+91 131 262 0451", lat: 29.470, lng: 77.700, address: "Baghra, Muzaffarnagar" }
    ],
    transport: [
      { name: "UP Kisan Transport Fleet Lucknow", dist: 9, service: "Sugarcane Loader & Potato Trucks", contact: "+91 98391 77889", lat: 26.830, lng: 80.920 }
    ],
    apmc: [
      { name: "Muzaffarnagar Sugarcane Mandi", dist: 9, crop: "Sugarcane", price: "₹385 / qtl", status: "Open Now", lat: 26.860, lng: 80.960 },
      { name: "Agra Potato APMC Yard", dist: 14, crop: "Potato", price: "₹1,380 / qtl", status: "Open Now", lat: 26.820, lng: 80.920 }
    ],
    machinery: [
      { name: "UP Sugarcane Harvester Rental Pool", dist: 5, service: "Sugarcane Loader & Tractor", contact: "+91 98390 12345", lat: 26.850, lng: 80.910 }
    ],
    coldStorage: [
      { name: "Agra Potato Super Cold Storage", dist: 11, capacity: "12,000 MT Cold Storage", contact: "+91 98380 67890", lat: 26.810, lng: 80.970 }
    ],
    services: [
      { name: "IISR Lucknow Sugarcane Research Lab", dist: 7, service: "Soil & Crop Health Diagnostic Lab", contact: "+91 98370 54321", lat: 26.870, lng: 80.930 }
    ],
    seeds: [
      { name: "UP Beej Nigam Seed Center", dist: 8, service: "Certified Wheat & Sugarcane Sets", contact: "+91 98395 11223", lat: 26.830, lng: 80.950 }
    ]
  },
  "Tamil Nadu": {
    lat: 11.1271, lng: 78.6569,
    districts: ["Coimbatore", "Thanjavur", "Madurai", "Salem", "Erode", "Dharmapuri", "Tiruchirappalli"],
    defaultSoil: "Red & Yellow Soil",
    crops: ["Paddy/Rice (ADT 43)", "Sugarcane", "Groundnut", "Coconut", "Turmeric", "Banana", "BT Cotton"],
    kvk: [
      { name: "ICAR-KVK Coimbatore (TNAU Campus)", dist: 11, service: "Delta Paddy & Cotton Advisory", contact: "+91 422 661 1205", lat: 11.000, lng: 76.930, address: "TNAU Campus, Coimbatore" },
      { name: "ICAR Krishi Vigyan Kendra Thanjavur", dist: 38, service: "Paddy Blast & Pest Expert Clinic", contact: "+91 4362 226733", lat: 10.780, lng: 79.130, address: "Needamangalam, Thanjavur" }
    ],
    transport: [
      { name: "TN Delta Farmers Express Truck Freight", dist: 12, service: "Agri Produce Cold & Dry Fleet", contact: "+91 98421 99887", lat: 11.110, lng: 78.640 }
    ],
    apmc: [
      { name: "Thanjavur Delta Paddy Mandi", dist: 8, crop: "Paddy/Rice", price: "₹2,220 / qtl", status: "Open Now", lat: 11.140, lng: 78.670 },
      { name: "Erode Turmeric APMC Market", dist: 13, crop: "Turmeric", price: "₹14,500 / qtl", status: "Open Now", lat: 11.100, lng: 78.630 }
    ],
    machinery: [
      { name: "TN Farmer Power Tiller Rental", dist: 6, service: "Paddy Harvester & Drip Irrigation", contact: "+91 98420 88776", lat: 11.130, lng: 78.620 }
    ],
    coldStorage: [
      { name: "Kongu Cold Storage & Logistics", dist: 10, capacity: "5,500 MT Capacity", contact: "+91 98430 33445", lat: 11.090, lng: 78.680 }
    ],
    services: [
      { name: "TNAU Coimbatore Soil Testing Station", dist: 7, service: "Soil Fertility & Bio-fertilizer Testing", contact: "+91 98410 22110", lat: 11.150, lng: 78.640 }
    ],
    seeds: [
      { name: "TNSDA Certified Seeds Center", dist: 9, service: "ADT Paddy & Groundnut Seeds", contact: "+91 98425 44332", lat: 11.110, lng: 78.660 }
    ]
  },
  "Andhra Pradesh": {
    lat: 15.9129, lng: 79.7400,
    districts: ["Guntur", "Krishna", "West Godavari", "Kurnool", "Anantapur", "Prakasam", "Visakhapatnam"],
    defaultSoil: "Red & Yellow Soil",
    crops: ["Red Chillies (Teja)", "Paddy/Rice (BPT 5204)", "BT Cotton", "Maize", "Groundnut", "Tobacco", "Sugarcane"],
    kvk: [
      { name: "ICAR-KVK Guntur (ANGRAU Campus)", dist: 13, service: "Chilli & Cotton Pest Diagnostic Desk", contact: "+91 863 234 7200", lat: 16.290, lng: 80.440, address: "Lam, Guntur" },
      { name: "ICAR Krishi Vigyan Kendra Anantapur", dist: 44, service: "Groundnut & Dryland Farming Helpline", contact: "+91 8554 274321", lat: 14.680, lng: 77.600, address: "Reddipalli, Anantapur" }
    ],
    transport: [
      { name: "AP Rythu Express Transport Logistics", dist: 10, service: "Chilli & Grain Trucking Services", contact: "+91 98481 66778", lat: 15.910, lng: 79.720 }
    ],
    apmc: [
      { name: "Guntur Mirchi (Chilli) APMC Yard", dist: 6, crop: "Red Chillies", price: "₹18,500 / qtl", status: "Open Now", lat: 15.930, lng: 79.760 },
      { name: "Kurnool Cotton & Grain Mandi", dist: 16, crop: "BT Cotton", price: "₹7,280 / qtl", status: "Open Now", lat: 15.890, lng: 79.710 }
    ],
    machinery: [
      { name: "AP Rythu Machinery Hub", dist: 5, service: "Chilli Dryer & Drip Machinery", contact: "+91 98480 11223", lat: 15.920, lng: 79.700 }
    ],
    coldStorage: [
      { name: "Guntur Mirchi Cold Storage Ltd", dist: 8, capacity: "15,000 MT Cold Storage", contact: "+91 98490 44556", lat: 15.880, lng: 79.770 }
    ],
    services: [
      { name: "ANGRAU Soil Diagnostic Laboratory", dist: 6, service: "Soil Health & Pest Advisory Lab", contact: "+91 98400 99887", lat: 15.940, lng: 79.730 }
    ],
    seeds: [
      { name: "AP Seeds Corp Center Guntur", dist: 7, service: "BPT Rice & Chilli Certified Seeds", contact: "+91 98485 33445", lat: 15.900, lng: 79.750 }
    ]
  }
};

function handleHashNavigation() {
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  const validScreens = ['home', 'digitalTwin', 'cropHealth', 'planner', 'resources', 'profile', 'settings', 'notifications', 'community'];
  if (hash && validScreens.includes(hash)) {
    switchScreen(hash);
  }
}
window.addEventListener('hashchange', handleHashNavigation);

/**
 * Application Loading / Splash Screen Controller
 */
function initAppLoadingScreen() {
  const splash = document.getElementById('appSplashScreen');
  if (!splash) return;

  // Gracefully fade out & dismiss after splash animation display
  setTimeout(() => {
    dismissAppLoadingScreen();
  }, 1800);

  // Safety fallback
  setTimeout(() => {
    dismissAppLoadingScreen();
  }, 3500);
}

function dismissAppLoadingScreen() {
  const splash = document.getElementById('appSplashScreen');
  if (splash && splash.classList && !splash.classList.contains('splash-hidden')) {
    splash.classList.add('splash-hidden');
    setTimeout(() => {
      splash.style.display = 'none';
    }, 600);
  }
}

window.dismissAppLoadingScreen = dismissAppLoadingScreen;
window.initAppLoadingScreen    = initAppLoadingScreen;

// Start splash sequence as early as possible
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAppLoadingScreen);
  } else {
    initAppLoadingScreen();
  }
}

/**
 * Bilingual Farmer Greeting Generator
 */
function getFarmerGreeting(name = 'Arsh') {
  const greetings = {
    en: 'Namaste',
    hi: 'नमस्ते',
    pa: 'ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ',
    gu: 'નમસ્તે',
    mr: 'नमस्कार',
    ta: 'வணக்கம்',
    te: 'నమస్కారం',
    kn: 'ನಮಸ್ಕಾರ',
    bn: 'নমস্কার'
  };
  const prefix = greetings[currentLang] || 'Namaste';
  return `${prefix}, ${name}`;
}

/**
 * Format Farmer Location Nicely
 */
function formatFarmerLocation(profile, isShort = false) {
  if (!profile) return 'Punjab';
  const district = profile.district || 'Ludhiana';
  const state = profile.state || 'Punjab';
  const village = profile.village && profile.village !== 'Sector 4' && profile.village !== 'Current Farm' ? profile.village : '';
  
  if (isShort) {
    return village ? `${village}, ${district}` : `${district}, ${state}`;
  }
  return village ? `${village}, ${district} (${state})` : `${district}, ${state}`;
}

document.addEventListener('DOMContentLoaded', async () => {
  // Initialize multilingual translation state from localStorage
  const savedLang = localStorage.getItem('agriTwin_lang') || 'en';
  if (savedLang && window.translations && window.translations[savedLang]) {
    currentLang = savedLang;
  }
  document.documentElement.lang = currentLang;
  updateTranslations();

  const settingsLangSelect = document.getElementById('settingsLangSelect');
  if (settingsLangSelect) settingsLangSelect.value = currentLang;
  const langSelect = document.getElementById('langSelect');
  if (langSelect) langSelect.value = currentLang;

  initClock();
  populateLocationModalDropdowns();
  
  // Initialize Supabase Authentication & Session
  await initAuthSystem();
  await syncDataFromStore();
  initAppStoreAndRiskEngine();
  
  // Render home dashboard after data is loaded
  if (window.renderHomeDashboard) {
    window.renderHomeDashboard();
  }

  // Auto-restore / refresh Live GPS if enabled or permission already granted
  const wasLiveGps = localStorage.getItem('agritwin_live_gps_enabled') === 'true';
  const curProf = window.agriTwinDb ? window.agriTwinDb.data.profile : null;
  const isLiveActive = curProf && curProf.isLiveLocation;

  if (navigator.permissions && navigator.permissions.query) {
    navigator.permissions.query({ name: 'geolocation' }).then(res => {
      if (res.state === 'granted' || wasLiveGps || isLiveActive) {
        useCurrentGpsLocation(true); // silent background update
      }
    }).catch(() => {
      if (wasLiveGps || isLiveActive) useCurrentGpsLocation(true);
    });
  } else if (wasLiveGps || isLiveActive) {
    useCurrentGpsLocation(true);
  }

  // Handle direct navigation via URL hash (e.g. #resources)
  if (window.location.hash) {
    setTimeout(handleHashNavigation, 80);
  }
});

// Sync Store / Supabase Profile & Twin
async function syncDataFromStore() {
  if (window.agriTwinDb) {
    const profile = await window.agriTwinDb.getProfile();

    const nameEl = document.getElementById('homeFarmerName');
    const idEl = document.getElementById('homeFarmerId');
    const settingsName = document.getElementById('settingsFarmerName');
    const settingsId = document.getElementById('settingsFarmerId');
    const profDisplayName = document.getElementById('profileDisplayName');
    const profHeaderName = document.getElementById('profileHeaderName');
    const profHeaderSub = document.getElementById('profileHeaderSub');
    const drawerFarmerName = document.getElementById('drawerFarmerName');
    const headerLoc = document.getElementById('headerLocText');
    const homeLocSub = document.getElementById('homeLocSubText');
    const settingsLocSub = document.getElementById('settingsLocSub');
    const settingsSoilVal = document.getElementById('settingsSoilVal');
    const profLoc = document.getElementById('profLocation');
    const paramSoil = document.getElementById('paramSoil');
    const paramCrop = document.getElementById('paramCrop');

    const profPhone = document.getElementById('profPhone');
    const profEmail = document.getElementById('profEmail');
    const profVillage = document.getElementById('profVillage');
    const profDistrict = document.getElementById('profDistrict');
    const profState = document.getElementById('profState');

    const profStatArea = document.getElementById('profStatArea');
    const profStatCrop = document.getElementById('profStatCrop');
    const profStatStage = document.getElementById('profStatStage');

    // Enforce respectful bilingual greeting with farmer name
    if (nameEl) nameEl.innerText = getFarmerGreeting(profile.name || 'Arsh');
    if (idEl) idEl.innerText = `ID: ${profile.id || '#AG-88291'}`;
    if (settingsName) settingsName.innerText = profile.name || 'Arsh';
    if (settingsId) settingsId.innerText = `ID: ${profile.id || '#AG-88291'}`;
    if (profDisplayName) profDisplayName.innerText = profile.name || 'Arsh';
    if (profHeaderName) profHeaderName.innerText = profile.name || 'Arsh';
    if (drawerFarmerName) drawerFarmerName.innerText = profile.name || 'Arsh';

    // Synchronize all farmer avatars across all views
    updateAllFarmerAvatars(profile.avatarUrl);

    const locationStr = formatFarmerLocation(profile);
    const shortLocationStr = formatFarmerLocation(profile, true);

    // Update Home Screen location chip immediately on store sync
    const homeFarmerLoc = document.getElementById('homeFarmerLocation');
    if (homeFarmerLoc) {
      if (profile.isLiveLocation) {
        homeFarmerLoc.innerHTML = `<span style="display:inline-flex; align-items:center; gap:5px;"><span class="res-pulse-dot" style="display:inline-block; width:7px; height:7px; background:#10b981; border-radius:50%;"></span> ${shortLocationStr}</span>`;
      } else {
        homeFarmerLoc.innerText = shortLocationStr;
      }
    }

    if (profHeaderSub) profHeaderSub.innerText = locationStr;
    if (headerLoc) headerLoc.innerText = locationStr;
    if (homeLocSub) homeLocSub.innerText = `${locationStr} • Active Zone`;
    if (settingsLocSub) settingsLocSub.innerText = `${locationStr} • Active Zone`;
    const settingsLogoutSub = document.getElementById('settingsLogoutSub');
    if (settingsLogoutSub) {
      settingsLogoutSub.innerText = profile && profile.name ? `Sign out safely from ${profile.name} (${profile.email || profile.id})` : 'Sign out safely from your account';
    }
    if (settingsSoilVal) settingsSoilVal.innerText = profile.soilType || 'Loam (Alluvial)';
    if (profLoc) profLoc.innerText = `Location: ${locationStr} • Soil: ${profile.soilType || 'Loam (Alluvial)'} • pH: ${profile.soilPh || 6.8}`;

    // Update Farm Resources location card
    const resLocText = document.getElementById('resLocationText');
    const resLocCoords = document.getElementById('resLocationCoords');
    const weatherModalLoc = document.getElementById('weatherModalLoc');
    if (resLocText) {
      if (profile.isLiveLocation) {
        resLocText.innerHTML = `${profile.district || 'Current Farm'}, ${profile.state || 'India'} <span class="badge badge-success ms-1" style="font-size:0.68rem;">LIVE</span>`;
      } else {
        resLocText.innerText = `${profile.district || 'Ludhiana'}, ${profile.state || 'Punjab'}`;
      }
    }
    if (resLocCoords && profile.lat && profile.lng) {
      resLocCoords.innerHTML = `<i class="fa-solid fa-compass me-1"></i>${Number(profile.lat).toFixed(4)}° N, ${Number(profile.lng).toFixed(4)}° E`;
    }
    if (weatherModalLoc) weatherModalLoc.innerText = `${locationStr} • Active Zone`;

    if (profPhone) profPhone.innerText = profile.mobile || '+91 98765 43210';
    if (profEmail) profEmail.innerText = profile.email || 'arsh.punjab@agriscan.in';
    if (profVillage) profVillage.innerText = profile.village || 'Sector 4';
    if (profDistrict) profDistrict.innerText = profile.district || 'Ludhiana';
    if (profState) profState.innerText = profile.state || 'Punjab';

    if (profStatArea) profStatArea.innerText = `${profile.farmArea || '4.5'} Acres`;
    if (profStatCrop) profStatCrop.innerText = profile.crop || 'BT Cotton';
    if (profStatStage) profStatStage.innerText = profile.cropStage || 'Flowering (Day 62)';

    if (paramSoil && profile.soilType) paramSoil.value = profile.soilType;
    if (paramCrop && profile.crop) paramCrop.value = profile.crop;

    // Sync to AppState reactive store so weather and risk engines use the real location
    if (window.AppState) {
      const curAppState = window.AppState.getState();
      window.AppState.updateState({
        farmerProfile: {
          ...curAppState.farmerProfile,
          name: profile.name || 'Arsh',
          state: profile.state || 'Punjab',
          district: profile.district || 'Ludhiana',
          village: profile.village || 'Sector 4',
          soilType: profile.soilType || 'Loam (Alluvial)',
          crop: profile.crop || 'Wheat',
          lat: profile.lat || 30.9010,
          lng: profile.lng || 75.8573,
          isLiveLocation: !!profile.isLiveLocation
        }
      });
    }

    renderApmcPrices(profile.state || 'Punjab');
    renderResourceCardsList(profile.state || 'Punjab');
  }
}

function initClock() {
  const updateTime = () => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const clockEl = document.getElementById('liveClock');
    if (clockEl) clockEl.innerText = timeStr;
  };
  updateTime();
  setInterval(updateTime, 10000);
}

function changeLanguage(lang, silent = false) {
  if (window.translations && window.translations[lang]) {
    currentLang = lang;
    localStorage.setItem('agriTwin_lang', lang);
    document.documentElement.lang = lang;

    const langSelect = document.getElementById('langSelect');
    const settingsLangSelect = document.getElementById('settingsLangSelect');
    if (langSelect) langSelect.value = lang;
    if (settingsLangSelect) settingsLangSelect.value = lang;

    if (window.AppState && window.AppState.getState().lang !== lang) {
      window.AppState.updateState({ lang }, false);
    }

    updateTranslations();

    // Trigger reactive UI re-renders for components with dynamic content
    if (window.renderHomeDashboard) window.renderHomeDashboard();
    if (window.renderHomeCriticalTasks) window.renderHomeCriticalTasks();
    if (window.renderDigitalTwinDashboard) window.renderDigitalTwinDashboard();
    if (window.renderPlannerTasks) window.renderPlannerTasks();
    if (window.renderPlannerCropCalendar) window.renderPlannerCropCalendar();
    if (window.renderApmcPrices) {
      const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : {};
      window.renderApmcPrices(profile.state || 'Punjab');
    }
    if (window.renderResourceCardsList) window.renderResourceCardsList();
    if (window.renderScanHistoryUI) window.renderScanHistoryUI();
    if (window.renderCropHealthTimelineUI) window.renderCropHealthTimelineUI();
    if (window.renderCommunityOutbreaksUI) window.renderCommunityOutbreaksUI();
    if (window.selectFieldSensor && window.activeFieldSensor) {
      window.selectFieldSensor(window.activeFieldSensor, false);
    }

    if (!silent && window.showToast) {
      window.showToast(window.t('langChangedToast', 'Language updated successfully'), 'success');
    }
  }
}

function updateTranslations() {
  const dict = (window.translations && window.translations[currentLang]) ? window.translations[currentLang] : (window.translations ? window.translations.en : {});
  if (!dict) return;

  document.documentElement.lang = currentLang;

  // 1. Text content via [data-i18n]
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const transText = dict[key] || (window.translations.en && window.translations.en[key]);
    if (!transText) return;

    if (el.tagName === 'INPUT' && (el.type === 'text' || el.type === 'search' || el.type === 'email' || el.type === 'password')) {
      el.placeholder = transText;
    } else {
      const icon = el.querySelector('i');
      if (icon) {
        // If element contains an icon, preserve it and update text node
        let textFound = false;
        for (let i = 0; i < el.childNodes.length; i++) {
          const node = el.childNodes[i];
          if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim().length > 0) {
            node.nodeValue = ' ' + transText.trim();
            textFound = true;
            break;
          }
        }
        if (!textFound) {
          el.innerHTML = icon.outerHTML + ' ' + transText;
        }
      } else {
        el.innerText = transText;
      }
    }
  });

  // 2. Placeholders via [data-i18n-placeholder]
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    const transText = dict[key] || (window.translations.en && window.translations.en[key]);
    if (transText) {
      el.placeholder = transText;
    }
  });

  // 3. Tooltips via [data-i18n-title]
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    const transText = dict[key] || (window.translations.en && window.translations.en[key]);
    if (transText) {
      el.title = transText;
    }
  });

  // 4. Accessibility via [data-i18n-aria]
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    const transText = dict[key] || (window.translations.en && window.translations.en[key]);
    if (transText) {
      el.setAttribute('aria-label', transText);
    }
  });

  // 5. Update farmer greeting respectfully
  const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : null;
  const nameEl = document.getElementById('homeFarmerName');
  if (nameEl) {
    nameEl.innerText = getFarmerGreeting(profile ? profile.name : 'Arsh');
  }
}

function toggleTheme() {
  currentTheme = currentTheme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', currentTheme);
  const themeIcon = document.getElementById('themeIcon');
  if (themeIcon) {
    themeIcon.className = currentTheme === 'light' ? 'fa-solid fa-circle-half-stroke' : 'fa-solid fa-sun';
  }
}

// Global Screen Switcher
function switchScreen(screenId, subTabId = null) {
  if (screenId === 'marketMatching') screenId = 'market';
  if (screenId === 'fields') screenId = 'digitalTwin';
  if (screenId === 'help') {
    alert('Help & Support: 24x7 Farmer Helpline 1800-AGRI-TWIN');
    return;
  }

  activeScreen = screenId;

  // Stop live camera if navigating away from Crop Health
  if (screenId !== 'cropHealth' && typeof window.stopScannerCamera === 'function') {
    window.stopScannerCamera();
  }
  
  document.querySelectorAll('.screen-view').forEach(s => {
    s.style.display = 'none';
    s.classList.remove('active');
  });

  const target = document.getElementById(`screen-${screenId}`);
  if (target) {
    target.style.display = 'block';
    target.classList.add('active');
  }

  document.querySelectorAll('.bottom-nav .nav-item').forEach(nav => nav.classList.remove('active'));
  const activeNav = document.getElementById(`nav-${screenId}`);
  if (activeNav) activeNav.classList.add('active');

  const headerProfBtn = document.getElementById('headerProfileBtn');
  if (headerProfBtn) {
    if (screenId === 'profile') {
      headerProfBtn.classList.add('active');
    } else {
      headerProfBtn.classList.remove('active');
    }
  }

  const content = document.getElementById('mainContent');
  if (content) content.scrollTop = 0;

  if (screenId === 'resources') {
    setTimeout(initResourceMap, 100);
    updateResLocationCard();
    const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : {};
    renderApmcPrices(profile.state || 'Punjab');
    renderResourceCardsList();
  }
  if (screenId === 'digitalTwin' && window.renderDigitalTwinDashboard) {
    window.renderDigitalTwinDashboard();
  }
  if (screenId === 'planner' && window.renderPlannerTasks) {
    window.renderPlannerTasks();
    if (window.renderPlannerCropCalendar) window.renderPlannerCropCalendar();
  }
  if (screenId === 'home' && window.renderHomeCriticalTasks) {
    window.renderHomeCriticalTasks();
  }
  if (screenId === 'home' && window.renderHomeDashboard) {
    window.renderHomeDashboard();
  }
  if (screenId === 'settings' || screenId === 'profile') {
    const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : {};
    updateAllFarmerAvatars(profile.avatarUrl);
  }

  updateCropHealthAlertBadge();

  if (subTabId) {
    if (screenId === 'cropHealth') {
      if (subTabId === 'scanner')          { switchCropHealthTab('scanner'); }
      else if (subTabId === 'pest')        { switchCropHealthTab('pest'); }
      else if (subTabId === 'scanHistory') { switchCropHealthTab('history'); }
      else if (subTabId === 'healthHistory' || subTabId === 'outbreak') { switchCropHealthTab('outbreak'); }
    } else if (screenId === 'digitalTwin') {
      const subTabs = document.querySelectorAll('#screen-digitalTwin .sub-tab');
      if (subTabId === 'soilDiag') switchSubTab('digitalTwin', 'soilDiag', subTabs[1]);
      if (subTabId === 'waterIntel') switchSubTab('digitalTwin', 'waterIntel', subTabs[2]);
    } else if (screenId === 'planner') {
      const subTabs = document.querySelectorAll('#screen-planner .sub-tab');
      if (subTabId === 'todayTasks') switchSubTab('planner', 'todayTasks', subTabs[0]);
    } else if (screenId === 'resources') {
      filterResourceCategory(subTabId);
    }
  }
}

function updateCropHealthAlertBadge() {
  const badge = document.getElementById('cropHealthBadge');
  if (!badge) return;

  const store = window.agriTwinDb ? window.agriTwinDb.data : null;
  let hasAlert = false;

  if (store) {
    if (store.scanHistory && store.scanHistory.some(item => item.severity === 'Critical' || item.severity === 'High')) {
      hasAlert = true;
    }
    if (store.tasks && store.tasks.some(t => (t.priority === 'High' || t.priority === 'Warning') && t.status === 'pending')) {
      hasAlert = true;
    }
  }

  badge.style.display = hasAlert ? 'block' : 'none';
}

const DEFAULT_FARMER_AVATAR = 'https://images.unsplash.com/photo-1595273670150-bd0c3c392e46?auto=format&fit=crop&w=200&q=80';
let selectedProfilePhoto = null;

/**
 * Synchronize all Farmer Profile Avatar elements throughout the application
 * @param {string} avatarUrl 
 */
function updateAllFarmerAvatars(avatarUrl) {
  const url = avatarUrl || DEFAULT_FARMER_AVATAR;

  // 1. Profile screen large avatar
  const largeAvatar = document.getElementById('profileLargeAvatar');
  if (largeAvatar) largeAvatar.src = url;

  // 2. Home screen greeting avatar
  const homeAvatar = document.getElementById('homeFarmerAvatar');
  if (homeAvatar) homeAvatar.src = url;

  // 3. Settings hero card avatar & any other .farmer-avatar
  document.querySelectorAll('.farmer-avatar').forEach(img => {
    img.src = url;
  });

  // 4. Bottom navigation avatar
  document.querySelectorAll('.nav-avatar-img').forEach(img => {
    img.src = url;
  });

  // 5. Side drawer avatar
  const drawerImg = document.querySelector('#hamburgerDrawer .drawer-header img');
  if (drawerImg) drawerImg.src = url;

  // 6. Settings profile photo card current photo
  const settingsCurrent = document.getElementById('settingsCurrentPhotoImg');
  if (settingsCurrent) settingsCurrent.src = url;

  // 7. Settings choose button text
  const chooseBtnText = document.getElementById('settingsChoosePhotoText');
  if (chooseBtnText) {
    chooseBtnText.innerText = (avatarUrl && avatarUrl !== DEFAULT_FARMER_AVATAR) ? 'Change Photo' : 'Upload Photo';
  }

  // 8. Edit profile modal preview
  const editPreview = document.getElementById('editAvatarPreview');
  if (editPreview) editPreview.src = url;
}

/**
 * Open the Edit Profile Modal
 */
function openEditProfileModal() {
  const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : {};
  const nameEl = document.getElementById('editProfileName');
  const phoneEl = document.getElementById('editProfilePhone');
  const emailEl = document.getElementById('editProfileEmail');
  const villageEl = document.getElementById('editProfileVillage');
  const districtEl = document.getElementById('editProfileDistrict');
  const stateEl = document.getElementById('editProfileState');
  const avatarImg = document.getElementById('editAvatarPreview');

  if (nameEl) nameEl.value = profile.name || 'Arsh';
  if (phoneEl) phoneEl.value = profile.mobile || '+91 98765 43210';
  if (emailEl) emailEl.value = profile.email || 'arsh.punjab@agriscan.in';
  if (villageEl) villageEl.value = profile.village || 'Sector 4';
  if (districtEl) districtEl.value = profile.district || 'Ludhiana';
  if (stateEl) stateEl.value = profile.state || 'Punjab';
  if (avatarImg) avatarImg.src = profile.avatarUrl || DEFAULT_FARMER_AVATAR;

  const modal = document.getElementById('editProfileModal');
  if (modal) modal.classList.add('active');
}

/**
 * Save Farmer Profile Edits
 */
async function saveFarmerProfileEdit() {
  const name = document.getElementById('editProfileName').value;
  const mobile = document.getElementById('editProfilePhone').value;
  const email = document.getElementById('editProfileEmail').value;
  const villageEl = document.getElementById('editProfileVillage');
  const districtEl = document.getElementById('editProfileDistrict');
  const stateEl = document.getElementById('editProfileState');
  const avatarImg = document.getElementById('editAvatarPreview');
  const avatarUrl = avatarImg ? avatarImg.src : null;

  if (window.agriTwinDb) {
    const updateObj = { name, mobile, email };
    if (villageEl) updateObj.village = villageEl.value;
    if (districtEl) updateObj.district = districtEl.value;
    if (stateEl) updateObj.state = stateEl.value;
    if (avatarUrl && avatarUrl !== DEFAULT_FARMER_AVATAR) updateObj.avatarUrl = avatarUrl;
    await window.agriTwinDb.updateProfile(updateObj);
    await syncDataFromStore();
    if (avatarUrl) updateAllFarmerAvatars(avatarUrl);
  }

  if (window.closeModal) window.closeModal('editProfileModal');
  if (window.showToast) window.showToast("Farmer profile updated & synchronized!", "success", 2500);
}

/**
 * Trigger device file picker for Settings Profile Photo
 */
function triggerSettingsPhotoUpload() {
  const fileInput = document.getElementById('settingsPhotoFileInput');
  if (fileInput) {
    fileInput.value = '';
    fileInput.click();
  }
}

/**
 * Handle file selection in Settings Profile Photo card
 */
function handleSettingsPhotoSelect(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;

  const previewSection = document.getElementById('settingsPhotoPreviewSection');
  const previewImg = document.getElementById('settingsPhotoPreviewImg');
  const fileNameEl = document.getElementById('settingsPhotoFileName');
  const alertEl = document.getElementById('settingsPhotoAlert');
  const saveBtn = document.getElementById('settingsSavePhotoBtn');

  // Validate format: JPG, JPEG, PNG, WEBP
  const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
  if (!allowedTypes.includes(file.type.toLowerCase())) {
    if (window.showToast) {
      window.showToast('Invalid file format. Please choose a JPG, PNG, or WEBP photo.', 'error', 3500);
    }
    if (previewSection && alertEl) {
      previewSection.style.display = 'block';
      if (previewImg) previewImg.src = '';
      alertEl.style.display = 'block';
      alertEl.style.background = '#fef2f2';
      alertEl.style.color = '#b91c1c';
      alertEl.style.border = '1px solid #fecaca';
      alertEl.innerHTML = '<i class="fa-solid fa-triangle-exclamation me-1"></i> Invalid file format. Allowed: JPG, PNG, WEBP.';
      if (saveBtn) saveBtn.disabled = true;
    }
    event.target.value = '';
    selectedProfilePhoto = null;
    return;
  }

  // Validate size: max 5 MB
  const maxBytes = 5 * 1024 * 1024;
  if (file.size > maxBytes) {
    const sizeMb = (file.size / (1024 * 1024)).toFixed(1);
    if (window.showToast) {
      window.showToast(`Photo too large (${sizeMb} MB). Maximum allowed size is 5 MB.`, 'error', 3500);
    }
    if (previewSection && alertEl) {
      previewSection.style.display = 'block';
      if (previewImg) previewImg.src = '';
      alertEl.style.display = 'block';
      alertEl.style.background = '#fef2f2';
      alertEl.style.color = '#b91c1c';
      alertEl.style.border = '1px solid #fecaca';
      alertEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation me-1"></i> File is too large (${sizeMb} MB). Max allowed size is 5 MB.`;
      if (saveBtn) saveBtn.disabled = true;
    }
    event.target.value = '';
    selectedProfilePhoto = null;
    return;
  }

  // Read file & render preview
  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    const kb = (file.size / 1024).toFixed(0);

    if (previewImg) previewImg.src = dataUrl;
    if (fileNameEl) {
      fileNameEl.innerHTML = `<i class="fa-solid fa-circle-check text-success me-1"></i> ${file.name} (${kb} KB)`;
    }

    if (alertEl) {
      alertEl.style.display = 'block';
      alertEl.style.background = 'rgba(46,125,50,0.08)';
      alertEl.style.color = '#15803d';
      alertEl.style.border = '1px solid rgba(46,125,50,0.2)';
      alertEl.innerHTML = '<i class="fa-solid fa-check me-1"></i> Photo ready! Click "Save Photo" below to update.';
    }

    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up me-1"></i> Save Photo';
    }

    if (previewSection) {
      previewSection.style.display = 'block';
    }

    selectedProfilePhoto = {
      base64: dataUrl,
      mimeType: file.type,
      fileName: file.name
    };
  };

  reader.onerror = function() {
    if (window.showToast) window.showToast('Failed to read photo file.', 'error');
  };

  reader.readAsDataURL(file);
}

/**
 * Cancel the chosen profile photo in Settings
 */
function cancelSettingsPhotoUpload() {
  selectedProfilePhoto = null;
  const fileInput = document.getElementById('settingsPhotoFileInput');
  if (fileInput) fileInput.value = '';

  const previewSection = document.getElementById('settingsPhotoPreviewSection');
  if (previewSection) previewSection.style.display = 'none';

  const previewImg = document.getElementById('settingsPhotoPreviewImg');
  if (previewImg) previewImg.src = '';

  const alertEl = document.getElementById('settingsPhotoAlert');
  if (alertEl) alertEl.style.display = 'none';
}

/**
 * Upload selected profile photo to Supabase Storage and synchronize across app
 */
async function saveSettingsPhotoUpload() {
  if (!selectedProfilePhoto || !selectedProfilePhoto.base64) {
    if (window.showToast) window.showToast('Please choose a photo first.', 'warning');
    return;
  }

  const saveBtn = document.getElementById('settingsSavePhotoBtn');
  const cancelBtn = document.getElementById('settingsCancelPhotoBtn');
  const alertEl = document.getElementById('settingsPhotoAlert');

  if (saveBtn) {
    saveBtn.disabled = true;
    saveBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-1"></i> Saving Photo...';
  }
  if (cancelBtn) cancelBtn.disabled = true;

  if (alertEl) {
    alertEl.style.display = 'block';
    alertEl.style.background = '#eff6ff';
    alertEl.style.color = '#1d4ed8';
    alertEl.style.border = '1px solid #bfdbfe';
    alertEl.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-1"></i> Uploading to cloud storage...';
  }

  try {
    const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : {};
    const userId = (window.agriTwinDb && window.agriTwinDb.currentUser && window.agriTwinDb.currentUser.id) || profile.supabaseUid || profile.id || 'farmer';

    const response = await fetch('/api/upload-profile-photo', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        imageBase64: selectedProfilePhoto.base64,
        mimeType: selectedProfilePhoto.mimeType,
        userId: userId
      })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || 'Server rejected photo upload');
    }

    const permanentUrl = data.avatarUrl;

    // 1. Update store & persistent local storage & Supabase user_metadata
    if (window.agriTwinDb) {
      await window.agriTwinDb.updateProfile({ avatarUrl: permanentUrl });
    }

    // 2. Synchronize all avatar elements in DOM immediately
    updateAllFarmerAvatars(permanentUrl);

    // 3. Reset preview section
    cancelSettingsPhotoUpload();

    // 4. Notify user
    if (window.showToast) {
      window.showToast('Farmer profile photo uploaded and saved successfully!', 'success', 3000);
    }
  } catch (err) {
    console.error('Error uploading profile photo:', err);
    if (alertEl) {
      alertEl.style.display = 'block';
      alertEl.style.background = '#fef2f2';
      alertEl.style.color = '#b91c1c';
      alertEl.style.border = '1px solid #fecaca';
      alertEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation me-1"></i> Upload failed: ${err.message}. Please try again.`;
    }
    if (window.showToast) {
      window.showToast('Photo upload failed: ' + err.message, 'error', 3500);
    }
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up me-1"></i> Save Photo';
    }
    if (cancelBtn) cancelBtn.disabled = false;
  }
}

// Step 8: Agriculture News & Notification System
window.agriTwinNotifications = {
  activeCategory: 'all',
  newsFeed: [], // Real data feed array (strictly not fake news)

  filterCategory: function(category, chipEl) {
    this.activeCategory = category;

    // Update category chips
    document.querySelectorAll('.notif-category-chip').forEach(c => {
      c.classList.remove('active');
      c.setAttribute('aria-selected', 'false');
    });
    if (chipEl) {
      chipEl.classList.add('active');
      chipEl.setAttribute('aria-selected', 'true');
    }

    // Filter notification cards by data-category
    const cards = document.querySelectorAll('#notificationsListContainer .notif-card');
    cards.forEach(card => {
      const cardCat = card.getAttribute('data-category');
      if (category === 'all') {
        card.style.display = 'block';
      } else if (cardCat === category) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  },

  // Ingestion API for real agricultural news & advisory feeds
  addNewsUpdate: function(item) {
    if (!item || !item.title) return;
    this.newsFeed.unshift({
      id: item.id || `news-${Date.now()}`,
      category: 'news',
      subType: item.subType || 'farming_news', // 'farming_news' | 'crop_alert' | 'pest_alert' | 'weather_alert' | 'market_update' | 'gov_update' | 'advisory'
      title: item.title,
      summary: item.summary || item.message || '',
      source: item.source || 'Ministry of Agriculture & Farmers Welfare',
      date: item.date || 'Today',
      url: item.url || '',
      badgeText: item.badgeText || 'Advisory'
    });
    this.renderNewsFeed();
    this.updateBadgeCounts();
  },

  loadNewsUpdates: function(items) {
    if (!Array.isArray(items)) return;
    this.newsFeed = items;
    this.renderNewsFeed();
    this.updateBadgeCounts();
  },

  updateBadgeCounts: function() {
    const newsCountEl = document.getElementById('notifCountNews');
    if (newsCountEl) {
      newsCountEl.innerText = this.newsFeed.length > 0 ? `${this.newsFeed.length} New` : 'Live Feed';
    }
  },

  renderNewsFeed: function() {
    const container = document.getElementById('agriNewsItemsContainer');
    const emptyState = document.getElementById('agriNewsEmptyState');
    if (!container) return;

    if (!this.newsFeed || this.newsFeed.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    container.innerHTML = this.newsFeed.map(item => `
      <div class="agri-news-item-card">
        <div class="agri-news-item-top">
          <span class="badge badge-primary"><i class="fa-solid fa-bullhorn me-1"></i> ${escapeNotifHtml(item.badgeText || 'Advisory')}</span>
          <span class="agri-news-item-meta">${escapeNotifHtml(item.date || '')}</span>
        </div>
        <div class="agri-news-item-title">${escapeNotifHtml(item.title)}</div>
        ${item.summary ? `<div class="agri-news-item-summary" style="font-size:0.8rem; color:var(--text-muted); line-height:1.4;">${escapeNotifHtml(item.summary)}</div>` : ''}
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:4px; flex-wrap:wrap; gap:6px;">
          <span style="font-size:0.72rem; color:var(--primary-mint); font-weight:700;"><i class="fa-solid fa-building-columns me-1"></i> ${escapeNotifHtml(item.source)}</span>
          ${item.url ? `<a href="${escapeNotifHtml(item.url)}" target="_blank" rel="noopener noreferrer" class="agri-portal-link" style="padding:3px 10px; font-size:0.72rem;">Read Bulletin <i class="fa-solid fa-arrow-up-right-from-square ms-1"></i></a>` : ''}
        </div>
      </div>
    `).join('');
  }
};

function escapeNotifHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function filterNotificationCategory(category, chipEl) {
  if (window.agriTwinNotifications) {
    window.agriTwinNotifications.filterCategory(category, chipEl);
  }
}

function markAllNotificationsRead() {
  const badge = document.getElementById('notifBadgeCount');
  if (badge) badge.innerText = '0';
  document.querySelectorAll('.notif-unread-dot').forEach(dot => dot.style.display = 'none');
  const countAll = document.getElementById('notifCountAll');
  if (countAll) countAll.innerText = '0';
  if (window.showToast) window.showToast("All notifications marked as read.", "info", 2000);
}

function handleLogout() {
  if (confirm("Are you sure you want to log out of AgriTwin?")) {
    if (window.showToast) window.showToast("Logged out successfully.", "info", 2000);
    setTimeout(() => { location.reload(); }, 1000);
  }
}

function switchSubTab(parentScreen, subTabId, el) {
  const container = document.getElementById(`screen-${parentScreen}`);
  if (container) {
    container.querySelectorAll('.sub-tab').forEach(btn => btn.classList.remove('active'));
    if (el) el.classList.add('active');

    container.querySelectorAll('.sub-view').forEach(view => view.style.display = 'none');

    const targetSubView = document.getElementById(`${parentScreen === 'digitalTwin' ? 'dtwin' : parentScreen === 'cropHealth' ? 'chealth' : parentScreen}-${subTabId}`);
    if (targetSubView) {
      targetSubView.style.display = 'block';
      if (parentScreen === 'resources' && subTabId === 'indiaMap') {
        setTimeout(initResourceMap, 200);
      }
      if (parentScreen === 'planner') {
        if (window.renderPlannerTasks) {
          let tabFilter = 'today';
          if (subTabId === 'diseaseTasks') tabFilter = 'disease';
          else if (subTabId === 'upcomingTasks') tabFilter = 'upcoming';
          else if (subTabId === 'irrigationSched') tabFilter = 'irrigation';
          else if (subTabId === 'fertilizerSched') tabFilter = 'fertilizer';
          else if (subTabId === 'protectionSched') tabFilter = 'protection';
          window.renderPlannerTasks(tabFilter);
        }
      }
      if (parentScreen === 'cropHealth') {
        if (subTabId === 'scanHistory' && window.renderScanHistoryUI) {
          window.renderScanHistoryUI();
        }
        if (subTabId === 'healthHistory') {
          if (window.renderCropHealthTimelineUI) window.renderCropHealthTimelineUI();
          if (window.renderCommunityOutbreaksUI) window.renderCommunityOutbreaksUI();
          if (window.initOutbreakMap) setTimeout(window.initOutbreakMap, 200);
        }
      }
    }
  }
}

// Populate Location Modal State & Crop Lists
function populateLocationModalDropdowns() {
  const stateSel = document.getElementById('modalStateSelect');
  if (!stateSel) return;

  stateSel.innerHTML = '';
  Object.keys(INDIA_REGIONS).forEach(state => {
    const opt = document.createElement('option');
    opt.value = state;
    opt.innerText = state;
    stateSel.appendChild(opt);
  });

  handleModalStateChange(Object.keys(INDIA_REGIONS)[0]);
}

function handleModalStateChange(stateName) {
  const region = INDIA_REGIONS[stateName] || INDIA_REGIONS['Punjab'];
  
  const distSel = document.getElementById('modalDistrictSelect');
  if (distSel) {
    distSel.innerHTML = '';
    region.districts.forEach(d => {
      const opt = document.createElement('option');
      opt.value = d;
      opt.innerText = d;
      distSel.appendChild(opt);
    });
  }

  const cropSel = document.getElementById('modalCropSelect');
  if (cropSel) {
    cropSel.innerHTML = '';
    region.crops.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c;
      opt.innerText = c;
      cropSel.appendChild(opt);
    });
  }

  const soilSel = document.getElementById('modalSoilSelect');
  if (soilSel && region.defaultSoil) {
    soilSel.value = region.defaultSoil;
  }
}

function openLocationPickerModal() {
  const modal = document.getElementById('locationPickerModal');
  if (modal) modal.classList.add('active');
}

async function saveLocationModalSelection() {
  const state = document.getElementById('modalStateSelect').value;
  const district = document.getElementById('modalDistrictSelect').value;
  const village = document.getElementById('modalVillageInput').value || 'Main Sector';
  const soilType = document.getElementById('modalSoilSelect').value;
  const crop = document.getElementById('modalCropSelect').value;

  if (window.agriTwinDb) {
    await window.agriTwinDb.updateProfile({ state, district, village, soilType, crop });
    await syncDataFromStore();
  }

  if (resourceMap) {
    const region = INDIA_REGIONS[state] || INDIA_REGIONS['Punjab'];
    resourceMap.setView([region.lat, region.lng], 11);
    updateResourceRadius(currentRadiusKm);
  }

  closeModal('locationPickerModal');
  alert(`Location updated to ${state}, ${district}! Dynamic APMC mandis & soil parameters synchronized.`);
}

function useCurrentGpsLocation(silent = false) {
  if (!navigator.geolocation) {
    if (!silent) {
      if (window.showToast) window.showToast('Geolocation is not supported by your browser.', 'warning');
      else alert('Geolocation not supported by this browser.');
    }
    return;
  }

  const gpsBtn = document.querySelector('.res-gps-btn');
  if (gpsBtn && !silent) {
    gpsBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Locating...</span>';
  }

  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;

      let detectedDistrict = 'Local Farm';
      let detectedState = 'Punjab';
      let detectedVillage = '';

      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`);
        if (res.ok) {
          const data = await res.json();
          if (data && data.address) {
            detectedDistrict = data.address.state_district || data.address.county || data.address.city || data.address.town || data.address.suburb || 'Live Farm';
            detectedState = data.address.state || 'Punjab';
            detectedVillage = data.address.village || data.address.neighbourhood || data.address.suburb || '';
          }
        }
      } catch (e) {
        console.warn('GPS Reverse geocode note:', e);
      }

      // Mark Live GPS active in persistent storage so it survives refresh
      try {
        localStorage.setItem('agritwin_live_gps_enabled', 'true');
      } catch (e) {}

      if (window.agriTwinDb) {
        await window.agriTwinDb.updateProfile({
          village: detectedVillage || 'Current Farm',
          district: detectedDistrict,
          state: detectedState,
          lat: lat,
          lng: lng,
          isLiveLocation: true
        });
        await syncDataFromStore();
      }

      // Fetch live weather for precise GPS coordinates
      if (typeof fetchOpenMeteoWeather === 'function') {
        fetchOpenMeteoWeather(lat, lng);
      }

      const locText = document.getElementById('resLocationText');
      const locCoords = document.getElementById('resLocationCoords');
      if (locText) locText.innerHTML = `${detectedDistrict}, ${detectedState} <span class="badge badge-success ms-1" style="font-size:0.68rem;">LIVE</span>`;
      if (locCoords) locCoords.innerHTML = `<i class="fa-solid fa-compass me-1"></i>${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;

      if (resourceMap) {
        resourceMap.setView([lat, lng], 12);
        setTimeout(() => { resourceMap.invalidateSize(); }, 150);
      }

      updateResourceRadius(currentRadiusKm);
      closeModal('locationPickerModal');

      if (gpsBtn) {
        gpsBtn.innerHTML = '<i class="fa-solid fa-satellite-dish"></i><span>GPS</span>';
      }

      if (!silent && window.showToast) {
        window.showToast(`GPS Synced: ${detectedDistrict} [${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E]`, 'success');
      }
    },
    (err) => {
      if (gpsBtn) {
        gpsBtn.innerHTML = '<i class="fa-solid fa-satellite-dish"></i><span>GPS</span>';
      }
      if (!silent) {
        if (window.showToast) {
          window.showToast('GPS permission denied or unavailable. Using saved farm location.', 'warning');
        } else {
          alert('GPS Permission denied or unavailable. Using saved farm location.');
        }
      }
    },
    { timeout: 8000, enableHighAccuracy: true }
  );
}

// Leaflet Map & Radius Slider Controller
async function initResourceMap() {
  const mapContainer = document.getElementById('resourceMap');
  if (!mapContainer) return;

  const profile = window.agriTwinDb ? await window.agriTwinDb.getProfile() : {};
  const region = (profile.state && INDIA_REGIONS[profile.state]) ? INDIA_REGIONS[profile.state] : (INDIA_REGIONS['Punjab'] || { lat: 30.9010, lng: 75.8573 });
  const farmerLat = profile.lat || region.lat;
  const farmerLng = profile.lng || region.lng;

  if (!resourceMap) {
    resourceMap = L.map('resourceMap', {
      zoomControl: true,
      attributionControl: true
    }).setView([farmerLat, farmerLng], 11);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(resourceMap);
  } else {
    resourceMap.setView([farmerLat, farmerLng], 11);
  }

  // Force Leaflet recalculations to prevent gray/unrendered tiles
  setTimeout(() => {
    if (resourceMap) resourceMap.invalidateSize();
  }, 100);
  setTimeout(() => {
    if (resourceMap) resourceMap.invalidateSize();
  }, 300);

  updateResourceRadius(currentRadiusKm);
}

// Farm Resources — default radius is 200 km (never shown in UI)
let currentResourceCategory = 'all';

// Update the live location card at top of Farm Resources
function updateResLocationCard() {
  const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : {};
  let state    = profile.state    || 'Punjab';
  let district = profile.district || 'Ludhiana';

  const region = INDIA_REGIONS[state] || INDIA_REGIONS['Punjab'];

  const locText   = document.getElementById('resLocationText');
  const locCoords = document.getElementById('resLocationCoords');

  if (locText) {
    if (profile.isLiveLocation) {
      locText.innerHTML = `${district}, ${state} <span class="badge badge-success ms-1" style="font-size:0.68rem;">LIVE</span>`;
    } else {
      locText.innerText = `${district}, ${state}`;
    }
  }
  if (locCoords) {
    const lat = profile.lat || region.lat;
    const lng = profile.lng || region.lng;
    locCoords.innerHTML = `<i class="fa-solid fa-compass me-1"></i>${Number(lat).toFixed(4)}° N, ${Number(lng).toFixed(4)}° E`;
  }
}

function filterResourceCategory(catKey, chipEl) {
  currentResourceCategory = catKey || 'all';

  // Toggle active class on new button-style chips
  document.querySelectorAll('#resourceCategoryRow .res-cat-chip').forEach(c => c.classList.remove('active'));
  if (chipEl) {
    chipEl.classList.add('active');
  } else {
    const target = document.querySelector(`#resourceCategoryRow .res-cat-chip[onclick*="'${catKey}'"]`);
    if (target) target.classList.add('active');
  }

  updateResourceRadius(currentRadiusKm);
}

function updateResourceRadius(radiusKm) {
  // Radius is used internally only — NOT displayed in UI
  currentRadiusKm = parseInt(radiusKm, 10) || 200;

  if (resourceMap) {
    const center = resourceMap.getCenter();

    // Remove old circle (hidden but kept for marker filtering)
    if (resourceCircle) {
      resourceMap.removeLayer(resourceCircle);
      resourceCircle = null;
    }

    // Clear previous markers
    resourceMarkers.forEach(m => resourceMap.removeLayer(m));
    resourceMarkers = [];

    const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : {};
    const state  = profile.state || 'Punjab';
    const region = INDIA_REGIONS[state] || INDIA_REGIONS['Punjab'];

    // Farmer home pin
    const farmerIcon = L.divIcon({
      className: 'custom-farmer-pin',
      html: `<div style="background:#2d7a4d;color:#fff;width:36px;height:36px;border-radius:50%;border:3px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,0.3);"><i class="fa-solid fa-house-chimney-user" style="font-size:1rem;"></i></div>`,
      iconSize: [36, 36], iconAnchor: [18, 18]
    });
    const fMarker = L.marker([center.lat, center.lng], { icon: farmerIcon })
      .addTo(resourceMap)
      .bindPopup(`<b>${profile.name || 'Your Farm'}</b><br>${state}, ${profile.district || ''}`);
    resourceMarkers.push(fMarker);

    // Category colour + icon map
    const catStyle = {
      kvk:         { color: '#dc2626', icon: 'fa-user-doctor' },
      apmc:        { color: '#d97706', icon: 'fa-store'       },
      machinery:   { color: '#2563eb', icon: 'fa-tractor'     },
      coldStorage: { color: '#0891b2', icon: 'fa-snowflake'   },
      transport:   { color: '#7c3aed', icon: 'fa-truck'       },
      services:    { color: '#059669', icon: 'fa-flask'       },
      seeds:       { color: '#16a34a', icon: 'fa-seedling'    }
    };

    const categoriesToPlot = currentResourceCategory === 'all'
      ? Object.keys(catStyle)
      : [currentResourceCategory];

    categoriesToPlot.forEach(catKey => {
      const list  = region[catKey] || [];
      const style = catStyle[catKey] || { color: '#2d7a4d', icon: 'fa-location-dot' };

      list.forEach(item => {
        if (!item.lat || !item.lng) return;
        // Only plot items within currentRadiusKm
        if (item.dist > currentRadiusKm) return;

        const pinIcon = L.divIcon({
          className: 'custom-res-pin',
          html: `<div style="background:${style.color};color:#fff;width:30px;height:30px;border-radius:50%;border:2px solid #fff;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.28);font-size:0.78rem;"><i class="fa-solid ${style.icon}"></i></div>`,
          iconSize: [30, 30], iconAnchor: [15, 15]
        });

        const marker = L.marker([item.lat, item.lng], { icon: pinIcon })
          .addTo(resourceMap)
          .bindPopup(`<b>${item.name}</b><br>${item.dist} km away<br>${item.service || item.contact || ''}`);
        resourceMarkers.push(marker);
      });
    });
  }

  renderResourceCardsList();
}

function renderApmcPrices(stateName) {
  const container = document.getElementById('apmcPriceContainer');
  if (!container) return;

  const region = INDIA_REGIONS[stateName] || INDIA_REGIONS['Punjab'];
  const apmcList = region.apmc || [];

  let html = '';
  apmcList.forEach(m => {
    html += `
      <div class="task-item" style="cursor:pointer;" onclick="openResourceDirections(${m.lat}, ${m.lng}, '${encodeURIComponent(m.name)}')">
        <div class="icon-circle-badge" style="background:#fef3c7; color:#d97706;">
          <i class="fa-solid fa-store"></i>
        </div>
        <div style="flex:1;">
          <div class="task-title" style="font-weight:800;">${m.name}</div>
          <div class="task-meta">${stateName} Mandi • Crop: <strong>${m.crop}</strong></div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:0.95rem; font-weight:800; color:var(--primary-mint);">${m.price}</div>
          <span class="badge badge-success">${m.status}</span>
        </div>
      </div>
    `;
  });
  container.innerHTML = html;
}

function renderResourceCardsList() {
  const container = document.getElementById('resourceCardsList');
  if (!container) return;

  const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : {};
  const stateName = profile.state || 'Punjab';
  const region = INDIA_REGIONS[stateName] || INDIA_REGIONS['Punjab'];

  const categoryMeta = {
    kvk: { label: '👨‍⚕️ KVK / Expert Support', badge: 'badge-danger' },
    services: { label: '🧪 Agricultural Services', badge: 'badge-primary' },
    machinery: { label: '🚜 Machinery Rental', badge: 'badge-warning' },
    coldStorage: { label: '❄️ Cold Storage', badge: 'badge-info' },
    apmc: { label: '🏪 APMC Market', badge: 'badge-success' },
    transport: { label: '🚚 Transport Fleet', badge: 'badge-secondary' },
    seeds: { label: '🌱 Seed & Inputs', badge: 'badge-success' }
  };

  const categoriesToFetch = currentResourceCategory === 'all'
    ? Object.keys(categoryMeta)
    : [currentResourceCategory];

  let allMatchingItems = [];

  categoriesToFetch.forEach(catKey => {
    const list = region[catKey] || [];
    const meta = categoryMeta[catKey] || { label: 'Agri Resource', badge: 'badge-success' };

    list.forEach(item => {
      if (item.dist <= currentRadiusKm) {
        allMatchingItems.push({
          ...item,
          catKey,
          catLabel: meta.label,
          badgeClass: meta.badge
        });
      }
    });
  });

  // SORT STRICTLY BY DISTANCE ASCENDING (Closest first!)
  allMatchingItems.sort((a, b) => a.dist - b.dist);

  const countBadge = document.getElementById('resourceCountBadge');
  if (countBadge) {
    countBadge.innerText = `${allMatchingItems.length} Available`;
  }

  if (allMatchingItems.length === 0) {
    const catDisplayLabel = currentResourceCategory === 'all'
      ? 'farm resources'
      : (categoryMeta[currentResourceCategory] ? categoryMeta[currentResourceCategory].label : 'resources');

    container.innerHTML = `
      <div class="glass-card" style="text-align:center; padding:32px 16px; margin-top:10px;">
        <i class="fa-solid fa-map-location-dot fa-3x" style="color:var(--text-muted); opacity:0.4; margin-bottom:12px;"></i>
        <h4 style="font-size:1rem; font-weight:800; color:var(--text-main); margin-bottom:6px;">
          No ${catDisplayLabel} found nearby
        </h4>
        <p style="font-size:0.8rem; color:var(--text-muted); margin-bottom:14px; max-width:320px; margin-left:auto; margin-right:auto;">
          Check your live location above and explore the map to discover agricultural resources in your area.
        </p>
      </div>
    `;
    return;
  }

  let html = '';
  allMatchingItems.forEach(item => {
    const address = item.address || `${stateName} Regional Agri Zone`;
    const phone = item.contact || '+91 1800 180 1551';
    const accentColor = item.catKey === 'kvk' ? '#dc2626' : (item.catKey === 'apmc' ? '#d97706' : 'var(--primary-mint)');
    
    html += `
      <div class="glass-card resource-card-item" data-cat="${item.catKey}" style="border-left:4px solid ${accentColor};">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:6px; gap:8px;">
          <div style="flex:1; min-width:0;">
            <div class="res-item-cat-tag">${item.catLabel}</div>
            <h4 class="res-item-title">${item.name}</h4>
          </div>
          <span class="badge ${item.badgeClass}">${item.dist} km away</span>
        </div>
        <div class="res-item-meta">
          <i class="fa-solid fa-location-dot me-1 text-mint"></i> ${address} • <span style="font-weight:600;">${item.service || item.crop || 'Verified Center'}</span>
        </div>
        <div style="display:flex; gap:8px;">
          <a href="tel:${phone.replace(/\s+/g, '')}" class="btn-primary res-card-btn" style="text-decoration:none;">
            <i class="fa-solid fa-phone me-1"></i> Call (${phone})
          </a>
          <button class="btn-secondary res-card-btn" onclick="openResourceDirections(${item.lat}, ${item.lng}, '${encodeURIComponent(item.name)}')">
            <i class="fa-solid fa-diamond-turn-right me-1 text-mint"></i> Directions
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function openResourceDirections(lat, lng, nameEnc) {
  const url = lat && lng 
    ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    : `https://www.google.com/maps/search/?api=1&query=${nameEnc}`;
  window.open(url, '_blank');
}

function handleImageUpload(event, imgId, placeholderId) {
  const file = event.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = document.getElementById(imgId);
      const placeholder = document.getElementById(placeholderId);
      if (img) {
        img.src = e.target.result;
        img.style.display = 'block';
      }
      if (placeholder) placeholder.style.display = 'none';
    };
    reader.readAsDataURL(file);
  }
}

function removeScanImage(imgId, placeholderId) {
  if (typeof window.clearScanPhoto === 'function') {
    window.clearScanPhoto();
    return;
  }
  const img = document.getElementById(imgId);
  const placeholder = document.getElementById(placeholderId);
  if (img) {
    img.src = '';
    img.style.display = 'none';
  }
  if (placeholder) placeholder.style.display = 'block';
}

function runCropScanDiagnostics() {
  if (window.realCropScanDiagnostics) {
    return window.realCropScanDiagnostics();
  }
  const resultCard = document.getElementById('scanResultCard');
  if (resultCard) {
    resultCard.style.display = 'block';
    resultCard.scrollIntoView({ behavior: 'smooth' });
  }
}

function runPestDiagnostics() {
  if (isModelUnavailable) {
    alert('Crop analysis is currently unavailable. Please try again later.');
    return;
  }
  const pestCard = document.getElementById('pestResultCard');
  if (pestCard) {
    pestCard.style.display = 'block';
    pestCard.scrollIntoView({ behavior: 'smooth' });
  }
}

function toggleModelUnavailableState() {
  isModelUnavailable = !isModelUnavailable;
  const alertEl = document.getElementById('cropModelUnavailableAlert');
  const pestCard = document.getElementById('pestResultCard');
  const scanCard = document.getElementById('scanResultCard');

  if (alertEl) alertEl.style.display = isModelUnavailable ? 'block' : 'none';
  if (isModelUnavailable) {
    if (pestCard) pestCard.style.display = 'none';
    if (scanCard) scanCard.style.display = 'none';
  }
}

// Voice Assistant Delegation to Gemini Live Voice Engine (voiceAssistant.js)
function openVoiceAssistant() {
  if (window.AgriVoiceAssistant && window.AgriVoiceAssistant.open) {
    window.AgriVoiceAssistant.open();
  } else {
    const modal = document.getElementById('voiceAssistantModal');
    if (modal) modal.classList.add('active');
  }
}

function closeVoiceAssistant() {
  if (window.AgriVoiceAssistant && window.AgriVoiceAssistant.close) {
    window.AgriVoiceAssistant.close();
  } else {
    closeModal('voiceAssistantModal');
  }
}

function toggleVoiceAssistantMic() {
  if (window.AgriVoiceAssistant && window.AgriVoiceAssistant.toggleMic) {
    window.AgriVoiceAssistant.toggleMic();
  }
}

function stopVoiceAssistantSpeaking() {
  if (window.AgriVoiceAssistant && window.AgriVoiceAssistant.stopSpeaking) {
    window.AgriVoiceAssistant.stopSpeaking();
  }
}

function submitVoiceTextInput() {
  if (window.AgriVoiceAssistant && window.AgriVoiceAssistant.submitTextInput) {
    window.AgriVoiceAssistant.submitTextInput();
  }
}

function sendQuickVoiceQuery(text) {
  if (window.AgriVoiceAssistant && window.AgriVoiceAssistant.sendQuery) {
    window.AgriVoiceAssistant.sendQuery(text);
  }
}

function executeVoiceNavAction() {
  if (window.AgriVoiceAssistant && window.AgriVoiceAssistant.executeNavAction) {
    window.AgriVoiceAssistant.executeNavAction();
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
  if (modalId === 'voiceAssistantModal' && window.AgriVoiceAssistant && window.AgriVoiceAssistant.close) {
    window.AgriVoiceAssistant.close();
  }
}

function openResourceDetail(name, cat, dist, addr, phone, hours) {
  document.getElementById('resDetailName').innerText = name;
  document.getElementById('resDetailCat').innerText = cat;
  document.getElementById('resDetailDist').innerText = dist;
  document.getElementById('resDetailAddr').innerText = addr;
  document.getElementById('resDetailCall').href = `tel:${phone}`;
  
  const modal = document.getElementById('resourceDetailModal');
  if (modal) modal.classList.add('active');
}

function openHamburgerDrawer() {
  const drawer = document.getElementById('hamburgerDrawer');
  const overlay = document.getElementById('hamburgerDrawerOverlay');
  if (drawer) drawer.classList.add('open');
  if (overlay) overlay.classList.add('open');
}

function closeHamburgerDrawer() {
  const drawer = document.getElementById('hamburgerDrawer');
  const overlay = document.getElementById('hamburgerDrawerOverlay');
  if (drawer) drawer.classList.remove('open');
  if (overlay) overlay.classList.remove('open');
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeHamburgerDrawer();
    document.querySelectorAll('.overlay-modal.active').forEach(m => m.classList.remove('active'));
  }
});

// Dismiss any active overlay modal when clicking on its backdrop outside the modal sheet
document.addEventListener('click', (e) => {
  if (e.target && e.target.classList && e.target.classList.contains('overlay-modal')) {
    e.target.classList.remove('active');
  }
});

function toggleProfileEditMode() {
  openEditProfileModal();
}

async function openWeatherDetailModal() {
  const modal = document.getElementById('weatherDetailModal');
  if (!modal) return;
  
  const profile = window.agriTwinDb ? await window.agriTwinDb.getProfile() : {};
  const locationStr = `${profile.village || 'Sector 4'}, ${profile.district || 'Ludhiana'} (${profile.state || 'Punjab'})`;
  const locEl = document.getElementById('weatherModalLoc');
  if (locEl) locEl.innerText = `${locationStr} • Active Zone`;

  modal.classList.add('active');
}

function handleAvatarUpload(event) {
  handleSettingsPhotoSelect(event);
}

async function saveProfileChanges() {
  saveFarmerProfileEdit();
}

async function saveFarmParams() {
  const area = parseFloat(document.getElementById('paramArea').value);
  const soil = document.getElementById('paramSoil').value;
  const crop = document.getElementById('paramCrop').value;

  if (window.agriTwinDb) {
    await window.agriTwinDb.updateProfile({ farmArea: area, soilType: soil, crop: crop });
    await syncDataFromStore();
  }
  alert('Farm Parameters updated!');
}

async function toggleTaskCompletion(taskId) {
  if (window.agriTwinDb) {
    await window.agriTwinDb.toggleTaskStatus(taskId);
  }
}

function filterSearchResults() {
  const query = document.getElementById('globalSearchInput').value.toLowerCase().trim();
  const container = document.getElementById('searchResultsContainer');
  const emptyState = document.getElementById('searchEmptyState');

  if (!query) {
    if (emptyState) emptyState.style.display = 'block';
    return;
  }
  if (emptyState) emptyState.style.display = 'none';

  const mockItems = [
    { title: 'Soil Diagnostic pH 6.8 Optimal', type: 'Soil', icon: 'fa-mountain-sun', screen: 'digitalTwin' },
    { title: 'Connected IoT Soil Probe (98% Batt)', type: 'Sensor', icon: 'fa-tower-broadcast', screen: 'home' },
    { title: 'Live APMC Market Price Snapshot', type: 'Market', icon: 'fa-store', screen: 'resources' },
    { title: 'Pan-India Soil & Weather Station', type: 'Weather', icon: 'fa-cloud-sun', screen: 'resources' }
  ];

  const results = mockItems.filter(item => item.title.toLowerCase().includes(query) || item.type.toLowerCase().includes(query));

  if (results.length === 0) {
    container.innerHTML = `<div style="text-align:center; padding:16px; color:var(--text-muted);">No results found for "${query}"</div>`;
  } else {
    let html = '';
    results.forEach(r => {
      html += `
        <div class="task-item" style="cursor:pointer;" onclick="switchScreen('${r.screen}')">
          <i class="fa-solid ${r.icon} text-success fa-lg"></i>
          <div style="flex:1;">
            <div class="task-title">${r.title}</div>
            <div class="task-meta">Category: ${r.type}</div>
          </div>
          <i class="fa-solid fa-chevron-right text-muted"></i>
        </div>
      `;
    });
    container.innerHTML = html;
  }
}

// ==========================================================================
// SUPABASE AUTHENTICATION CONTROLLER (SIGN UP / OTP / LOGIN / RESET / LOGOUT)
// ==========================================================================

let activeAuthEmail = '';
let pendingSignupDetails = null;
let otpCooldownInterval = null;
let otpCooldownRemaining = 0;

/**
 * Initialize Supabase Auth state and session persistence
 */
async function initAuthSystem() {
  if (!window.supabaseClient) {
    console.warn('Supabase client is not loaded. Skipping auth initialization.');
    return;
  }

  try {
    // 1. Check for existing active session in local storage / cookies
    const { data: { session }, error: sessionError } = await window.supabaseClient.auth.getSession();

    if (sessionError) {
      console.warn('Error reading active Supabase session:', sessionError.message);
    }

    if (session && session.user) {
      console.log('✓ Found authenticated farmer session:', session.user.email);
      window.agriTwinDb.setCurrentUser(session.user);
      
      // Fetch cloud profile and farms from Supabase
      await window.agriTwinDb.fetchFarmerProfile(session.user.id);
      hideAuthScreen();
    } else {
      console.log('No active session found. Presenting Farmer Sign In screen.');
      showAuthScreen('login');
    }

    // 2. Real-time auth state change subscription
    window.supabaseClient.auth.onAuthStateChange(async (event, currentSession) => {
      console.log(`[Supabase Auth Event]: ${event}`);

      if (event === 'SIGNED_IN' && currentSession && currentSession.user) {
        window.agriTwinDb.setCurrentUser(currentSession.user);
        await window.agriTwinDb.fetchFarmerProfile(currentSession.user.id);
        await syncDataFromStore();
        if (window.renderHomeDashboard) window.renderHomeDashboard();
        hideAuthScreen();
      } else if (event === 'SIGNED_OUT') {
        window.agriTwinDb.clearSession();
        await syncDataFromStore();
        if (window.renderHomeDashboard) window.renderHomeDashboard();
        showAuthScreen('login');
      } else if (event === 'PASSWORD_RECOVERY') {
        showAuthScreen('reset');
      }
    });

  } catch (err) {
    console.error('Exception in initAuthSystem:', err);
    showAuthScreen('login');
  }
}

/**
 * Open/Show Auth Screen Modal View
 */
function showAuthScreen(viewName = 'login') {
  const authScreen = document.getElementById('authScreen');
  if (authScreen) {
    authScreen.classList.remove('auth-hidden');
  }
  switchAuthView(viewName);
}

/**
 * Hide Auth Screen Modal View
 */
function hideAuthScreen() {
  const authScreen = document.getElementById('authScreen');
  if (authScreen) {
    authScreen.classList.add('auth-hidden');
  }
}

/**
 * Switch sub-views in Auth Screen
 */
function switchAuthView(viewName) {
  const views = ['login', 'signup', 'otp', 'forgot', 'reset'];
  views.forEach(v => {
    const el = document.getElementById(`authView${v.charAt(0).toUpperCase() + v.slice(1)}`);
    if (el) el.style.display = v === viewName ? 'block' : 'none';
  });

  // Clear any existing alert banner
  clearAuthAlert();

  // Reset tab button states if on login or signup
  const loginTab = document.querySelector('#authViewLogin .auth-tab-btn:nth-child(1)');
  const signupTab = document.querySelector('#authViewSignup .auth-tab-btn:nth-child(2)');
  if (loginTab && viewName === 'login') loginTab.classList.add('active');
  if (signupTab && viewName === 'signup') signupTab.classList.add('active');
}

/**
 * Display farmer-friendly auth banner alert
 */
function showAuthAlert(message, type = 'error') {
  const banner = document.getElementById('authAlertBanner');
  if (!banner) return;

  banner.className = `auth-alert-banner auth-alert-${type}`;
  let icon = 'fa-circle-exclamation';
  if (type === 'success') icon = 'fa-circle-check';
  if (type === 'info') icon = 'fa-circle-info';

  banner.innerHTML = `<i class="fa-solid ${icon} fa-lg"></i> <div>${message}</div>`;
  banner.style.display = 'flex';
  banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function clearAuthAlert() {
  const banner = document.getElementById('authAlertBanner');
  if (banner) {
    banner.style.display = 'none';
    banner.innerHTML = '';
  }
}

/**
 * Toggle password input visibility (eye icon)
 */
function togglePasswordVisibility(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input) return;
  const isPwd = input.type === 'password';
  input.type = isPwd ? 'text' : 'password';
  const icon = btn.querySelector('i');
  if (icon) {
    icon.className = isPwd ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye';
  }
}

/**
 * 1. Handle Farmer Sign Up
 */
async function handleFarmerSignUp(event) {
  if (event && event.preventDefault) event.preventDefault();
  clearAuthAlert();

  const nameInput = document.getElementById('signupName');
  const emailInput = document.getElementById('signupEmail');
  const phoneInput = document.getElementById('signupPhone');
  const villageInput = document.getElementById('signupVillage');
  const stateInput = document.getElementById('signupState');
  const farmAreaInput = document.getElementById('signupFarmArea');
  const cropInput = document.getElementById('signupCrop');
  const pwdInput = document.getElementById('signupPassword');
  const confirmPwdInput = document.getElementById('signupConfirmPassword');
  const submitBtn = document.getElementById('signupSubmitBtn');

  const fullName = nameInput ? nameInput.value.trim() : '';
  const email = emailInput ? emailInput.value.trim() : '';
  const phone = phoneInput ? phoneInput.value.trim() : '';
  const village = villageInput ? villageInput.value.trim() : '';
  const state = stateInput ? stateInput.value : 'Punjab';
  const farmArea = farmAreaInput ? farmAreaInput.value.trim() : '';
  const crop = cropInput ? cropInput.value : 'Wheat';
  const password = pwdInput ? pwdInput.value : '';
  const confirmPassword = confirmPwdInput ? confirmPwdInput.value : '';

  // --- Strict Validation ---
  if (!fullName || !email || !phone || !village || !farmArea || !password || !confirmPassword) {
    showAuthAlert('Please fill in all required fields marked with *.', 'error');
    return;
  }

  // Name validation (at least 2 letters, reasonable characters)
  if (fullName.length < 2 || !/^[a-zA-Z\s.]{2,60}$/.test(fullName)) {
    showAuthAlert('Please enter a valid farmer name (letters only, minimum 2 characters).', 'error');
    nameInput.focus();
    return;
  }

  // Email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showAuthAlert('Please enter a valid email address (e.g. farmer@gmail.com).', 'error');
    emailInput.focus();
    return;
  }

  // Indian mobile number validation (10 digits starting with 6, 7, 8, or 9)
  const phoneRegex = /^[6-9]\d{9}$/;
  if (!phoneRegex.test(phone)) {
    showAuthAlert('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210).', 'error');
    phoneInput.focus();
    return;
  }

  // Farm area numeric validation
  const areaNum = parseFloat(farmArea);
  if (isNaN(areaNum) || areaNum <= 0) {
    showAuthAlert('Farm area must be a positive number of acres (e.g. 2.5 or 5.0).', 'error');
    farmAreaInput.focus();
    return;
  }

  // Password validation (min 6 characters)
  if (password.length < 6) {
    showAuthAlert('Password must be at least 6 characters long for security.', 'error');
    pwdInput.focus();
    return;
  }

  // Password match validation
  if (password !== confirmPassword) {
    showAuthAlert('Passwords do not match. Please re-enter carefully.', 'error');
    confirmPwdInput.focus();
    return;
  }

  // Set loading state
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> Registering Farmer Account...';
  }

  try {
    activeAuthEmail = email;
    pendingSignupDetails = {
      fullName,
      email,
      phone,
      village,
      state,
      farmArea: areaNum,
      crop,
      soilType: 'Loam (Alluvial)'
    };

    // Call real Supabase Auth SignUp
    const { data, error } = await window.supabaseClient.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          full_name: fullName,
          phone: phone,
          village: village,
          state: state,
          farm_area: areaNum,
          crop: crop
        }
      }
    });

    if (error) {
      if (error.message && (error.message.includes('already registered') || error.message.includes('unique'))) {
        showAuthAlert('This email is already registered. Please sign in or reset your password.', 'error');
      } else {
        showAuthAlert(error.message || 'Unable to complete sign up. Please try again.', 'error');
      }
      return;
    }

    // Switch to Email OTP Verification Screen
    switchAuthView('otp');
    const targetEmailEl = document.getElementById('otpTargetEmail');
    if (targetEmailEl) targetEmailEl.innerText = email;

    showAuthAlert('Verification code sent! Please check your email inbox and enter the 6-digit code below.', 'info');
    startOtpCooldown(60);

  } catch (err) {
    console.error('Sign up error:', err);
    showAuthAlert('A network error occurred. Please check your internet connection.', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-user-check"></i> <span>Create Account / खाता बनाएं</span>';
    }
  }
}

/**
 * 2. Handle Email OTP Verification
 */
async function handleOtpVerification(event) {
  if (event && event.preventDefault) event.preventDefault();
  clearAuthAlert();

  const otpInput = document.getElementById('otpInput');
  const submitBtn = document.getElementById('otpSubmitBtn');
  const token = otpInput ? otpInput.value.trim() : '';

  if (!token || token.length < 6) {
    showAuthAlert('Please enter the complete 6-digit verification code sent to your email.', 'error');
    if (otpInput) otpInput.focus();
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> Verifying Code...';
  }

  try {
    const { data, error } = await window.supabaseClient.auth.verifyOtp({
      email: activeAuthEmail,
      token: token,
      type: 'signup'
    });

    if (error) {
      console.warn('OTP verification error:', error);
      showAuthAlert('Invalid or expired verification code. Please check your email or click Resend OTP.', 'error');
      return;
    }

    // Success! User is authenticated and email verified
    const user = data.user || (data.session && data.session.user);
    if (user) {
      window.agriTwinDb.setCurrentUser(user);

      // Provision initial profile in Supabase profiles & farms
      if (pendingSignupDetails) {
        await window.agriTwinDb.createInitialFarmerProfile(user, pendingSignupDetails);
      } else {
        await window.agriTwinDb.fetchFarmerProfile(user.id);
      }

      await syncDataFromStore();
      if (window.renderHomeDashboard) window.renderHomeDashboard();
      
      hideAuthScreen();
      if (window.showToast) {
        window.showToast(`Welcome to AgriTwin, ${pendingSignupDetails ? pendingSignupDetails.fullName : 'Farmer'}!`, 'success', 4000);
      }
    } else {
      // Prompt user to sign in
      switchAuthView('login');
      showAuthAlert('Email verified successfully! Please sign in with your password.', 'success');
    }

  } catch (err) {
    console.error('OTP exception:', err);
    showAuthAlert('Network error while verifying OTP. Please try again.', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-shield-halved"></i> <span>Verify Code &amp; Enter Farm</span>';
    }
  }
}

/**
 * 3. Handle Resend OTP with Cooldown
 */
async function handleResendOtp() {
  if (otpCooldownRemaining > 0) return;
  clearAuthAlert();

  if (!activeAuthEmail) {
    showAuthAlert('Please enter your email to request a new code.', 'error');
    switchAuthView('signup');
    return;
  }

  const resendBtn = document.getElementById('otpResendBtn');
  if (resendBtn) resendBtn.innerText = 'Sending...';

  try {
    const { error } = await window.supabaseClient.auth.resend({
      type: 'signup',
      email: activeAuthEmail
    });

    if (error) {
      showAuthAlert(error.message || 'Unable to resend OTP right now. Please try again in a few moments.', 'error');
      return;
    }

    startOtpCooldown(60);
    showAuthAlert('A fresh 6-digit verification code was sent to your email.', 'success');

  } catch (err) {
    console.error('Resend OTP error:', err);
    showAuthAlert('Error sending verification code. Please check your network.', 'error');
  } finally {
    if (resendBtn && otpCooldownRemaining <= 0) {
      resendBtn.innerText = 'Resend OTP';
    }
  }
}

/**
 * Resend OTP Timer helper
 */
function startOtpCooldown(seconds = 60) {
  otpCooldownRemaining = seconds;
  const resendBtn = document.getElementById('otpResendBtn');
  const badge = document.getElementById('otpCooldownBadge');

  if (resendBtn) resendBtn.style.display = 'none';
  if (badge) {
    badge.style.display = 'inline-block';
    badge.innerText = `Resend in ${otpCooldownRemaining}s`;
  }

  if (otpCooldownInterval) clearInterval(otpCooldownInterval);

  otpCooldownInterval = setInterval(() => {
    otpCooldownRemaining--;
    if (badge) {
      badge.innerText = `Resend in ${otpCooldownRemaining}s`;
    }

    if (otpCooldownRemaining <= 0) {
      clearInterval(otpCooldownInterval);
      if (badge) badge.style.display = 'none';
      if (resendBtn) {
        resendBtn.style.display = 'inline-block';
        resendBtn.innerText = 'Resend OTP';
      }
    }
  }, 1000);
}

/**
 * 4. Handle Farmer Login
 */
async function handleFarmerLogin(event) {
  if (event && event.preventDefault) event.preventDefault();
  clearAuthAlert();

  const emailInput = document.getElementById('loginEmail');
  const pwdInput = document.getElementById('loginPassword');
  const submitBtn = document.getElementById('loginSubmitBtn');

  const email = emailInput ? emailInput.value.trim() : '';
  const password = pwdInput ? pwdInput.value : '';

  if (!email || !password) {
    showAuthAlert('Please enter both your email address and password.', 'error');
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> Signing In...';
  }

  try {
    const { data, error } = await window.supabaseClient.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) {
      console.warn('Sign in error:', error.message);

      // Check if email is unconfirmed
      if (error.message.toLowerCase().includes('email not confirmed') || error.status === 400 && error.message.includes('not confirmed')) {
        activeAuthEmail = email;
        switchAuthView('otp');
        const targetEmailEl = document.getElementById('otpTargetEmail');
        if (targetEmailEl) targetEmailEl.innerText = email;
        showAuthAlert('Your email is not verified yet. Please enter the verification code sent to your email, or tap Resend OTP.', 'info');
        startOtpCooldown(30);
        return;
      }

      if (error.message.toLowerCase().includes('invalid login credentials')) {
        showAuthAlert('Incorrect email or password. Please verify and try again.', 'error');
      } else {
        showAuthAlert(error.message || 'Login failed. Please check your credentials.', 'error');
      }
      return;
    }

    // Login Successful!
    if (data && data.user) {
      window.agriTwinDb.setCurrentUser(data.user);
      await window.agriTwinDb.fetchFarmerProfile(data.user.id);
      await syncDataFromStore();
      if (window.renderHomeDashboard) window.renderHomeDashboard();

      hideAuthScreen();
      const farmerName = window.agriTwinDb.data.profile.name || 'Farmer';
      if (window.showToast) {
        window.showToast(`Welcome back, ${farmerName}! Telemetry synchronized.`, 'success', 3000);
      }
    }

  } catch (err) {
    console.error('Login exception:', err);
    showAuthAlert('Network error during login. Please check your internet connection.', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-arrow-right-to-bracket"></i> <span>Sign In / लॉगिन करें</span>';
    }
  }
}

/**
 * 5. Handle Forgot Password
 */
async function handleForgotPassword(event) {
  if (event && event.preventDefault) event.preventDefault();
  clearAuthAlert();

  const emailInput = document.getElementById('forgotEmail');
  const submitBtn = document.getElementById('forgotSubmitBtn');
  const email = emailInput ? emailInput.value.trim() : '';

  if (!email) {
    showAuthAlert('Please enter your registered email address.', 'error');
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> Sending Code...';
  }

  try {
    const { error } = await window.supabaseClient.auth.resetPasswordForEmail(email);

    if (error) {
      showAuthAlert(error.message || 'Unable to send recovery code. Please check your email address.', 'error');
      return;
    }

    activeAuthEmail = email;
    switchAuthView('reset');
    const resetEmailInput = document.getElementById('resetEmail');
    if (resetEmailInput) resetEmailInput.value = email;

    showAuthAlert('Password recovery code sent! Please check your email inbox and enter it below with your new password.', 'info');

  } catch (err) {
    console.error('Forgot password error:', err);
    showAuthAlert('Network error. Please try again.', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> <span>Send Reset Code / कोड भेजें</span>';
    }
  }
}

/**
 * 6. Handle Reset Password with OTP and New Password
 */
async function handleResetPassword(event) {
  if (event && event.preventDefault) event.preventDefault();
  clearAuthAlert();

  const emailInput = document.getElementById('resetEmail');
  const tokenInput = document.getElementById('resetOtpCode');
  const newPwdInput = document.getElementById('resetPassword');
  const confirmPwdInput = document.getElementById('resetConfirmPassword');
  const submitBtn = document.getElementById('resetSubmitBtn');

  const email = emailInput ? emailInput.value.trim() : '';
  const token = tokenInput ? tokenInput.value.trim() : '';
  const newPassword = newPwdInput ? newPwdInput.value : '';
  const confirmPassword = confirmPwdInput ? confirmPwdInput.value : '';

  if (!email || !token || !newPassword || !confirmPassword) {
    showAuthAlert('Please fill in all fields.', 'error');
    return;
  }

  if (newPassword.length < 6) {
    showAuthAlert('New password must be at least 6 characters long.', 'error');
    newPwdInput.focus();
    return;
  }

  if (newPassword !== confirmPassword) {
    showAuthAlert('Passwords do not match. Please re-enter carefully.', 'error');
    confirmPwdInput.focus();
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin me-2"></i> Updating Password...';
  }

  try {
    // 1. Verify OTP for password recovery
    const { error: otpError } = await window.supabaseClient.auth.verifyOtp({
      email: email,
      token: token,
      type: 'recovery'
    });

    if (otpError) {
      showAuthAlert('Invalid or expired recovery code. Please request a new code.', 'error');
      return;
    }

    // 2. Update user password
    const { error: updateError } = await window.supabaseClient.auth.updateUser({
      password: newPassword
    });

    if (updateError) {
      showAuthAlert(updateError.message || 'Unable to update password. Please try again.', 'error');
      return;
    }

    // Success!
    switchAuthView('login');
    showAuthAlert('Password updated successfully! Please sign in with your new password.', 'success');

  } catch (err) {
    console.error('Reset password error:', err);
    showAuthAlert('Network error while resetting password.', 'error');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<i class="fa-solid fa-lock"></i> <span>Update Password &amp; Sign In</span>';
    }
  }
}

/**
 * 7. Farmer Logout
 */
async function triggerLogout() {
  if (confirm('Are you sure you want to sign out of your AgriTwin farmer account?')) {
    try {
      if (window.supabaseClient) {
        await window.supabaseClient.auth.signOut();
      }
    } catch (e) {
      console.warn('Sign out warning:', e);
    }
    window.agriTwinDb.clearSession();
    await syncDataFromStore();
    showAuthScreen('login');
    if (window.showToast) window.showToast('You have signed out safely.', 'info', 2500);
  }
}

function handleLogout() {
  triggerLogout();
}

function openLoginModal() {
  showAuthScreen('login');
}

function openSignupModal() {
  showAuthScreen('signup');
}


// ================= Step 1 Risk Engine & Open-Meteo Integration =================

function initAppStoreAndRiskEngine() {
  if (!window.AppState) return;

  const state = window.AppState.getState();
  
  // 1. Restore Theme & Language
  if (state.theme) {
    currentTheme = state.theme;
    document.documentElement.setAttribute('data-theme', currentTheme);
    const themeIcon = document.getElementById('themeIcon');
    if (themeIcon) themeIcon.className = currentTheme === 'light' ? 'fa-solid fa-circle-half-stroke' : 'fa-solid fa-sun';
  }

  const effectiveLang = localStorage.getItem('agriTwin_lang') || state.lang || 'en';
  if (effectiveLang) {
    if (currentLang !== effectiveLang) {
      changeLanguage(effectiveLang, true);
    } else {
      updateTranslations();
    }
  } else {
    updateTranslations();
  }

  // 2. Fetch Open-Meteo Weather
  const lat = state.farmerProfile ? state.farmerProfile.lat : 30.9010;
  const lng = state.farmerProfile ? state.farmerProfile.lng : 75.8573;
  fetchOpenMeteoWeather(lat, lng);

  // 3. Subscribe Risk UI to AppState updates
  window.AppState.subscribe(() => {
    renderRiskEngineUI();
  });

  // 4. Initial Render
  renderRiskEngineUI();
}

async function fetchOpenMeteoWeather(lat = 30.9010, lng = 75.8573) {
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true&hourly=relativehumidity_2m,rain`;
    const resp = await fetch(url);
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.current_weather) {
        const temp = Math.round(data.current_weather.temperature);
        const humidity = data.hourly && data.hourly.relativehumidity_2m ? data.hourly.relativehumidity_2m[0] : 86;
        const rain = data.current_weather.weathercode >= 50;

        window.AppState.updateState({
          weather: {
            ...window.AppState.getState().weather,
            temp,
            humidity,
            rain,
            windSpeed: data.current_weather.windspeed,
            lastUpdated: new Date().toISOString()
          }
        });
        if (window.showToast) window.showToast(`Open-Meteo Weather Live: ${temp}°C, Humidity ${humidity}%`, 'info', 2500);
      }
    }
  } catch (err) {
    console.warn('[OpenMeteo] Weather fetch fallback:', err.message);
  }
}

function renderRiskEngineUI() {
  if (!window.RiskEngine || !window.AppState) return;

  const state = window.AppState.getState();
  const profile = state.farmerProfile || {};
  const weather = state.weather || {};
  const soilMoisture = state.soilMoisture || {};

  const inputs = {
    crop: profile.crop || 'Wheat',
    growthStage: profile.growthStage || 'Tillering',
    temp: weather.temp,
    humidity: weather.humidity,
    rain: weather.rain,
    soilMoisture: soilMoisture.value,
    historicalScans: state.scanHistory || [],
    outbreakReports: state.outbreakReports || [],
    radiusKm: state.radiusKm || 25
  };

  const risk = window.RiskEngine.evaluateRisk(inputs);
  window.AppState.state.riskResult = risk;

  // Level & Score Badge
  const levelTextEl = document.getElementById('riskLevelText');
  const levelBadgeEl = document.getElementById('riskLevelBadge');
  if (levelTextEl) levelTextEl.innerText = `${risk.level} Risk (${risk.score}/100)`;
  if (levelBadgeEl) {
    const icon = risk.level === 'High' ? 'fa-triangle-exclamation' : (risk.level === 'Moderate' ? 'fa-triangle-exclamation' : 'fa-shield-halved');
    levelBadgeEl.className = `risk-score-badge risk-level-${risk.level.toLowerCase()}`;
    levelBadgeEl.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${risk.level} Risk (${risk.score}/100)</span>`;
  }

  // Risk Meter Fill
  const fillEl = document.getElementById('riskMeterFill');
  if (fillEl) {
    fillEl.style.width = `${Math.min(100, Math.max(5, risk.score))}%`;
  }

  // Partial Data Warning Banner
  const partialBanner = document.getElementById('partialDataBanner');
  const partialText = document.getElementById('partialDataText');
  if (partialBanner && partialText) {
    if (risk.isPartialData) {
      partialBanner.style.display = 'block';
      partialText.innerText = `Partial Data — missing: ${risk.missingInputs.join(', ')}`;
    } else {
      partialBanner.style.display = 'none';
    }
  }

  // Top Threat Issue
  const topIssue = (risk.topPossibleIssues || [])[0];
  const topNameEl = document.getElementById('topThreatName');
  const topScoreEl = document.getElementById('topThreatScore');
  const topDescEl = document.getElementById('topThreatDesc');

  if (topIssue) {
    if (topNameEl) topNameEl.innerText = `${topIssue.name}`;
    if (topScoreEl) {
      topScoreEl.innerText = `Risk ${topIssue.riskScore}%`;
      topScoreEl.className = `badge badge-${topIssue.severity === 'High' ? 'danger' : (topIssue.severity === 'Moderate' ? 'warning' : 'success')}`;
    }
    if (topDescEl) topDescEl.innerText = topIssue.reasons.length > 0 ? topIssue.reasons.join(' • ') : `Monitored under ${risk.crop} lifecycle.`;
  }

  // "Why this risk" - Improved Farmer-Friendly Explanation
  const explanationContainer = document.getElementById('riskReasonsExplanation');
  const chipsContainer = document.getElementById('riskReasonChips');
  
  if (explanationContainer) {
    let explanationHtml = '<div style="font-size:0.85rem; color:var(--text-main); line-height:1.6;">';
    
    // Weather factors
    const temp = weather.temp || 14;
    const humidity = weather.humidity || 86;
    const hasRain = weather.rain || false;
    
    if (temp >= 10 && temp <= 18) {
      explanationHtml += `<div style="margin-bottom:8px;"><i class="fa-solid fa-temperature-half" style="color:var(--badge-medium);"></i> <strong>Temperature ${temp}°C:</strong> Cool weather favors rust and mildew diseases.</div>`;
    } else if (temp > 25) {
      explanationHtml += `<div style="margin-bottom:8px;"><i class="fa-solid fa-temperature-high" style="color:#d97706;"></i> <strong>Temperature ${temp}°C:</strong> Warm weather increases pest activity.</div>`;
    }
    
    if (humidity >= 80) {
      explanationHtml += `<div style="margin-bottom:8px;"><i class="fa-solid fa-droplet" style="color:#3b82f6;"></i> <strong>Humidity ${humidity}%:</strong> High humidity creates ideal conditions for fungal diseases to spread.</div>`;
    } else if (humidity >= 60) {
      explanationHtml += `<div style="margin-bottom:8px;"><i class="fa-solid fa-droplet" style="color:var(--primary-mint);"></i> <strong>Humidity ${humidity}%:</strong> Moderate moisture in air - watch for early symptoms.</div>`;
    }
    
    if (hasRain) {
      explanationHtml += `<div style="margin-bottom:8px;"><i class="fa-solid fa-cloud-rain" style="color:#3b82f6;"></i> <strong>Rainfall:</strong> Wet leaves help disease spores germinate and spread faster.</div>`;
    }
    
    // Crop stage
    if (profile.growthStage) {
      explanationHtml += `<div style="margin-bottom:8px;"><i class="fa-solid fa-leaf" style="color:var(--primary-mint);"></i> <strong>Growth Stage (${profile.growthStage}):</strong> Your crop is at a vulnerable stage for certain diseases.</div>`;
    }
    
    // Soil moisture
    const moisture = soilMoisture.value || 68;
    if (moisture > 70) {
      explanationHtml += `<div style="margin-bottom:8px;"><i class="fa-solid fa-mountain-sun" style="color:#8b5cf6;"></i> <strong>Soil Moisture ${moisture}%:</strong> Wet soil can encourage root diseases and create favorable conditions.</div>`;
    }
    
    // Nearby reports
    const nearbyCount = (risk.reasons || []).filter(r => r.toLowerCase().includes('report')).length;
    if (nearbyCount > 0) {
      explanationHtml += `<div style="margin-bottom:8px;"><i class="fa-solid fa-users" style="color:#dc2626;"></i> <strong>Nearby Farms:</strong> Other farmers in your area have reported similar issues - disease may be spreading.</div>`;
    } else {
      explanationHtml += `<div style="margin-bottom:8px;"><i class="fa-solid fa-circle-check" style="color:var(--primary-mint);"></i> <strong>Nearby Farms:</strong> No disease reports from neighboring farms yet.</div>`;
    }
    
    // Historical data
    const scanHistory = window.AppState ? window.AppState.getState().scanHistory : [];
    if (scanHistory && scanHistory.length > 0) {
      explanationHtml += `<div style="margin-bottom:0;"><i class="fa-solid fa-clock-rotate-left" style="color:#f59e0b;"></i> <strong>Your History:</strong> You had ${scanHistory.length} past scan(s) - staying alert is important.</div>`;
    } else {
      explanationHtml += `<div style="margin-bottom:0;"><i class="fa-solid fa-seedling" style="color:var(--primary-mint);"></i> <strong>Your History:</strong> No previous disease detected - keep monitoring regularly.</div>`;
    }
    
    explanationHtml += '</div>';
    explanationContainer.innerHTML = explanationHtml;
  }
  
  if (chipsContainer) {
    let chipsHtml = '';
    (risk.reasons || []).forEach(reason => {
      let icon = 'fa-circle-info';
      if (reason.toLowerCase().includes('humidity')) icon = 'fa-droplet';
      else if (reason.toLowerCase().includes('temp')) icon = 'fa-temperature-half';
      else if (reason.toLowerCase().includes('stage')) icon = 'fa-leaf';
      else if (reason.toLowerCase().includes('report')) icon = 'fa-users';
      else if (reason.toLowerCase().includes('soil')) icon = 'fa-mountain-sun';
      else if (reason.toLowerCase().includes('scan') || reason.toLowerCase().includes('history')) icon = 'fa-clock-rotate-left';

      chipsHtml += `<span class="risk-chip"><i class="fa-solid ${icon}"></i> ${reason}</span>`;
    });
    chipsContainer.innerHTML = chipsHtml;
  }

  // Sync UI Control Displays
  const ctrlHumidityVal = document.getElementById('riskCtrlHumidityVal');
  const ctrlHumidity = document.getElementById('riskCtrlHumidity');
  const ctrlMoistureVal = document.getElementById('riskCtrlMoistureVal');
  const ctrlMoisture = document.getElementById('riskCtrlMoisture');
  const ctrlStage = document.getElementById('riskCtrlStage');

  if (ctrlHumidityVal && weather.humidity !== undefined) ctrlHumidityVal.innerText = `${weather.humidity}%`;
  if (ctrlHumidity && weather.humidity !== undefined) ctrlHumidity.value = weather.humidity;
  if (ctrlMoistureVal && soilMoisture.value !== undefined) ctrlMoistureVal.innerText = `${soilMoisture.value}%`;
  if (ctrlMoisture && soilMoisture.value !== undefined) ctrlMoisture.value = soilMoisture.value;
  if (ctrlStage && profile.growthStage) ctrlStage.value = profile.growthStage;

  // Step 2 Crop Health Hero Sync
  const heroCropName = document.getElementById('heroCropName');
  const heroRiskBadge = document.getElementById('heroRiskBadge');
  const heroTopIssueName = document.getElementById('heroTopIssueName');
  const cropHealthChips = document.getElementById('cropHealthReasonChips');

  if (heroCropName) heroCropName.innerText = (profile.crop || 'WHEAT').toUpperCase();
  if (heroRiskBadge) {
    const icon = risk.level === 'High' ? 'fa-triangle-exclamation' : (risk.level === 'Moderate' ? 'fa-triangle-exclamation' : 'fa-shield-halved');
    heroRiskBadge.className = `risk-score-badge risk-level-${risk.level.toLowerCase()}`;
    heroRiskBadge.innerHTML = `<i class="fa-solid ${icon}"></i> <span>${risk.level.toUpperCase()} DISEASE RISK (${risk.score}/100)</span>`;
  }
  if (heroTopIssueName) {
    heroTopIssueName.innerText = topIssue ? `Possible: ${topIssue.name}` : 'No immediate threat detected';
  }
  if (cropHealthChips && chipsContainer) {
    cropHealthChips.innerHTML = chipsContainer.innerHTML;
  }
}

function startStep3CropScanner() {
  switchScreen('cropHealth');
  // Open the scanner tile on the new layout
  if (window.toggleChSection) toggleChSection('scanner', true);
  if (window.showToast) window.showToast('Crop Scanner ready — upload or take a photo.', 'info', 2000);
}

function handleRiskParameterChange() {
  const ctrlHumidity = document.getElementById('riskCtrlHumidity');
  const ctrlMoisture = document.getElementById('riskCtrlMoisture');
  const ctrlStage = document.getElementById('riskCtrlStage');
  const ctrlRadius = document.getElementById('riskCtrlRadius');

  const humidity = ctrlHumidity ? Number(ctrlHumidity.value) : 86;
  const moisture = ctrlMoisture ? Number(ctrlMoisture.value) : 68;
  const stage = ctrlStage ? ctrlStage.value : 'Tillering';
  const radius = ctrlRadius ? Number(ctrlRadius.value) : 25;

  window.AppState.updateState({
    weather: {
      ...window.AppState.getState().weather,
      humidity
    },
    soilMoisture: {
      value: moisture,
      isManual: true,
      lastUpdated: new Date().toISOString()
    },
    farmerProfile: {
      ...window.AppState.getState().farmerProfile,
      growthStage: stage
    },
    radiusKm: radius
  });

  renderRiskEngineUI();
  if (window.showToast) window.showToast('Risk parameters recalculated live!', 'info', 1800);
}

// Open Risk Simulator Modal
function openRiskSimulatorModal() {
  const state = window.AppState ? window.AppState.getState() : null;
  
  if (state) {
    const simHumidity = document.getElementById('simHumidity');
    const simMoisture = document.getElementById('simMoisture');
    const simStage = document.getElementById('simStage');
    const simRadius = document.getElementById('simRadius');
    
    if (simHumidity) simHumidity.value = state.weather?.humidity || 86;
    if (simMoisture) simMoisture.value = state.soilMoisture?.value || 68;
    if (simStage) simStage.value = state.farmerProfile?.growthStage || 'Tillering';
    if (simRadius) simRadius.value = state.radiusKm || 25;
    
    // Update displayed values
    if (document.getElementById('simHumidityVal')) document.getElementById('simHumidityVal').innerText = (state.weather?.humidity || 86) + '%';
    if (document.getElementById('simMoistureVal')) document.getElementById('simMoistureVal').innerText = (state.soilMoisture?.value || 68) + '%';
  }
  
  const modal = document.getElementById('riskSimulatorModal');
  if (modal) modal.classList.add('active');
}

// Save Risk Simulator Settings
function saveRiskSimulatorSettings() {
  const simHumidity = document.getElementById('simHumidity');
  const simMoisture = document.getElementById('simMoisture');
  const simStage = document.getElementById('simStage');
  const simRadius = document.getElementById('simRadius');

  const humidity = simHumidity ? Number(simHumidity.value) : 86;
  const moisture = simMoisture ? Number(simMoisture.value) : 68;
  const stage = simStage ? simStage.value : 'Tillering';
  const radius = simRadius ? Number(simRadius.value) : 25;

  window.AppState.updateState({
    weather: {
      ...window.AppState.getState().weather,
      humidity
    },
    soilMoisture: {
      value: moisture,
      isManual: true,
      lastUpdated: new Date().toISOString()
    },
    farmerProfile: {
      ...window.AppState.getState().farmerProfile,
      growthStage: stage
    },
    radiusKm: radius
  });

  renderRiskEngineUI();
  if (window.renderHomeDashboard) renderHomeDashboard();
  
  closeModal('riskSimulatorModal');
  
  if (window.showToast) window.showToast('Risk settings updated successfully!', 'success', 2000);
}

window.openRiskSimulatorModal = openRiskSimulatorModal;
window.saveRiskSimulatorSettings = saveRiskSimulatorSettings;

function addSimulatedOutbreakReport() {
  const state = window.AppState.getState();
  const reports = state.outbreakReports || [];

  const newReport = {
    id: `rep_${Date.now()}`,
    crop: state.farmerProfile.crop || 'Wheat',
    diseaseId: 'wheat_yellow_rust',
    diseaseName: 'Yellow Rust (Stripe Rust)',
    reporterName: 'Nearby Farm Alert',
    lat: 30.9100,
    lng: 75.8600,
    distanceKm: 12.0,
    date: new Date().toISOString().split('T')[0],
    severity: 'High'
  };

  window.AppState.updateState({
    outbreakReports: [newReport, ...reports]
  });

  renderRiskEngineUI();
  if (window.showToast) window.showToast('Outbreak report added within 12 km! Risk score updated.', 'warning', 3500);
}



// ============================================
// HOME DASHBOARD RENDERING
// ============================================

/**
 * Render Home Dashboard with Farmer-Friendly Content
 */
function renderHomeDashboard() {
  // Update location and weather in farmer header
  const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : null;
  if (profile) {
    const nameEl = document.getElementById('homeFarmerName');
    if (nameEl) {
      nameEl.innerText = getFarmerGreeting(profile.name || 'Arsh');
    }

    const locationEl = document.getElementById('homeFarmerLocation');
    const weatherEl = document.getElementById('homeFarmerWeather');
    
    if (locationEl) {
      const shortLocationStr = formatFarmerLocation(profile, true);
      if (profile.isLiveLocation) {
        locationEl.innerHTML = `<span style="display:inline-flex; align-items:center; gap:5px;"><span class="res-pulse-dot" style="display:inline-block; width:7px; height:7px; background:#10b981; border-radius:50%;"></span> ${shortLocationStr}</span>`;
      } else {
        locationEl.innerText = shortLocationStr;
      }
    }
    
    // Get current weather from state or default
    const state = window.AppState ? window.AppState.getState() : null;
    const weather = state ? state.weather : { temp: 28, condition: 'Sunny' };
    if (weatherEl) {
      weatherEl.innerText = `${weather.temp}°C`;
    }
  }

  // Render Farm Health Summary
  renderFarmHealthSummary();

  // Render Daily Tasks directly below Farm Health Summary
  if (window.renderHomeDailyTasks) {
    window.renderHomeDailyTasks();
  } else if (window.renderHomeCriticalTasks) {
    window.renderHomeCriticalTasks();
  }

  // Render Crop Health Status
  renderCropHealthStatus();

  // Render Water Status
  renderWaterStatus();

  // Update risk engine UI
  if (window.renderRiskEngineUI) {
    window.renderRiskEngineUI();
  }
}

/**
 * Render Farm Health Summary Card
 */
function renderFarmHealthSummary() {
  const container = document.getElementById('farmHealthContent');
  const badge = document.getElementById('farmHealthBadge');
  if (!container) return;

  const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : null;
  const digitalTwin = window.agriTwinDb ? window.agriTwinDb.data.digitalTwin : null;

  if (!digitalTwin) {
    container.innerHTML = `<p style="font-size:0.82rem; color:var(--text-muted);">Loading farm data...</p>`;
    return;
  }

  const healthScore = digitalTwin.farmHealthScore || 92;
  let healthStatus = 'Good';
  let healthClass = 'badge-success';
  
  if (healthScore >= 90) {
    healthStatus = 'Excellent';
    healthClass = 'badge-success';
  } else if (healthScore >= 75) {
    healthStatus = 'Good';
    healthClass = 'badge-success';
  } else if (healthScore >= 60) {
    healthStatus = 'Fair';
    healthClass = 'badge-warning';
  } else {
    healthStatus = 'Needs Attention';
    healthClass = 'badge-danger';
  }

  if (badge) {
    badge.className = `badge ${healthClass}`;
    badge.innerText = window.t(healthStatus.toLowerCase(), healthStatus);
  }

  container.innerHTML = `
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-bottom:10px;">
      <div style="background:var(--header-bg); padding:10px; border-radius:12px; border:1px solid var(--card-border);">
        <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700;">${window.t('healthScoreLabel', 'Health Score')}</div>
        <div style="font-size:1.2rem; font-weight:800; color:var(--primary-mint);">${healthScore}/100</div>
      </div>
      <div style="background:var(--header-bg); padding:10px; border-radius:12px; border:1px solid var(--card-border);">
        <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700;">${window.t('farmArea', 'Farm Area')}</div>
        <div style="font-size:1.2rem; font-weight:800; color:var(--primary-mint);">${profile ? profile.farmArea : 4.5} ${window.t('acres', 'Acres')}</div>
      </div>
    </div>
    <div style="font-size:0.82rem; color:var(--text-main); line-height:1.5;">
      <strong>${profile ? profile.crop : 'BT Cotton'}</strong> ${window.t('isInStage', 'is in')} <strong>${profile ? profile.cropStage : 'Flowering Stage'}</strong>. 
      ${window.t('overallFarmCondition', 'Overall farm condition is')} <strong>${window.t(healthStatus.toLowerCase(), healthStatus)}</strong>.
    </div>
  `;
}

/**
 * Render Crop Health Status Card
 */
function renderCropHealthStatus() {
  const container = document.getElementById('cropHealthContent');
  if (!container) return;

  const state = window.AppState ? window.AppState.getState() : null;
  const scanHistory = state ? state.scanHistory : [];
  const profile = window.agriTwinDb ? window.agriTwinDb.data.profile : null;

  const latestScan = scanHistory && scanHistory.length > 0 ? scanHistory[0] : null;

  if (latestScan && latestScan.diagnosis) {
    const severityClass = latestScan.severity === 'Critical' || latestScan.severity === 'Severe' ? 'badge-danger' : 
                         latestScan.severity === 'Moderate' ? 'badge-warning' : 'badge-success';
    
    container.innerHTML = `
      <div style="background:var(--header-bg); padding:12px; border-radius:12px; border:1px solid var(--card-border); margin-bottom:10px;">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <div>
            <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700;">${window.t('lastScan', 'Last Scan')}</div>
            <div style="font-size:0.88rem; font-weight:800; color:var(--text-main); margin-top:2px;">${latestScan.diagnosis}</div>
          </div>
          <span class="badge ${severityClass}">${window.t(latestScan.severity ? latestScan.severity.toLowerCase() : 'normal', latestScan.severity)}</span>
        </div>
        <div style="font-size:0.76rem; color:var(--text-muted); margin-top:6px;">${latestScan.date}</div>
      </div>
      <div style="font-size:0.82rem; color:var(--text-main);">
        ${latestScan.severity === 'Early' || latestScan.severity === 'Low' ? 
          `✓ ${window.t('earlyDetectionAction', 'Early detection - Take preventive action now')}` : 
          `⚠ ${window.t('actionRequired', 'Action required - Check management plan')}`}
      </div>
    `;
  } else {
    container.innerHTML = `
      <div style="background:var(--light-mint-bg); padding:12px; border-radius:12px; text-align:center;">
        <i class="fa-solid fa-circle-check" style="color:var(--primary-mint); font-size:1.5rem; margin-bottom:8px;"></i>
        <div style="font-size:0.88rem; font-weight:700; color:var(--text-main);">${window.t('noIssuesDetected', 'No Issues Detected')}</div>
        <div style="font-size:0.76rem; color:var(--text-muted); margin-top:4px;">
          ${window.t('cropHealthyRegularScan', 'Your crop looks healthy. Scan regularly to stay safe.')}
        </div>
      </div>
    `;
  }
}

/**
 * Render Water Status Card
 */
function renderWaterStatus() {
  const container = document.getElementById('waterStatusContent');
  if (!container) return;

  const state = window.AppState ? window.AppState.getState() : null;
  const soilMoisture = state ? state.soilMoisture : { value: 68 };
  const digitalTwin = window.agriTwinDb ? window.agriTwinDb.data.digitalTwin : null;

  const moistureValue = soilMoisture.value || 68;
  let moistureStatus = 'Optimal';
  let moistureClass = 'text-success';
  let moistureIcon = 'fa-circle-check';
  let actionText = 'Soil moisture is in good range.';

  if (moistureValue < 40) {
    moistureStatus = 'Low - Irrigate Soon';
    moistureClass = 'badge-danger';
    moistureIcon = 'fa-triangle-exclamation';
    actionText = '⚠ Irrigation needed within 24 hours';
  } else if (moistureValue < 55) {
    moistureStatus = 'Moderate';
    moistureClass = 'badge-warning';
    moistureIcon = 'fa-circle-info';
    actionText = 'Plan irrigation in next 2-3 days';
  } else if (moistureValue > 85) {
    moistureStatus = 'High';
    moistureClass = 'badge-warning';
    moistureIcon = 'fa-circle-info';
    actionText = 'Good moisture level - skip irrigation';
  } else {
    moistureStatus = 'Optimal';
    moistureClass = 'badge-success';
  }

  container.innerHTML = `
    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:10px; margin-bottom:10px;">
      <div style="background:var(--header-bg); padding:10px; border-radius:12px; border:1px solid var(--card-border);">
        <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700;">${window.t('metricSoilMoisture', 'Soil Moisture')}</div>
        <div style="font-size:1.2rem; font-weight:800; color:var(--primary-mint);">${moistureValue}%</div>
      </div>
      <div style="background:var(--header-bg); padding:10px; border-radius:12px; border:1px solid var(--card-border);">
        <div style="font-size:0.72rem; color:var(--text-muted); font-weight:700;">${window.t('statusLabel', 'Status')}</div>
        <div style="font-size:0.88rem; font-weight:800; color:var(--text-main);">${window.t(moistureStatus.toLowerCase(), moistureStatus)}</div>
      </div>
    </div>
    <div style="font-size:0.82rem; color:var(--text-main);">
      ${window.t('soilMoistureGoodRange', actionText)}
    </div>
  `;
}

// Initialize home dashboard on page load
if (typeof window !== 'undefined') {
  window.renderHomeDashboard = renderHomeDashboard;
  window.renderFarmHealthSummary = renderFarmHealthSummary;
  window.renderCropHealthStatus = renderCropHealthStatus;
  window.renderWaterStatus = renderWaterStatus;
}

// ── DIGITAL TWIN — Accordion Group Toggle ─────────────────────────────────────
/**
 * Toggle a Digital Twin group open/closed.
 * Only one group can be fully open; others collapse when a new one opens,
 * but Farm Details starts open by default.
 */
function toggleDtwinGroup(groupId) {
  const body    = document.getElementById(`dtwinBody-${groupId}`);
  const chevron = document.getElementById(`dtwinChevron-${groupId}`);
  const header  = body?.previousElementSibling;
  if (!body) return;

  const isOpen = body.style.display !== 'none';

  // Close all groups first
  ['farmDetails','crop','water','weather','risk','action'].forEach(id => {
    const b = document.getElementById(`dtwinBody-${id}`);
    const c = document.getElementById(`dtwinChevron-${id}`);
    const h = b?.previousElementSibling;
    if (b) b.style.display = 'none';
    if (c) { c.classList.remove('fa-chevron-up'); c.classList.add('fa-chevron-down'); }
    if (h) h.setAttribute('aria-expanded', 'false');
  });

  // If it was closed, open it now
  if (!isOpen) {
    body.style.display = 'block';
    if (chevron) { chevron.classList.remove('fa-chevron-down'); chevron.classList.add('fa-chevron-up'); }
    if (header)  header.setAttribute('aria-expanded', 'true');

    // Render the dashboard so JS-populated containers are filled
    if (window.renderDigitalTwinDashboard) window.renderDigitalTwinDashboard();
  }
}

window.toggleDtwinGroup = toggleDtwinGroup;

// ── CROP HEALTH — Section & Sub-group Toggles ─────────────────────────────────

/**
 * Toggle a primary Crop Health section (scanner or pest).
/**
 * Switch Tab in Redesigned Crop Health Screen
 * @param {'scanner'|'pest'|'outbreak'|'history'} tabId
 */
function switchCropHealthTab(tabId) {
  const tabs = ['scanner', 'pest', 'outbreak', 'history'];

  // Stop live camera if switching away from scanner studio tab
  if (tabId !== 'scanner' && typeof window.stopScannerCamera === 'function') {
    window.stopScannerCamera();
  }
  
  // Hide all sections and deactivate tab buttons
  tabs.forEach(t => {
    const sec = document.getElementById(`chSection-${t}`);
    const btn = document.getElementById(`chTabBtn-${t}`);
    if (sec) sec.style.display = 'none';
    if (btn) {
      btn.classList.remove('active');
      btn.setAttribute('aria-selected', 'false');
    }
  });

  // Activate chosen tab
  const activeSec = document.getElementById(`chSection-${tabId}`);
  const activeBtn = document.getElementById(`chTabBtn-${tabId}`);
  if (activeSec) {
    activeSec.style.display = 'block';
    
    // Trigger relevant render actions
    if (tabId === 'history') {
      if (window.renderScanHistoryUI) window.renderScanHistoryUI();
      if (window.renderCropHealthTimelineUI) window.renderCropHealthTimelineUI();
    }
    if (tabId === 'outbreak') {
      if (window.renderCommunityOutbreaksUI) window.renderCommunityOutbreaksUI();
      if (window.initOutbreakMap) setTimeout(window.initOutbreakMap, 200);
    }
  }
  if (activeBtn) {
    activeBtn.classList.add('active');
    activeBtn.setAttribute('aria-selected', 'true');
  }
}

/**
 * Backwards-compatible toggle for Crop Health sections
 * @param {string} sectionId  'scanner' | 'pest' | 'outbreak' | 'history'
 * @param {boolean} [forceOpen]
 */
function toggleChSection(sectionId, forceOpen) {
  if (sectionId === 'scanner' || sectionId === 'pest' || sectionId === 'outbreak' || sectionId === 'history') {
    switchCropHealthTab(sectionId);
    return;
  }
}

/**
 * Backwards-compatible toggle for Crop Health sub-groups
 * @param {string} groupId  'scanHistory' | 'healthHistory'
 * @param {boolean} [forceOpen]
 */
function toggleChSubGroup(groupId, forceOpen) {
  if (groupId === 'scanHistory') {
    switchCropHealthTab('history');
    return;
  }
  if (groupId === 'healthHistory') {
    switchCropHealthTab('outbreak');
    return;
  }
}

window.switchCropHealthTab = switchCropHealthTab;
window.toggleChSection  = toggleChSection;
window.toggleChSubGroup = toggleChSubGroup;
window.triggerSettingsPhotoUpload = triggerSettingsPhotoUpload;
window.handleSettingsPhotoSelect  = handleSettingsPhotoSelect;
window.cancelSettingsPhotoUpload  = cancelSettingsPhotoUpload;
window.saveSettingsPhotoUpload    = saveSettingsPhotoUpload;
window.updateAllFarmerAvatars     = updateAllFarmerAvatars;
