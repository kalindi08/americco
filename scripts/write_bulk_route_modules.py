"""Legacy sketches only. Keep generated examples separate from the edited routes."""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
INDIA_OUT = ROOT / "docs/audit/sketch_india.py"
INTL_OUT = ROOT / "docs/audit/sketch_intl.py"

INDIA = [
    ("delhi-monuments-draft", "Delhi monuments and gardens", "city", "Delhi", "Delhi", "Delhi monuments · gardens · markets", "india-delhi", "india-golden", ["India Gate", "Humayun's Tomb", "Qutub Minar"], "heritage"),
    ("agra-fatehpur-draft", "Agra and Fatehpur Sikri", "culture", "Agra", "Agra", "Agra · Taj precinct · Fatehpur Sikri", "india-agra", "india-golden", ["Agra Fort", "Taj precinct", "Fatehpur Sikri"], "heritage"),
    ("amritsar-golden-temple-draft", "Amritsar and the Golden Temple", "culture", "Amritsar", "Amritsar", "Amritsar · Golden Temple · Wagah road", "india-amritsar", "india-amritsar", ["Golden Temple", "Old city", "Wagah road"], "heritage"),
    ("rishikesh-haridwar-draft", "Rishikesh and Haridwar ghats", "culture", "Haridwar", "Rishikesh", "Haridwar · Rishikesh · Ganges ghats", "india-rishikesh", "india-golden", ["Haridwar ghats", "Rishikesh bridges", "River evening"], "wellness"),
    ("nainital-lakes-draft", "Nainital lake circuit", "mountains", "Nainital", "Nainital", "Nainital · Naini Lake · nearby lakes", "india-nainital", "india-shimla", ["Naini Lake", "Ridge walk", "Nearby lakes"], "family"),
    ("mussoorie-dhanaulti-draft", "Mussoorie and Dhanaulti", "mountains", "Mussoorie", "Mussoorie", "Mussoorie · Camel's Back · Dhanaulti", "india-mussoorie", "india-shimla", ["Mall Road", "Camel's Back", "Dhanaulti"], "family"),
    ("manali-solang-draft", "Manali and Solang valley", "mountains", "Manali", "Manali", "Manali · old town · Solang", "india-manali", "india-shimla", ["Manali old town", "Hadimba precinct", "Solang valley"], "adventure"),
    ("shimla-kufri-draft", "Shimla ridge and Kufri", "mountains", "Shimla", "Shimla", "Shimla Ridge · Mall · Kufri", "india-shimla", "india-shimla", ["The Ridge", "Mall Road", "Kufri"], "family"),
    ("dharamshala-mcleod-draft", "Dharamshala and McLeod Ganj", "mountains", "Dharamshala", "McLeod Ganj", "Dharamshala · McLeod Ganj · tea slopes", "india-dharamshala", "india-shimla", ["McLeod Ganj", "Tea slopes", "Kangra valley"], "wellness"),
    ("ladakh-leh-draft", "Leh palaces and monasteries", "mountains", "Leh", "Leh", "Leh · palace · nearby monasteries", "india-ladakh", "india-ladakh", ["Leh Palace", "Shanti Stupa", "Nearby monastery"], "adventure"),
    ("ladakh-nubra-draft", "Nubra valley from Leh", "mountains", "Leh", "Leh", "Leh · Khardung road · Nubra", "india-ladakh", "india-ladakh", ["Leh acclimatisation", "Nubra dunes", "Diskit"], "adventure"),
    ("kashmir-pahalgam-draft", "Pahalgam and the Lidder valley", "mountains", "Srinagar", "Srinagar", "Srinagar · Pahalgam · Lidder valley", "india-kashmir", "india-kashmir", ["Pahalgam", "Lidder river", "Srinagar return"], "honeymoon"),
    ("darjeeling-tea-draft", "Darjeeling tea and toy-train hills", "mountains", "Darjeeling", "Darjeeling", "Darjeeling · tea gardens · Tiger Hill road", "india-darjeeling", "india-darjeeling", ["Tea gardens", "Mall", "Hill railway"], "heritage"),
    ("sikkim-gangtok-draft", "Gangtok and nearby monasteries", "mountains", "Gangtok", "Gangtok", "Gangtok · monasteries · ridge views", "india-gangtok", "india-darjeeling", ["Gangtok ridge", "Rumtek road", "Local market"], "heritage"),
    ("meghalaya-shillong-draft", "Shillong and the Khasi hills", "mountains", "Shillong", "Shillong", "Shillong · lakes · Khasi hills", "india-shillong", "india-northeast", ["Shillong", "Umiam", "Living-root bridges if open"], "adventure"),
    ("kaziranga-wildlife-draft", "Kaziranga grassland safari", "mountains", "Kaziranga", "Kaziranga", "Kaziranga · grasslands · park ranges", "india-kaziranga", "india-northeast", ["Grassland safari", "Park ranges", "Tea country stop"], "wildlife"),
    ("kolkata-heritage-draft", "Kolkata river and colonial streets", "city", "Kolkata", "Kolkata", "Kolkata · river · heritage streets", "india-kolkata", "india-northeast", ["Victoria Memorial", "College Street", "Hooghly river"], "heritage"),
    ("sundarbans-mangrove-draft", "Sundarbans mangrove creeks", "beach", "Kolkata", "Kolkata", "Kolkata · Sundarbans · mangrove creeks", "india-sundarbans", "india-northeast", ["Creek boat", "Mangrove watch", "Village edge"], "wildlife"),
    ("puri-konark-draft", "Puri shore and Konark", "culture", "Puri", "Puri", "Puri · shore · Konark", "india-puri", "india-tamil", ["Puri shore", "Konark", "Temple town"], "heritage"),
    ("khajuraho-orchha-draft", "Khajuraho temples and Orchha", "culture", "Khajuraho", "Orchha", "Khajuraho · Orchha · Bundelkhand", "india-khajuraho", "india-golden", ["Khajuraho temples", "Orchha palaces", "Betwa river"], "heritage"),
    ("ayodhya-prayagraj-draft", "Ayodhya and Prayagraj ghats", "culture", "Ayodhya", "Prayagraj", "Ayodhya · Prayagraj · river ghats", "india-ayodhya", "india-tamil", ["Ayodhya ghats", "Prayagraj sangam", "Temple streets"], "heritage"),
    ("bodh-gaya-draft", "Bodh Gaya and nearby sites", "culture", "Bodh Gaya", "Bodh Gaya", "Bodh Gaya · Mahabodhi · nearby sites", "india-bodh-gaya", "india-tamil", ["Mahabodhi Temple", "Bodhi tree precinct", "Nearby monasteries"], "heritage"),
    ("lucknow-nawabi-draft", "Lucknow nawabi quarters", "city", "Lucknow", "Lucknow", "Lucknow · imambaras · old bazaars", "india-lucknow", "india-golden", ["Bara Imambara", "Chowk", "Residency"], "heritage"),
    ("jaipur-city-draft", "Jaipur city palaces", "culture", "Jaipur", "Jaipur", "Jaipur · City Palace · Amber road", "jaipur", "india-rajasthan", ["City Palace", "Hawa Mahal", "Amber"], "heritage"),
    ("jaisalmer-desert-draft", "Jaisalmer fort and dunes", "culture", "Jaisalmer", "Jaisalmer", "Jaisalmer fort · old town · dunes", "india-jaisalmer", "india-rajasthan", ["Jaisalmer Fort", "Old town", "Desert dunes"], "adventure"),
    ("pushkar-ajmer-draft", "Pushkar lake and Ajmer", "culture", "Pushkar", "Pushkar", "Pushkar lake · bazaar · Ajmer", "india-pushkar", "india-rajasthan", ["Pushkar Lake", "Bazaar", "Ajmer"], "heritage"),
    ("ranthambore-safari-draft", "Ranthambore forest safari", "mountains", "Ranthambore", "Ranthambore", "Ranthambore · forest gates · fort hill", "india-ranthambore", "india-rajasthan", ["Forest safari", "Fort hill", "Village edge"], "wildlife"),
    ("bikaner-heritage-draft", "Bikaner fort and old city", "culture", "Bikaner", "Bikaner", "Bikaner · Junagarh · old city", "india-bikaner", "india-rajasthan", ["Junagarh Fort", "Old city", "Camel country"], "heritage"),
    ("kutch-rann-draft", "Kutch towns and the Rann", "culture", "Bhuj", "Bhuj", "Bhuj · craft villages · Rann edge", "india-kutch", "india-rajasthan", ["Bhuj", "Craft villages", "Rann edge"], "heritage"),
    ("ahmedabad-modhera-draft", "Ahmedabad and Modhera", "city", "Ahmedabad", "Ahmedabad", "Ahmedabad · old city · Modhera", "india-ahmedabad", "india-rajasthan", ["Old Ahmedabad", "Sabarmati", "Modhera"], "heritage"),
    ("gir-wildlife-draft", "Gir forest and Somnath road", "mountains", "Gir", "Gir", "Gir · forest safari · coastal temple road", "india-gir", "india-rajasthan", ["Gir safari", "Forest edge", "Coastal road"], "wildlife"),
    ("lonavala-draft", "Lonavala and the Western Ghats", "mountains", "Lonavala", "Lonavala", "Lonavala · ghats · viewpoints", "india-mumbai", "india-goa", ["Ghat viewpoints", "Caves if open", "Hill town"], "family"),
    ("hampi-draft", "Hampi ruins and the Tungabhadra", "culture", "Hampi", "Hampi", "Hampi · Virupaksha · river boulders", "india-hampi", "india-tamil", ["Virupaksha", "Royal enclosure", "River boulders"], "heritage"),
    ("mysore-coorg-draft", "Mysore palaces and Coorg coffee", "culture", "Mysore", "Coorg", "Mysore · Coorg · coffee hills", "india-mysore", "india-tamil", ["Mysore Palace", "Chamundi", "Coffee hills"], "heritage"),
    ("chikmagalur-draft", "Chikmagalur coffee hills", "mountains", "Chikmagalur", "Chikmagalur", "Chikmagalur · coffee estates · viewpoints", "india-coorg", "india-tamil", ["Coffee estates", "Hill viewpoints", "Town market"], "wellness"),
    ("pondicherry-draft", "Pondicherry seafront and old town", "city", "Pondicherry", "Pondicherry", "Pondicherry · seafront · Tamil and French quarters", "india-pondicherry", "india-tamil", ["Seafront", "White Town", "Auroville edge"], "wellness"),
    ("mahabalipuram-draft", "Mahabalipuram shore temples", "culture", "Mahabalipuram", "Mahabalipuram", "Mahabalipuram · shore temple · rock reliefs", "india-tamil", "india-tamil", ["Shore Temple", "Rock reliefs", "Beach"], "heritage"),
    ("ooty-nilgiris-draft", "Ooty and the Nilgiri hills", "mountains", "Ooty", "Ooty", "Ooty · lake · Nilgiri railway", "india-ooty", "india-tamil", ["Ooty Lake", "Botanical garden", "Nilgiri railway"], "family"),
    ("kodaikanal-draft", "Kodaikanal lake and cliffs", "mountains", "Kodaikanal", "Kodaikanal", "Kodaikanal · lake · Coaker's Walk", "india-ooty", "india-tamil", ["Kodai Lake", "Coaker's Walk", "Pine woods"], "family"),
    ("madurai-rameswaram-draft", "Madurai and Rameswaram", "culture", "Madurai", "Rameswaram", "Madurai · Rameswaram · island road", "india-madurai", "india-tamil", ["Meenakshi Temple", "Rameswaram", "Island road"], "heritage"),
    ("kanyakumari-draft", "Kanyakumari and the southern cape", "beach", "Kanyakumari", "Kanyakumari", "Kanyakumari · cape · shore temples", "india-kanyakumari", "india-tamil", ["Cape shore", "Sunrise point", "Nearby temples"], "heritage"),
    ("munnar-thekkady-draft", "Munnar tea and Thekkady", "mountains", "Munnar", "Thekkady", "Munnar · tea estates · Thekkady", "india-munnar", "india-kerala", ["Tea estates", "Munnar town", "Thekkady lake"], "honeymoon"),
    ("wayanad-draft", "Wayanad hills and forests", "mountains", "Wayanad", "Wayanad", "Wayanad · hills · forest edge", "india-wayanad", "india-kerala", ["Wayanad hills", "Caves if open", "Forest edge"], "adventure"),
    ("alleppey-kumarakom-draft", "Alleppey and Kumarakom backwaters", "beach", "Alleppey", "Kumarakom", "Alleppey · backwaters · Kumarakom", "india-alleppey", "india-kerala", ["Canal boat", "Village banks", "Kumarakom"], "honeymoon"),
    ("kovalam-varkala-draft", "Kovalam and Varkala cliffs", "beach", "Kovalam", "Varkala", "Kovalam · shore · Varkala cliff", "india-varkala", "india-kerala-mmt", ["Kovalam beach", "Cliff path", "Varkala shore"], "wellness"),
    ("hyderabad-draft", "Hyderabad forts and old city", "city", "Hyderabad", "Hyderabad", "Hyderabad · Charminar · Golconda", "india-hyderabad", "india-tamil", ["Charminar", "Golconda", "Old city"], "heritage"),
    ("tirupati-draft", "Tirupati and Tirumala", "culture", "Tirupati", "Tirupati", "Tirupati · Tirumala · temple town", "india-tirupati", "india-tamil", ["Tirumala", "Tirupati town", "Nearby hills"], "heritage"),
    ("araku-vizag-draft", "Visakhapatnam and Araku valley", "beach", "Visakhapatnam", "Araku", "Vizag shore · ghat road · Araku", "india", "india-tamil", ["Vizag shore", "Ghat road", "Araku valley"], "family"),
    ("udaipur-city-draft", "Udaipur lakes and old city", "culture", "Udaipur", "Udaipur", "Udaipur · Lake Pichola · old city", "india-udaipur", "india-rajasthan", ["Lake Pichola", "City Palace", "Old city lanes"], "honeymoon"),
    ("jodhpur-city-draft", "Jodhpur fort and blue city", "culture", "Jodhpur", "Jodhpur", "Jodhpur · Mehrangarh · old city", "india-jodhpur", "india-rajasthan", ["Mehrangarh", "Blue city", "Clock tower market"], "heritage"),
    ("spiti-valley-draft", "Spiti valley monasteries", "mountains", "Kaza", "Kaza", "Kaza · Key · Spiti villages", "india-spiti", "india-ladakh", ["Key Monastery", "Kaza", "High villages"], "adventure"),
    ("chopta-tungnath-draft", "Chopta meadows and Tungnath road", "mountains", "Chopta", "Chopta", "Chopta · meadows · Tungnath path", "india-chopta", "india-shimla", ["Chopta meadows", "Tungnath path", "Forest camp edge"], "adventure"),
    ("jim-corbett-draft", "Jim Corbett forest edge", "mountains", "Ramnagar", "Ramnagar", "Ramnagar · Corbett gates · forest edge", "india-corbett", "india-shimla", ["Forest safari", "River edge", "Park museum"], "wildlife"),
    ("kanha-safari-draft", "Kanha sal forest safari", "mountains", "Kanha", "Kanha", "Kanha · sal forest · meadow drives", "india-kanha", "india-tamil", ["Sal forest", "Meadow drive", "Park gates"], "wildlife"),
    ("bandhavgarh-draft", "Bandhavgarh forest and fort hill", "mountains", "Bandhavgarh", "Bandhavgarh", "Bandhavgarh · forest · fort hill", "india-bandhavgarh", "india-tamil", ["Forest safari", "Fort hill", "Village edge"], "wildlife"),
    ("south-goa-draft", "South Goa beaches", "beach", "South Goa", "South Goa", "South Goa · quiet beaches · village roads", "india-goa", "india-goa", ["South Goa beach", "Village road", "Headland"], "honeymoon"),
    ("lakshadweep-draft", "Lakshadweep lagoon stay", "beach", "Agatti", "Agatti", "Agatti · lagoon · island shore", "india-lakshadweep", "india-andaman", ["Lagoon", "Island shore", "Boat transfer"], "honeymoon"),
    ("kochi-fort-draft", "Fort Kochi and the harbour", "city", "Kochi", "Kochi", "Fort Kochi · harbour · spice streets", "india-kochi", "india-kerala", ["Chinese nets", "Fort Kochi lanes", "Harbour"], "heritage"),
    ("chennai-draft", "Chennai shore and temple city", "city", "Chennai", "Chennai", "Chennai · Marina · Mylapore", "india-chennai", "india-tamil", ["Marina Beach", "Mylapore", "Fort St George"], "heritage"),
    ("coorg-draft", "Coorg coffee country", "mountains", "Madikeri", "Madikeri", "Madikeri · coffee estates · Abbey Falls road", "india-coorg", "india-tamil", ["Coffee estates", "Madikeri", "Waterfall road"], "wellness"),
    ("gokarna-draft", "Gokarna beaches and temple town", "beach", "Gokarna", "Gokarna", "Gokarna · temple town · cliff beaches", "india-gokarna", "india-goa", ["Temple town", "Om Beach", "Cliff path"], "wellness"),
    ("mount-abu-draft", "Mount Abu and Dilwara", "mountains", "Mount Abu", "Mount Abu", "Mount Abu · Nakki Lake · Dilwara", "india-mount-abu", "india-rajasthan", ["Nakki Lake", "Dilwara temples", "Sunset point"], "heritage"),
    ("bengaluru-mysore-draft", "Bengaluru and Mysore", "city", "Bengaluru", "Mysore", "Bengaluru · Mysore · palace city", "india-bengaluru", "india-tamil", ["Bengaluru gardens", "Mysore Palace", "Devaraja Market"], "family"),
    ("ajanta-ellora-draft", "Ajanta and Ellora caves", "culture", "Aurangabad", "Aurangabad", "Aurangabad · Ajanta · Ellora", "india", "india-golden", ["Ajanta caves", "Ellora caves", "Daulatabad"], "heritage"),
    ("konkan-coast-draft", "Konkan coast south of Mumbai", "beach", "Konkan", "Konkan", "Konkan · coastal road · fort beaches", "india-mumbai", "india-goa", ["Coastal road", "Fort beach", "Fishing harbour"], "family"),
]

INTL = [
    ("dubai-city-draft", "united-arab-emirates", "Dubai creek and marina", "city", "Dubai", "Dubai", "Dubai Creek · downtown · marina", "uae-dubai", "intl-dubai", ["Dubai Creek", "Downtown", "Marina"], "luxury"),
    ("dubai-abu-dhabi-draft", "united-arab-emirates", "Dubai and Abu Dhabi", "city", "Dubai", "Abu Dhabi", "Dubai · Abu Dhabi · corniche", "uae-abudhabi", "intl-dubai", ["Dubai", "Sheikh Zayed Mosque", "Corniche"], "family"),
    ("abu-dhabi-draft", "united-arab-emirates", "Abu Dhabi island and mangroves", "city", "Abu Dhabi", "Abu Dhabi", "Abu Dhabi · corniche · mangroves", "united-arab-emirates", "intl-dubai", ["Corniche", "Grand Mosque", "Mangroves"], "family"),
    ("chiang-mai-draft", "thailand", "Chiang Mai temples and hills", "culture", "Chiang Mai", "Chiang Mai", "Chiang Mai · old city · nearby hills", "thailand-chiang-mai", "intl-thailand", ["Old city temples", "Night market", "Hill viewpoint"], "heritage"),
    ("koh-samui-draft", "thailand", "Koh Samui shore", "beach", "Koh Samui", "Koh Samui", "Koh Samui · beaches · island viewpoints", "thailand-samui", "intl-thailand", ["Island beach", "Viewpoint", "Fishing village"], "honeymoon"),
    ("krabi-railay-draft", "thailand", "Krabi and Railay", "beach", "Krabi", "Railay", "Krabi town · Railay · limestone cliffs", "krabi", "intl-thailand", ["Railay", "Limestone cliffs", "Long-tail boat"], "adventure"),
    ("java-borobudur-draft", "indonesia", "Java temples at Borobudur", "culture", "Yogyakarta", "Yogyakarta", "Yogyakarta · Borobudur · Prambanan", "indonesia-java", "intl-indonesia", ["Borobudur", "Prambanan", "Yogyakarta"], "heritage"),
    ("lombok-draft", "indonesia", "Lombok shore and hills", "beach", "Lombok", "Lombok", "Lombok · beaches · inland hills", "indonesia", "intl-indonesia", ["Lombok beach", "Inland hills", "Harbour"], "honeymoon"),
    ("hanoi-halong-draft", "vietnam", "Hanoi and Ha Long Bay", "culture", "Hanoi", "Ha Long", "Hanoi · Ha Long · limestone bay", "vietnam-hanoi", "intl-vietnam", ["Hanoi old quarter", "Hoan Kiem", "Ha Long Bay"], "heritage"),
    ("hoi-an-draft", "vietnam", "Hoi An old town", "culture", "Hoi An", "Hoi An", "Hoi An · old town · nearby shore", "vietnam-hoi-an", "intl-vietnam", ["Old town lanterns", "Thu Bon river", "Nearby beach"], "heritage"),
    ("saigon-mekong-draft", "vietnam", "Ho Chi Minh City and the Mekong", "city", "Ho Chi Minh City", "Mekong", "Saigon · river · Mekong delta", "vietnam-saigon", "intl-vietnam", ["Saigon riverfront", "Market streets", "Mekong delta"], "heritage"),
    ("tokyo-draft", "japan", "Tokyo neighbourhoods", "city", "Tokyo", "Tokyo", "Tokyo · shrines · neighbourhoods", "japan-tokyo", "intl-japan", ["Shrine precinct", "Neighbourhood walk", "Bay evening"], "city"),
    ("kyoto-draft", "japan", "Kyoto temples and lanes", "culture", "Kyoto", "Kyoto", "Kyoto · Fushimi Inari · Gion", "japan-kyoto", "intl-japan", ["Fushimi Inari", "Gion", "Temple garden"], "heritage"),
    ("osaka-draft", "japan", "Osaka castle and kitchen streets", "city", "Osaka", "Osaka", "Osaka · castle · kitchen streets", "japan-osaka", "intl-japan", ["Osaka Castle", "Dotonbori", "Kuromon market"], "family"),
    ("seoul-draft", "south-korea", "Seoul palaces and markets", "city", "Seoul", "Seoul", "Seoul · palaces · market streets", "south-korea-seoul", "intl-japan", ["Gyeongbokgung", "Bukchon", "Market street"], "heritage"),
    ("sri-lanka-south-draft", "sri-lanka", "Galle and the south coast", "beach", "Galle", "Galle", "Galle Fort · south coast · beaches", "sri-lanka-south", "intl-srilanka", ["Galle Fort", "South coast", "Harbour"], "heritage"),
    ("sri-lanka-hills-draft", "sri-lanka", "Sri Lanka tea hills", "mountains", "Kandy", "Nuwara Eliya", "Kandy · tea hills · hill stations", "sri-lanka-hills", "intl-srilanka", ["Kandy", "Tea estates", "Hill station"], "heritage"),
    ("nepal-kathmandu-draft", "nepal", "Kathmandu valley temples", "culture", "Kathmandu", "Kathmandu", "Kathmandu · Patan · Bhaktapur", "nepal-kathmandu", "intl-bhutan", ["Boudhanath", "Patan", "Bhaktapur"], "heritage"),
    ("nepal-pokhara-draft", "nepal", "Pokhara lake and Annapurna views", "mountains", "Pokhara", "Pokhara", "Pokhara · Phewa Lake · mountain views", "nepal-pokhara", "intl-bhutan", ["Phewa Lake", "Sarangkot", "Lakeside"], "adventure"),
    ("bhutan-paro-draft", "bhutan", "Paro valley and Tiger's Nest road", "culture", "Paro", "Paro", "Paro · valley · Taktsang road", "bhutan-paro", "intl-bhutan", ["Paro valley", "Rinpung Dzong", "Taktsang road"], "heritage"),
    ("bhutan-thimphu-draft", "bhutan", "Thimphu and nearby valleys", "culture", "Thimphu", "Thimphu", "Thimphu · valley · nearby dzong", "bhutan-thimphu", "intl-bhutan", ["Thimphu", "Valley dzong", "Weekend market"], "heritage"),
    ("maldives-lagoon-draft", "maldives", "Maldives lagoon stay", "beach", "Male", "Lagoon", "Male arrival · lagoon island · reef edge", "maldives-lagoon", "intl-maldives", ["Lagoon", "Reef edge", "Island shore"], "honeymoon"),
    ("maldives-male-draft", "maldives", "Male and a nearby island", "beach", "Male", "Male", "Male · harbour · nearby island", "maldives-male", "intl-maldives", ["Male harbour", "Island hop", "Reef"], "family"),
    ("seychelles-draft", "seychelles", "Seychelles granite islands", "beach", "Mahe", "Praslin", "Mahe · Praslin · lagoon beaches", "seychelles-beach", "intl-seychelles", ["Mahe", "Praslin", "Lagoon beach"], "honeymoon"),
    ("oman-muscat-draft", "oman", "Muscat corniche and forts", "city", "Muscat", "Muscat", "Muscat · Mutrah · coastal forts", "oman-muscat", "intl-oman", ["Mutrah", "Corniche", "Coastal fort"], "heritage"),
    ("oman-desert-draft", "oman", "Wahiba Sands and Muscat", "mountains", "Muscat", "Muscat", "Muscat · desert camp edge · wadi", "oman-desert", "intl-oman", ["Wadi", "Wahiba Sands", "Muscat return"], "adventure"),
    ("qatar-doha-draft", "qatar", "Doha souq and corniche", "city", "Doha", "Doha", "Doha · Souq Waqif · corniche", "qatar-doha", "intl-oman", ["Souq Waqif", "Corniche", "Museum island"], "luxury"),
    ("egypt-cairo-draft", "egypt", "Cairo and Giza", "culture", "Cairo", "Cairo", "Cairo · Giza · Islamic quarter", "egypt-cairo", "intl-egypt", ["Giza pyramids", "Egyptian Museum area", "Khan el-Khalili"], "heritage"),
    ("egypt-luxor-draft", "egypt", "Luxor temples and the Nile", "culture", "Luxor", "Luxor", "Luxor · Karnak · west bank", "egypt-luxor", "intl-egypt", ["Karnak", "West bank", "Nile evening"], "heritage"),
    ("morocco-marrakech-draft", "morocco", "Marrakech medina", "culture", "Marrakech", "Marrakech", "Marrakech · medina · gardens", "morocco-marrakech", "intl-europe", ["Medina", "Jemaa el-Fnaa", "Garden"], "heritage"),
    ("morocco-fes-draft", "morocco", "Fes medina and tanneries", "culture", "Fes", "Fes", "Fes · medina · city walls", "morocco-fes", "intl-europe", ["Fes medina", "City walls", "Craft streets"], "heritage"),
    ("kenya-mara-draft", "kenya", "Maasai Mara safari", "mountains", "Nairobi", "Maasai Mara", "Nairobi · Maasai Mara · plains", "kenya-mara", "intl-europe", ["Mara plains", "Safari drive", "Camp edge"], "wildlife"),
    ("kenya-amboseli-draft", "kenya", "Amboseli and Kilimanjaro views", "mountains", "Nairobi", "Amboseli", "Nairobi · Amboseli · plains", "kenya-amboseli", "intl-europe", ["Amboseli", "Elephant herds", "Mountain view"], "wildlife"),
    ("tanzania-serengeti-draft", "tanzania", "Serengeti plains", "mountains", "Arusha", "Serengeti", "Arusha · Serengeti · plains", "tanzania-serengeti", "intl-europe", ["Serengeti", "Plains drive", "Camp"], "wildlife"),
    ("tanzania-zanzibar-draft", "tanzania", "Zanzibar Stone Town and shore", "beach", "Zanzibar", "Zanzibar", "Stone Town · spice lanes · east shore", "tanzania-zanzibar", "intl-europe", ["Stone Town", "Spice lanes", "East shore"], "honeymoon"),
    ("south-africa-cape-draft", "south-africa", "Cape Town and the peninsula", "city", "Cape Town", "Cape Town", "Cape Town · Table Mountain · peninsula", "south-africa-cape", "intl-europe", ["Table Mountain", "Peninsula", "Harbour"], "family"),
    ("south-africa-kruger-draft", "south-africa", "Kruger safari", "mountains", "Kruger", "Kruger", "Kruger · rest camps · bush drives", "south-africa-kruger", "intl-europe", ["Bush drive", "Rest camp", "Waterhole"], "wildlife"),
    ("france-nice-draft", "france", "Nice and the Riviera", "beach", "Nice", "Nice", "Nice · Promenade · nearby hill villages", "france-nice", "intl-europe", ["Promenade", "Old Nice", "Hill village"], "honeymoon"),
    ("france-loire-draft", "france", "Loire chateaux", "culture", "Tours", "Tours", "Loire · chateaux · river towns", "france-loire", "intl-europe", ["Chenonceau", "River town", "Garden"], "heritage"),
    ("italy-venice-draft", "italy", "Venice canals", "city", "Venice", "Venice", "Venice · Grand Canal · lagoon islands", "italy-venice", "intl-europe", ["Grand Canal", "San Marco", "Lagoon island"], "heritage"),
    ("italy-amalfi-draft", "italy", "Amalfi Coast towns", "beach", "Naples", "Amalfi", "Naples · Amalfi · Positano", "italy-amalfi", "intl-europe", ["Amalfi", "Positano", "Coast road"], "honeymoon"),
    ("spain-barcelona-draft", "spain", "Barcelona modernisme and shore", "city", "Barcelona", "Barcelona", "Barcelona · Sagrada Familia · seafront", "spain-barcelona", "intl-europe", ["Sagrada Familia", "Gothic quarter", "Seafront"], "heritage"),
    ("spain-andalusia-draft", "spain", "Andalusia palaces and white towns", "culture", "Seville", "Granada", "Seville · Cordoba · Granada", "spain-andalusia", "intl-europe", ["Seville", "Cordoba", "Alhambra"], "heritage"),
    ("portugal-lisbon-draft", "portugal", "Lisbon hills and river", "city", "Lisbon", "Lisbon", "Lisbon · Alfama · river", "portugal-lisbon", "intl-europe", ["Alfama", "Tram streets", "River"], "heritage"),
    ("portugal-porto-draft", "portugal", "Porto river and wine lodges", "city", "Porto", "Porto", "Porto · Ribeira · Gaia lodges", "portugal-porto", "intl-europe", ["Ribeira", "Dom Luis bridge", "Gaia"], "heritage"),
    ("greece-crete-draft", "greece", "Crete harbours", "beach", "Heraklion", "Chania", "Heraklion · Chania · Cretan shore", "greece-crete", "intl-europe", ["Chania harbour", "Heraklion", "Shore village"], "heritage"),
    ("greece-corfu-draft", "greece", "Corfu old town and shore", "beach", "Corfu", "Corfu", "Corfu · old town · island shore", "greece", "intl-europe", ["Old town", "Island shore", "Fortress"], "honeymoon"),
    ("switzerland-lucerne-draft", "switzerland", "Lucerne and lake boats", "mountains", "Lucerne", "Lucerne", "Lucerne · lake · nearby peaks", "switzerland", "intl-europe", ["Lake Lucerne", "Old town", "Peak railway"], "family"),
    ("austria-vienna-draft", "austria", "Vienna palaces and coffee houses", "city", "Vienna", "Vienna", "Vienna · Ring · Schonbrunn", "austria-vienna", "intl-europe", ["Ringstrasse", "Schonbrunn", "Old town"], "heritage"),
    ("germany-bavaria-draft", "germany", "Bavaria towns and lakes", "culture", "Munich", "Munich", "Munich · lakes · alpine foothills", "germany", "intl-europe", ["Munich old town", "Lake outing", "Foothills"], "family"),
    ("netherlands-amsterdam-draft", "netherlands", "Amsterdam canals", "city", "Amsterdam", "Amsterdam", "Amsterdam · canals · museum quarter", "netherlands-amsterdam", "intl-europe", ["Canals", "Museum quarter", "Jordaan"], "heritage"),
    ("belgium-bruges-draft", "belgium", "Bruges canals and squares", "city", "Bruges", "Bruges", "Bruges · canals · market square", "belgium", "intl-europe", ["Market square", "Canals", "Beguinage"], "heritage"),
    ("czech-prague-draft", "czechia", "Prague bridges and castle", "city", "Prague", "Prague", "Prague · Charles Bridge · castle", "czech-prague", "intl-europe", ["Charles Bridge", "Castle", "Old Town"], "heritage"),
    ("hungary-budapest-draft", "hungary", "Budapest Danube banks", "city", "Budapest", "Budapest", "Budapest · Parliament · Danube", "hungary-budapest", "intl-europe", ["Parliament", "Castle hill", "Danube"], "heritage"),
    ("croatia-dubrovnik-draft", "croatia", "Dubrovnik walls and shore", "culture", "Dubrovnik", "Dubrovnik", "Dubrovnik · walls · Adriatic shore", "croatia-dubrovnik", "intl-europe", ["City walls", "Old port", "Shore"], "heritage"),
    ("croatia-plitvice-draft", "croatia", "Plitvice lakes", "mountains", "Plitvice", "Plitvice", "Plitvice · lakes · forest walks", "croatia-plitvice", "intl-europe", ["Upper lakes", "Lower lakes", "Forest path"], "adventure"),
    ("ireland-west-draft", "ireland", "West of Ireland cliffs", "mountains", "Galway", "Galway", "Galway · Cliffs of Moher · coastal road", "ireland-west", "intl-europe", ["Galway", "Cliffs of Moher", "Coastal road"], "adventure"),
    ("uk-london-draft", "united-kingdom", "London river and parks", "city", "London", "London", "London · Thames · parks", "uk-london", "intl-europe", ["Thames", "Westminster", "Park"], "city"),
    ("uk-scotland-draft", "united-kingdom", "Edinburgh and the Highlands road", "culture", "Edinburgh", "Edinburgh", "Edinburgh · castle · Highland road", "uk-edinburgh", "intl-europe", ["Edinburgh Castle", "Royal Mile", "Highland road"], "heritage"),
    ("iceland-south-draft", "iceland", "South Iceland waterfalls", "mountains", "Reykjavik", "Reykjavik", "Reykjavik · south coast · waterfalls", "iceland-south", "intl-europe", ["South coast", "Waterfall", "Black sand"], "adventure"),
    ("norway-fjords-draft", "norway", "Norwegian fjords", "mountains", "Bergen", "Bergen", "Bergen · fjord · mountain road", "norway-fjord", "intl-europe", ["Bergen harbour", "Fjord", "Mountain road"], "adventure"),
    ("finland-helsinki-draft", "finland", "Helsinki harbour and islands", "city", "Helsinki", "Helsinki", "Helsinki · harbour · nearby islands", "finland", "intl-europe", ["Harbour", "Market square", "Island ferry"], "city"),
    ("sweden-stockholm-draft", "sweden", "Stockholm islands", "city", "Stockholm", "Stockholm", "Stockholm · Gamla Stan · archipelago", "sweden", "intl-europe", ["Gamla Stan", "Harbour", "Archipelago"], "city"),
    ("denmark-copenhagen-draft", "denmark", "Copenhagen harbour", "city", "Copenhagen", "Copenhagen", "Copenhagen · harbour · palace quarter", "denmark", "intl-europe", ["Nyhavn", "Harbour", "Palace quarter"], "city"),
    ("georgia-tbilisi-draft", "georgia", "Tbilisi old town", "culture", "Tbilisi", "Tbilisi", "Tbilisi · old town · sulphur baths quarter", "georgia-tbilisi", "intl-europe", ["Old town", "River", "Hill fortress"], "heritage"),
    ("armenia-yerevan-draft", "armenia", "Yerevan and nearby monasteries", "culture", "Yerevan", "Yerevan", "Yerevan · cascade · nearby monastery", "armenia", "intl-europe", ["Yerevan", "Cascade", "Monastery outing"], "heritage"),
    ("uzbekistan-samarkand-draft", "uzbekistan", "Samarkand and Bukhara road", "culture", "Samarkand", "Bukhara", "Samarkand · Registan · Bukhara", "uzbekistan-samarkand", "intl-europe", ["Registan", "Shah-i-Zinda", "Bukhara"], "heritage"),
    ("kazakhstan-almaty-draft", "kazakhstan", "Almaty and nearby mountains", "mountains", "Almaty", "Almaty", "Almaty · parks · mountain road", "kazakhstan", "intl-europe", ["Almaty", "Park", "Mountain road"], "adventure"),
    ("australia-sydney-draft", "australia", "Sydney harbour", "city", "Sydney", "Sydney", "Sydney · harbour · coastal walk", "australia-sydney", "intl-australia", ["Opera House", "Harbour", "Coastal walk"], "family"),
    ("australia-reef-draft", "australia", "Queensland reef coast", "beach", "Cairns", "Cairns", "Cairns · reef · rainforest edge", "australia-reef", "intl-australia", ["Reef trip", "Cairns", "Rainforest edge"], "adventure"),
    ("new-zealand-south-draft", "new-zealand", "Queenstown and southern lakes", "mountains", "Queenstown", "Queenstown", "Queenstown · lake · southern Alps", "nz-queenstown", "intl-australia", ["Lake Wakatipu", "Queenstown", "Alpine road"], "adventure"),
    ("canada-banff-draft", "canada", "Banff and Lake Louise", "mountains", "Banff", "Banff", "Banff · Lake Louise · mountain park", "canada-banff", "intl-usa", ["Banff", "Lake Louise", "Mountain park"], "adventure"),
    ("canada-quebec-draft", "canada", "Old Quebec and the St Lawrence", "city", "Quebec City", "Quebec City", "Quebec City · old town · river", "canada-quebec", "intl-usa", ["Old Quebec", "St Lawrence", "Citadel"], "heritage"),
    ("usa-california-draft", "united-states", "San Francisco and the bay", "city", "San Francisco", "San Francisco", "San Francisco · bay · Golden Gate", "usa-california", "intl-usa", ["Golden Gate", "Bay", "Neighbourhoods"], "city"),
    ("usa-arizona-draft", "united-states", "Arizona canyons", "mountains", "Phoenix", "Flagstaff", "Phoenix · Sedona · canyon country", "usa-arizona", "intl-usa", ["Sedona", "Canyon country", "Desert road"], "adventure"),
    ("usa-florida-draft", "united-states", "Florida Atlantic shore", "beach", "Miami", "Miami", "Miami · Atlantic shore · nearby keys road", "united-states", "intl-usa", ["Miami shore", "Art deco streets", "Coast road"], "family"),
    ("mexico-cancun-draft", "mexico", "Cancun and the Riviera Maya", "beach", "Cancun", "Tulum", "Cancun · Riviera Maya · Tulum", "mexico-cancun", "intl-usa", ["Caribbean shore", "Tulum", "Reef"], "honeymoon"),
    ("mexico-city-draft", "mexico", "Mexico City plazas", "city", "Mexico City", "Mexico City", "Mexico City · Zocalo · nearby pyramids", "mexico-mexico-city", "intl-usa", ["Zocalo", "Historic centre", "Teotihuacan"], "heritage"),
    ("peru-cusco-draft", "peru", "Cusco and Machu Picchu", "culture", "Cusco", "Cusco", "Cusco · Sacred Valley · Machu Picchu", "peru-cusco", "intl-usa", ["Cusco", "Sacred Valley", "Machu Picchu"], "heritage"),
    ("brazil-rio-draft", "brazil", "Rio harbour and hills", "city", "Rio de Janeiro", "Rio de Janeiro", "Rio · harbour · mountain viewpoints", "brazil-rio", "intl-usa", ["Christ the Redeemer", "Harbour", "Beach"], "family"),
    ("argentina-iguazu-draft", "argentina", "Iguazu Falls", "mountains", "Puerto Iguazu", "Puerto Iguazu", "Iguazu · falls walks · river", "argentina-iguazu", "intl-usa", ["Falls walks", "River", "Park trails"], "adventure"),
    ("chile-atacama-draft", "chile", "Atacama desert and salt flats", "mountains", "San Pedro", "San Pedro", "San Pedro · desert · salt flats", "chile-atacama", "intl-usa", ["Desert viewpoints", "Salt flats", "Night sky"], "adventure"),
    ("cuba-havana-draft", "cuba", "Havana old town", "city", "Havana", "Havana", "Havana · old town · malecon", "cuba", "intl-usa", ["Old Havana", "Malecon", "Plaza"], "heritage"),
    ("jamaica-draft", "jamaica", "Jamaica north shore", "beach", "Montego Bay", "Montego Bay", "Montego Bay · north shore · plantation road", "jamaica", "intl-usa", ["North shore", "Harbour", "Plantation road"], "honeymoon"),
    ("fiji-draft", "fiji", "Fiji lagoon islands", "beach", "Nadi", "Nadi", "Nadi · lagoon · island shore", "fiji-islands", "intl-usa", ["Lagoon", "Island shore", "Village visit"], "honeymoon"),
    ("philippines-palawan-draft", "philippines", "Palawan lagoons", "beach", "El Nido", "El Nido", "El Nido · lagoons · limestone islands", "philippines-palawan", "intl-indonesia", ["El Nido", "Lagoon", "Island hopping"], "adventure"),
    ("cambodia-angkor-draft", "cambodia", "Angkor temples", "culture", "Siem Reap", "Siem Reap", "Siem Reap · Angkor · temple circuit", "cambodia-angkor", "intl-cambodia", ["Angkor Wat", "Bayon", "Ta Prohm"], "heritage"),
    ("laos-luang-draft", "laos", "Luang Prabang river town", "culture", "Luang Prabang", "Luang Prabang", "Luang Prabang · Mekong · temples", "laos-luang", "intl-cambodia", ["Mekong", "Temples", "Night market"], "heritage"),
    ("malaysia-penang-draft", "malaysia", "Penang George Town", "city", "George Town", "George Town", "George Town · harbour · hill railway", "malaysia-penang", "intl-malaysia", ["George Town", "Harbour", "Penang Hill"], "heritage"),
    ("china-beijing-draft", "china", "Beijing hutongs and imperial courts", "city", "Beijing", "Beijing", "Beijing · Forbidden City · hutongs", "china-beijing", "intl-japan", ["Forbidden City", "Hutongs", "Temple of Heaven"], "heritage"),
]


def py_list(values: list[str]) -> str:
    return "[" + ", ".join(repr(item) for item in values) + "]"


def stops_for(start: str, end: str, highlights: list[str], title: str) -> str:
    mid = start if start == end else end
    days = [
        (
            f"Arrive in {start}",
            f"This {title.lower()} draft begins with a transfer into {start} and a short evening walk.",
            start,
            ["Arrival transfer", f"{start} evening"],
        ),
        (
            highlights[0],
            f"The second day is built around {highlights[0]}. Opening hours and tickets stay unconfirmed.",
            start,
            [highlights[0], "Local walk"],
        ),
        (
            highlights[1],
            f"Move on to {highlights[1]}, keeping the pace slower than a checklist tour.",
            mid,
            [highlights[1]],
        ),
        (
            highlights[2],
            f"The last full day is for {highlights[2]}, if access and weather allow.",
            end,
            [highlights[2]],
        ),
        (
            f"Depart {end}",
            f"Checkout in {end}. No booking is held on this unpublished draft.",
            end,
            ["Departure transfer"],
        ),
    ]
    lines = ["        stops=["]
    for day_title, text, location, activities in days:
        acts = ", ".join(repr(item) for item in activities)
        lines.append(f"            s({day_title!r}, {text!r}, {location!r}, {acts}),")
    lines.append("        ],")
    return "\n".join(lines)


def write_india() -> None:
    chunks = [
        '"""Unpublished India bulk routes."""',
        "",
        "from app.catalog.bulk_routes import route, s",
        "",
        "INDIA = [",
    ]
    for slug, title, style, start, end, path, photo, obs, highlights, interest in INDIA:
        chunks.append("    route(")
        chunks.append(f"        slug={slug!r},")
        chunks.append("        country='india',")
        chunks.append(f"        title={title!r},")
        chunks.append(f"        style={style!r},")
        chunks.append("        category='india',")
        chunks.append(f"        short={f'A five-day unpublished draft: {title}.'!r},")
        chunks.append(f"        start={start!r},")
        chunks.append(f"        end={end!r},")
        chunks.append(f"        route={path!r},")
        chunks.append(f"        highlights={py_list(highlights)},")
        chunks.append(f"        interests={py_list([interest])},")
        chunks.append(
            f"        overview={f'This unpublished draft follows {path}. Market fares, when recorded, stay internal. No Americco selling price is set.'!r},"
        )
        fallback = ["india", "jaipur", "india-himalaya", "india-kerala"]
        photos = []
        for key in [photo, *fallback]:
            if key not in photos:
                photos.append(key)
        chunks.append(f"        photos={py_list(photos[:4])},")
        chunks.append(f"        obs={obs!r},")
        chunks.append(stops_for(start, end, highlights, title))
        chunks.append("    ),")
    chunks.append("]")
    chunks.append("")
    INDIA_OUT.write_text("\n".join(chunks), encoding="utf-8")
    print("wrote", INDIA_OUT, len(INDIA))


def write_intl() -> None:
    chunks = [
        '"""Unpublished international bulk routes."""',
        "",
        "from app.catalog.bulk_routes import route, s",
        "",
        "INTERNATIONAL = [",
    ]
    for slug, country, title, style, start, end, path, photo, obs, highlights, interest in INTL:
        chunks.append("    route(")
        chunks.append(f"        slug={slug!r},")
        chunks.append(f"        country={country!r},")
        chunks.append(f"        title={title!r},")
        chunks.append(f"        style={style!r},")
        chunks.append("        category='international',")
        chunks.append(f"        short={f'A five-day unpublished draft: {title}.'!r},")
        chunks.append(f"        start={start!r},")
        chunks.append(f"        end={end!r},")
        chunks.append(f"        route={path!r},")
        chunks.append(f"        highlights={py_list(highlights)},")
        chunks.append(f"        interests={py_list([interest] if interest != 'city' else ['heritage'])},")
        chunks.append(
            f"        overview={f'This unpublished draft follows {path}. Any recorded fare is a public market observation, not an Americco price.'!r},"
        )
        photos = []
        for key in [photo, country, "dubai", "thailand", "france", "singapore"]:
            if key not in photos:
                photos.append(key)
        chunks.append(f"        photos={py_list(photos[:4])},")
        chunks.append(f"        obs={obs!r},")
        chunks.append(stops_for(start, end, highlights, title))
        chunks.append("    ),")
    chunks.append("]")
    chunks.append("")
    INTL_OUT.write_text("\n".join(chunks), encoding="utf-8")
    print("wrote", INTL_OUT, len(INTL))


if __name__ == "__main__":
    assert len(INDIA) == 65, len(INDIA)
    assert len(INTL) == 90, len(INTL)
    write_india()
    write_intl()
